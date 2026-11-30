import json
import uuid
from datetime import datetime, timezone
from typing import Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, WebSocket, WebSocketDisconnect, status
from pydantic import BaseModel, Field
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import create_access_token, create_refresh_token, hash_password
from app.db.base import Base
from app.db.dependencies import get_db
from app.db.session import SessionLocal, engine
from app.models.alumni import (
    AlumniConnection,
    AlumniProfileRecord,
    CollaborationPost,
    CommunityChatMessage,
)
from app.models.user import RefreshToken, Role, User, UserRole

router = APIRouter(prefix="/alumni", tags=["MSGI Alumni Connect"])

CITY_COORDS: Dict[str, tuple[float, float, str]] = {
    "chennai": (13.0827, 80.2707, "India"),
    "bengaluru": (12.9716, 77.5946, "India"),
    "bangalore": (12.9716, 77.5946, "India"),
    "hyderabad": (17.3850, 78.4867, "India"),
    "mumbai": (19.0760, 72.8777, "India"),
    "delhi": (28.6139, 77.2090, "India"),
    "pune": (18.5204, 73.8567, "India"),
    "san francisco": (37.7749, -122.4194, "North America"),
    "new york": (40.7128, -74.0060, "North America"),
    "toronto": (43.6532, -79.3832, "North America"),
    "seattle": (47.6062, -122.3321, "North America"),
    "london": (51.5072, -0.1276, "Europe"),
    "berlin": (52.5200, 13.4050, "Europe"),
    "dubai": (25.2048, 55.2708, "Middle East"),
    "singapore": (1.3521, 103.8198, "Asia-Pacific"),
    "sydney": (-33.8688, 151.2093, "Asia-Pacific"),
    "tokyo": (35.6762, 139.6503, "Asia-Pacific"),
}

SEED_PROFILES = [
    dict(
        id="ALM-2011-01",
        name="Karthik Subramanian",
        batch_year="2011",
        department="CSE",
        course="B.E. Computer Science",
        role_title="Principal Systems Architect",
        company="CloudScale Technologies",
        industry="Cloud & Distributed Systems",
        profession_group="Software & Cloud",
        city="San Francisco",
        country="United States",
        region="North America",
        latitude=37.7749,
        longitude=-122.4194,
        bio="Architecting high-throughput distributed databases. Happy to guide MSGI grads breaking into core systems engineering and Bay Area chapters.",
        skills_csv="Distributed Systems,Go,Kubernetes,System Design",
        open_to_mentor=True,
        open_to_refer=True,
        open_to_collaborate=True,
        initials="KS",
        accent_gradient="from-blue-600 to-indigo-700",
    ),
    dict(
        id="ALM-2014-02",
        name="Divya Narayanan",
        batch_year="2014",
        department="ECE",
        course="B.E. Electronics & Communication",
        role_title="Lead Silicon Verification Engineer",
        company="ARM Holdings",
        industry="Semiconductors & Embedded",
        profession_group="Semiconductors & EV",
        city="Bengaluru",
        country="India",
        region="India",
        latitude=12.9716,
        longitude=77.5946,
        bio="Leading RTL verification teams for mobile & edge AI silicon. Coordinating the Bengaluru MSGI mentorship circle.",
        skills_csv="VLSI,SystemVerilog,Edge AI,Hardware Architecture",
        open_to_mentor=True,
        open_to_refer=True,
        open_to_collaborate=False,
        initials="DN",
        accent_gradient="from-amber-500 to-orange-600",
    ),
    dict(
        id="ALM-2008-03",
        name="Suresh Balasubramanian",
        batch_year="2008",
        department="Mechanical",
        course="B.E. Mechanical Engineering",
        role_title="VP of Clean Energy Operations",
        company="Vestas Renewables",
        industry="CleanTech & Manufacturing",
        profession_group="Core Engineering",
        city="London",
        country="United Kingdom",
        region="Europe",
        latitude=51.5072,
        longitude=-0.1276,
        bio="17+ years scaling offshore wind turbine supply chains across Europe. Looking to co-invest and advise sustainable hardware startups.",
        skills_csv="Renewable Energy,Operations,Supply Chain,Venture Advisory",
        open_to_mentor=True,
        open_to_refer=False,
        open_to_collaborate=True,
        initials="SB",
        accent_gradient="from-emerald-600 to-teal-700",
    ),
    dict(
        id="ALM-2016-04",
        name="Ananya Krishnamurthy",
        batch_year="2016",
        department="IT",
        course="B.Tech Information Technology",
        role_title="Staff Product Manager",
        company="Grab",
        industry="FinTech & Consumer Apps",
        profession_group="Startups & Finance",
        city="Singapore",
        country="Singapore",
        region="Asia-Pacific",
        latitude=1.3521,
        longitude=103.8198,
        bio="Building Southeast Asia payments & merchant lending tools. Leading APAC MSGI Women in Tech connect sessions.",
        skills_csv="Product Strategy,FinTech,Growth,UX Research",
        open_to_mentor=True,
        open_to_refer=True,
        open_to_collaborate=True,
        initials="AK",
        accent_gradient="from-purple-600 to-fuchsia-600",
    ),
    dict(
        id="ALM-2009-05",
        name="Arvind Rajagopal",
        batch_year="2009",
        department="Civil",
        course="B.E. Civil Engineering",
        role_title="Director of Urban Infrastructure",
        company="Emaar Engineering",
        industry="Infrastructure & Smart Cities",
        profession_group="Core Engineering",
        city="Dubai",
        country="United Arab Emirates",
        region="Middle East",
        latitude=25.2048,
        longitude=55.2708,
        bio="Directing smart-city transit & sustainable structural programs in the GCC region. Glad to welcome MSGI grads relocating to Dubai.",
        skills_csv="Structural Design,Smart Cities,BIM,Project Controls",
        open_to_mentor=True,
        open_to_refer=True,
        open_to_collaborate=False,
        initials="AR",
        accent_gradient="from-cyan-600 to-blue-700",
    ),
    dict(
        id="ALM-2019-06",
        name="Meenakshi Sundaram R",
        batch_year="2019",
        department="CSE",
        course="B.E. Computer Science",
        role_title="Applied ML Scientist",
        company="DeepMind Health Partner Labs",
        industry="AI & Healthcare Tech",
        profession_group="AI & Research",
        city="Toronto",
        country="Canada",
        region="North America",
        latitude=43.6532,
        longitude=-79.3832,
        bio="Researching multimodal diagnostic imaging models. Looking for MSGI collaborators on open biomedical datasets and grad SOP reviews.",
        skills_csv="PyTorch,Computer Vision,Healthcare AI,Research",
        open_to_mentor=True,
        open_to_refer=False,
        open_to_collaborate=True,
        initials="MS",
        accent_gradient="from-rose-500 to-red-600",
    ),
    dict(
        id="ALM-2013-07",
        name="Vikramaditya Menon",
        batch_year="2013",
        department="EEE",
        course="B.E. Electrical & Electronics",
        role_title="EV Powertrain Engineering Lead",
        company="Ather Energy",
        industry="Electric Mobility & Robotics",
        profession_group="Semiconductors & EV",
        city="Chennai",
        country="India",
        region="India",
        latitude=13.0827,
        longitude=80.2707,
        bio="Working on battery thermal systems and motor controllers. Hosting monthly campus alumni engineering showcases in Kodambakkam.",
        skills_csv="EV Powertrain,BMS,Embedded C,Power Electronics",
        open_to_mentor=True,
        open_to_refer=True,
        open_to_collaborate=True,
        initials="VM",
        accent_gradient="from-indigo-600 to-violet-700",
    ),
    dict(
        id="ALM-2017-08",
        name="Shruti Venkatesh",
        batch_year="2017",
        department="MBA",
        course="Master of Business Administration",
        role_title="Investment Principal",
        company="Peak XV Partners",
        industry="Venture Capital & Startups",
        profession_group="Startups & Finance",
        city="Mumbai",
        country="India",
        region="India",
        latitude=19.0760,
        longitude=72.8777,
        bio="Backing early-stage SaaS & deeptech founders. Open to pitch decks from MSGI alumni entrepreneurs and student innovators.",
        skills_csv="Venture Capital,SaaS Metrics,Fundraising,GTM",
        open_to_mentor=True,
        open_to_refer=False,
        open_to_collaborate=True,
        initials="SV",
        accent_gradient="from-amber-600 to-yellow-600",
    ),
    dict(
        id="ALM-2015-09",
        name="Pranav Deshmukh",
        batch_year="2015",
        department="CSE",
        course="B.E. Computer Science",
        role_title="Senior Cybersecurity Architect",
        company="CrowdStrike",
        industry="Cybersecurity",
        profession_group="Software & Cloud",
        city="New York",
        country="United States",
        region="North America",
        latitude=40.7128,
        longitude=-74.0060,
        bio="Zero-trust infrastructure and threat intelligence lead. Running East Coast MSGI referral threads for graduating seniors.",
        skills_csv="Cloud Security,Zero Trust,Rust,Threat Intel",
        open_to_mentor=False,
        open_to_refer=True,
        open_to_collaborate=False,
        initials="PD",
        accent_gradient="from-slate-600 to-blue-700",
    ),
    dict(
        id="ALM-2020-10",
        name="Nandini Natarajan",
        batch_year="2020",
        department="ECE",
        course="B.E. Electronics & Communication",
        role_title="Robotics Firmware Engineer",
        company="Bosch Mobility Solutions",
        industry="Automotive & Robotics",
        profession_group="Semiconductors & EV",
        city="Berlin",
        country="Germany",
        region="Europe",
        latitude=52.5200,
        longitude=13.4050,
        bio="Developing autonomous warehouse robotics stacks in Germany. Happy to help MSGIians pursuing MS and careers across the EU.",
        skills_csv="ROS2,C++,Sensor Fusion,Autonomous Systems",
        open_to_mentor=True,
        open_to_refer=True,
        open_to_collaborate=True,
        initials="NN",
        accent_gradient="from-teal-600 to-emerald-700",
    ),
    dict(
        id="ALM-2012-11",
        name="Raghavendra Rao",
        batch_year="2012",
        department="IT",
        course="B.Tech Information Technology",
        role_title="Co-Founder & CTO",
        company="Kaveri Cloud Labs",
        industry="B2B SaaS & Entrepreneurship",
        profession_group="Software & Cloud",
        city="Hyderabad",
        country="India",
        region="India",
        latitude=17.3850,
        longitude=78.4867,
        bio="Bootstrapped developer analytics platform to 400+ enterprise teams. Actively hiring MSGI interns and engineers.",
        skills_csv="TypeScript,PostgreSQL,Startups,Engineering Leadership",
        open_to_mentor=True,
        open_to_refer=True,
        open_to_collaborate=True,
        initials="RR",
        accent_gradient="from-sky-600 to-blue-700",
    ),
    dict(
        id="ALM-2018-12",
        name="Harishankar Krishnan",
        batch_year="2018",
        department="Mechanical",
        course="B.E. Mechanical Engineering",
        role_title="Aerospace Propulsion Specialist",
        company="Gilmour Space Technologies",
        industry="Aerospace & Defense",
        profession_group="Core Engineering",
        city="Sydney",
        country="Australia",
        region="Asia-Pacific",
        latitude=-33.8688,
        longitude=151.2093,
        bio="Hybrid rocket propulsion design and test telemetry. Connecting MSGIians across Australia & New Zealand.",
        skills_csv="CFD,Propulsion,CAD,Flight Telemetry",
        open_to_mentor=True,
        open_to_refer=False,
        open_to_collaborate=True,
        initials="HK",
        accent_gradient="from-indigo-500 to-blue-700",
    ),
]

SEED_COLLABORATIONS = [
    dict(
        id="COL-01",
        collab_type="mentorship",
        title="1:1 System Design & Distributed Systems Mock Interviews (Senior ↔ Junior)",
        author_name="Karthik Subramanian",
        author_batch="2011 CSE",
        author_role="Principal Systems Architect",
        organization="CloudScale Technologies",
        location="San Francisco / Remote",
        summary="4 weekly slots for final-year students and junior alumni targeting backend, distributed systems & architecture roles.",
        tags_csv="System Design,Backend,Senior-Junior Mentorship",
        status_label="4 Slots Open",
    ),
    dict(
        id="COL-02",
        collab_type="job",
        title="Full-Stack Engineers & 2026 Interns — Direct Alumni Referral",
        author_name="Raghavendra Rao",
        author_batch="2012 IT",
        author_role="Co-Founder & CTO",
        organization="Kaveri Cloud Labs",
        location="Hyderabad / Hybrid",
        summary="Hiring React/TypeScript engineers, Python/FastAPI developers, and 6-month MSGI student interns directly into our core product team.",
        tags_csv="Jobs,React & FastAPI,Fast-Track Referral",
        status_label="Actively Hiring",
    ),
    dict(
        id="COL-03",
        collab_type="project",
        title="Co-Build Open EV Battery Health Diagnostics Toolkit",
        author_name="Vikramaditya Menon",
        author_batch="2013 EEE",
        author_role="EV Powertrain Lead",
        organization="Ather / MSGI Innovation Lab",
        location="Chennai / Hybrid",
        summary="Looking for 2 embedded firmware devs and 1 ML engineer across MSGI batches to co-build open-source BMS telemetry benchmarks.",
        tags_csv="Project Collaboration,EV Tech,Embedded C",
        status_label="3 Contributors Needed",
    ),
    dict(
        id="COL-04",
        collab_type="job",
        title="RTL Verification & Edge AI Silicon Engineers — ARM Bengaluru",
        author_name="Divya Narayanan",
        author_batch="2014 ECE",
        author_role="Lead Silicon Verification Engineer",
        organization="ARM Holdings",
        location="Bengaluru",
        summary="Referral pipeline open for ECE/EEE freshers and experienced SoC verification specialists.",
        tags_csv="VLSI,Jobs,Bengaluru",
        status_label="5 Openings",
    ),
    dict(
        id="COL-05",
        collab_type="business",
        title="Seed & Pre-Seed Investor Office Hours for MSGI Alumni Founders",
        author_name="Shruti Venkatesh",
        author_batch="2017 MBA",
        author_role="Investment Principal",
        organization="Peak XV Partners",
        location="Mumbai / Virtual",
        summary="Business connections, GTM strategy clinics, and warm angel/VC introductions for MSGI startup founders.",
        tags_csv="Business Connections,Venture Capital,Startups",
        status_label="Monthly Cohort",
    ),
    dict(
        id="COL-06",
        collab_type="business",
        title="GCC & EU Renewable Supply Chain B2B Vendor Partnership",
        author_name="Suresh Balasubramanian",
        author_batch="2008 Mechanical",
        author_role="VP of Clean Energy Operations",
        organization="Vestas Renewables",
        location="London / Global",
        summary="Seeking MSGI-owned industrial manufacturing, structural engineering, and IoT sensing vendors for clean-energy projects.",
        tags_csv="Business Connections,CleanTech,Global Supply",
        status_label="Open B2B Calls",
    ),
]

SEED_CHAT = [
    dict(
        id="CHT-01",
        room_id="global-lounge",
        sender_name="Karthik Subramanian",
        sender_batch="2011 CSE",
        sender_role="San Francisco Lead",
        content="Welcome everyone to the live MSGI Global Lounge! Drop your graduation batch & city below to connect.",
    ),
    dict(
        id="CHT-02",
        room_id="global-lounge",
        sender_name="Divya Narayanan",
        sender_batch="2014 ECE",
        sender_role="Bengaluru Lead",
        content="Bengaluru chapter has 14 new verification & embedded engineers joining this weekend's Indiranagar mixer!",
    ),
    dict(
        id="CHT-03",
        room_id="batch-2016",
        sender_name="Ananya Krishnamurthy",
        sender_batch="2016 IT",
        sender_role="Singapore Lead",
        content="Class of 2016! Who is flying into Chennai for our 10-year reunion showcase on Dec 27?",
    ),
    dict(
        id="CHT-04",
        room_id="software-ai",
        sender_name="Meenakshi Sundaram R",
        sender_batch="2019 CSE",
        sender_role="Toronto ML Scientist",
        content="Sharing our biomedical dataset benchmark links here — happy to mentor juniors applying for Fall MS/PhD!",
    ),
]

_SCHEMA_READY = False


def ensure_alumni_schema_and_seed(db: Session) -> None:
    global _SCHEMA_READY
    if not _SCHEMA_READY:
        Base.metadata.create_all(bind=engine, checkfirst=True)
        _SCHEMA_READY = True

    if db.query(AlumniProfileRecord).count() == 0:
        for row in SEED_PROFILES:
            db.add(AlumniProfileRecord(**row))
        db.commit()

    if db.query(CollaborationPost).count() == 0:
        for col in SEED_COLLABORATIONS:
            db.add(CollaborationPost(**col))
        db.commit()

    if db.query(CommunityChatMessage).count() == 0:
        for msg in SEED_CHAT:
            db.add(CommunityChatMessage(**msg))
        db.commit()


def serialize_profile(p: AlumniProfileRecord) -> dict:
    return {
        "id": p.id,
        "name": p.name,
        "email": p.email,
        "batch": p.batch_year,
        "department": p.department,
        "course": p.course,
        "role": p.role_title,
        "company": p.company,
        "industry": p.industry,
        "professionGroup": p.profession_group,
        "city": p.city,
        "country": p.country,
        "region": p.region,
        "latitude": p.latitude,
        "longitude": p.longitude,
        "bio": p.bio,
        "skills": [s.strip() for s in (p.skills_csv or "").split(",") if s.strip()],
        "openToMentor": p.open_to_mentor,
        "openToRefer": p.open_to_refer,
        "openToCollaborate": p.open_to_collaborate,
        "initials": p.initials,
        "accentGradient": p.accent_gradient,
    }


def serialize_collab(c: CollaborationPost) -> dict:
    return {
        "id": c.id,
        "type": c.collab_type,
        "title": c.title,
        "authorName": c.author_name,
        "authorBatch": c.author_batch,
        "authorRole": c.author_role,
        "organization": c.organization,
        "location": c.location,
        "summary": c.summary,
        "tags": [t.strip() for t in (c.tags_csv or "").split(",") if t.strip()],
        "statusLabel": c.status_label,
        "postedAt": c.created_at.strftime("%b %d") if c.created_at else "Recent",
    }


def resolve_coords(city: str, region: Optional[str]) -> tuple[float, float, str]:
    key = city.strip().lower()
    if key in CITY_COORDS:
        lat, lng, detected_region = CITY_COORDS[key]
        return lat, lng, region or detected_region
    fallback_by_region = {
        "North America": (39.8283, -98.5795),
        "Europe": (50.1109, 8.6821),
        "Middle East": (25.2048, 55.2708),
        "Asia-Pacific": (1.3521, 103.8198),
        "India": (13.0827, 80.2707),
    }
    lat, lng = fallback_by_region.get(region or "India", (13.0827, 80.2707))
    return lat, lng, region or "India"


class AlumniRegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=150)
    username: str = Field(..., min_length=3, max_length=80)
    email: Optional[str] = Field(None, max_length=255)
    password: str = Field(..., min_length=3, max_length=128)
    batch_year: str = Field(default="2022", max_length=16)
    department: str = Field(default="CSE", max_length=50)
    course: str = Field(default="B.E. Computer Science", max_length=100)
    role_title: str = Field(default="Software Engineer", max_length=150)
    company: str = Field(default="Tech Partner", max_length=150)
    profession_group: str = Field(default="Software & Cloud", max_length=80)
    city: str = Field(default="Chennai", max_length=100)
    country: str = Field(default="India", max_length=100)
    region: str = Field(default="India", max_length=60)
    bio: str = Field(default="")
    skills: List[str] = Field(default_factory=list)
    open_to_mentor: bool = True
    open_to_refer: bool = False


class CollabCreateRequest(BaseModel):
    collab_type: str = Field(..., pattern="^(job|mentorship|project|business)$")
    title: str = Field(..., min_length=3, max_length=220)
    author_name: str = Field(default="MSGI Alumnus")
    author_batch: str = Field(default="2020 Batch")
    author_role: str = Field(default="Member")
    organization: str = Field(default="MSGI Network")
    location: str = Field(default="Remote / Global")
    summary: str = Field(..., min_length=5)
    tags: List[str] = Field(default_factory=list)


class ChatPostRequest(BaseModel):
    sender_name: str = Field(..., min_length=1, max_length=120)
    sender_batch: str = Field(default="MSGI Alumni", max_length=50)
    sender_role: str = Field(default="Member", max_length=60)
    content: str = Field(..., min_length=1, max_length=2000)


class AlumniProfileCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    batch: str = Field(default="2022", max_length=16)
    department: str = Field(default="CSE", max_length=50)
    course: str = Field(default="B.E. Engineering", max_length=100)
    role: str = Field(..., min_length=2, max_length=150)
    company: str = Field(..., min_length=2, max_length=150)
    industry: str = Field(default="Software & Cloud", max_length=80)
    profession_group: str = Field(default="Software & Cloud", max_length=80)
    city: str = Field(default="Chennai", max_length=100)
    country: str = Field(default="India", max_length=100)
    region: str = Field(default="India", max_length=60)
    bio: str = Field(default="")
    skills: List[str] = Field(default_factory=list)
    open_to_mentor: bool = True
    open_to_refer: bool = False
    open_to_collaborate: bool = True


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_alumni(payload: AlumniRegisterRequest, db: Session = Depends(get_db)):
    ensure_alumni_schema_and_seed(db)

    clean_username = payload.username.strip().lower()
    if db.query(User).filter(User.username == clean_username).first():
        raise HTTPException(status_code=400, detail="Username is already registered.")
    if payload.email and db.query(User).filter(User.email == payload.email.strip().lower()).first():
        raise HTTPException(status_code=400, detail="Email is already registered.")

    new_user = User(
        username=clean_username,
        email=payload.email.strip().lower() if payload.email else f"{clean_username}@alumni.msec.edu.in",
        hashed_password=hash_password(payload.password),
        full_name=payload.full_name.strip(),
        portal_type="parent",
        is_active=True,
    )
    db.add(new_user)
    db.flush()

    role = db.query(Role).filter(Role.name == "parent").first()
    if not role:
        role = Role(name="parent", description="Verified MSGI Alumni", is_active=True)
        db.add(role)
        db.flush()

    db.add(UserRole(user_id=new_user.id, role_id=role.id))

    parts = payload.full_name.strip().split()
    initials = (
        f"{parts[0][0]}{parts[-1][0]}".upper()
        if len(parts) >= 2
        else payload.full_name.strip()[:2].upper()
    )
    lat, lng, resolved_region = resolve_coords(payload.city, payload.region)

    alumni_rec = AlumniProfileRecord(
        user_id=str(new_user.id),
        name=payload.full_name.strip(),
        email=new_user.email,
        batch_year=payload.batch_year.strip(),
        department=payload.department.strip(),
        course=payload.course.strip(),
        role_title=payload.role_title.strip(),
        company=payload.company.strip(),
        industry=payload.profession_group.strip(),
        profession_group=payload.profession_group.strip(),
        city=payload.city.strip(),
        country=payload.country.strip(),
        region=resolved_region,
        latitude=lat,
        longitude=lng,
        bio=payload.bio.strip() or f"MSGI {payload.batch_year} {payload.department} alumnus.",
        skills_csv=",".join(payload.skills) if payload.skills else f"{payload.department},Networking",
        open_to_mentor=payload.open_to_mentor,
        open_to_refer=payload.open_to_refer,
        open_to_collaborate=True,
        initials=initials,
        accent_gradient="from-blue-600 to-indigo-600",
    )
    db.add(alumni_rec)

    roles_list = ["parent"]
    access_token, _, _ = create_access_token(str(new_user.id), roles_list, "parent")
    refresh_token, refresh_jti, refresh_exp = create_refresh_token(str(new_user.id), "parent")
    db.add(
        RefreshToken(
            user_id=new_user.id,
            token_jti=refresh_jti,
            expires_at=refresh_exp,
            is_revoked=False,
        )
    )
    db.commit()

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        "user_id": str(new_user.id),
        "username": new_user.username,
        "full_name": new_user.full_name,
        "email": new_user.email,
        "portal_type": "parent",
        "roles": roles_list,
        "profile": serialize_profile(alumni_rec),
    }


@router.get("/directory")
def get_alumni_directory(
    batch: Optional[str] = Query(None),
    department: Optional[str] = Query(None),
    course: Optional[str] = Query(None),
    country: Optional[str] = Query(None),
    city: Optional[str] = Query(None),
    region: Optional[str] = Query(None),
    profession: Optional[str] = Query(None),
    q: Optional[str] = Query(None),
    only_mentors: bool = Query(False),
    only_referrers: bool = Query(False),
    follower_key: str = Query("default"),
    db: Session = Depends(get_db),
):
    ensure_alumni_schema_and_seed(db)
    rows = db.query(AlumniProfileRecord).order_by(desc(AlumniProfileRecord.created_at)).all()

    filtered = []
    search_lower = q.strip().lower() if q else ""
    for row in rows:
        if batch and batch != "All" and row.batch_year != batch:
            continue
        if department and department != "All" and row.department != department:
            continue
        if course and course != "All" and course.lower() not in row.course.lower():
            continue
        if country and country != "All" and row.country != country:
            continue
        if city and city != "All" and row.city.lower() != city.lower():
            continue
        if region and region != "All" and row.region != region:
            continue
        if profession and profession != "All" and row.profession_group != profession:
            continue
        if only_mentors and not row.open_to_mentor:
            continue
        if only_referrers and not row.open_to_refer:
            continue
        if search_lower:
            hay = f"{row.name} {row.role_title} {row.company} {row.city} {row.country} {row.department} {row.course} {row.skills_csv}".lower()
            if search_lower not in hay:
                continue
        filtered.append(serialize_profile(row))

    conn_rows = db.query(AlumniConnection).filter(AlumniConnection.follower_key == follower_key).all()
    connected_ids = [c.target_profile_id for c in conn_rows]

    countries = sorted({r.country for r in rows})
    cities = sorted({r.city for r in rows})
    return {
        "items": filtered,
        "total": len(filtered),
        "connectedIds": connected_ids,
        "countries": countries,
        "cities": cities,
    }


@router.post("/directory/{profile_id}/connect")
def toggle_alumni_connection(
    profile_id: str,
    follower_key: str = Query("default"),
    db: Session = Depends(get_db),
):
    ensure_alumni_schema_and_seed(db)
    existing = (
        db.query(AlumniConnection)
        .filter(
            AlumniConnection.follower_key == follower_key,
            AlumniConnection.target_profile_id == profile_id,
        )
        .first()
    )
    if existing:
        db.delete(existing)
        connected = False
    else:
        db.add(AlumniConnection(follower_key=follower_key, target_profile_id=profile_id))
        connected = True
    db.commit()

    all_ids = [
        c.target_profile_id
        for c in db.query(AlumniConnection).filter(AlumniConnection.follower_key == follower_key).all()
    ]
    return {"connected": connected, "connectedIds": all_ids}


@router.post("/profiles", status_code=status.HTTP_201_CREATED)
def create_alumni_profile(payload: AlumniProfileCreateRequest, db: Session = Depends(get_db)):
    ensure_alumni_schema_and_seed(db)
    parts = payload.name.strip().split()
    initials = (
        f"{parts[0][0]}{parts[-1][0]}".upper()
        if len(parts) >= 2
        else payload.name.strip()[:2].upper()
    )
    lat, lng, resolved_region = resolve_coords(payload.city, payload.region)
    rec = AlumniProfileRecord(
        name=payload.name.strip(),
        batch_year=payload.batch.strip(),
        department=payload.department.strip(),
        course=payload.course.strip(),
        role_title=payload.role.strip(),
        company=payload.company.strip(),
        industry=payload.industry.strip() or payload.profession_group.strip(),
        profession_group=payload.profession_group.strip(),
        city=payload.city.strip(),
        country=payload.country.strip(),
        region=resolved_region,
        latitude=lat,
        longitude=lng,
        bio=payload.bio.strip() or f"MSGI {payload.batch} {payload.department} alumnus.",
        skills_csv=",".join(payload.skills) if payload.skills else f"{payload.department},Networking",
        open_to_mentor=payload.open_to_mentor,
        open_to_refer=payload.open_to_refer,
        open_to_collaborate=payload.open_to_collaborate,
        initials=initials,
        accent_gradient="from-blue-600 to-indigo-600",
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return serialize_profile(rec)


@router.get("/map")
def get_global_map_alumni(
    country: Optional[str] = Query(None),
    city: Optional[str] = Query(None),
    region: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    ensure_alumni_schema_and_seed(db)
    rows = db.query(AlumniProfileRecord).all()
    pins = []
    for r in rows:
        if country and country != "All" and r.country != country:
            continue
        if city and city != "All" and r.city.lower() != city.lower():
            continue
        if region and region != "All" and r.region != region:
            continue
        pins.append(serialize_profile(r))
    return {
        "pins": pins,
        "countries": sorted({r.country for r in rows}),
        "cities": sorted({r.city for r in rows}),
    }


@router.get("/collaborations")
def list_collaborations(
    collab_type: Optional[str] = Query(None),
    q: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    ensure_alumni_schema_and_seed(db)
    rows = db.query(CollaborationPost).order_by(desc(CollaborationPost.created_at)).all()
    items = []
    search_lower = q.strip().lower() if q else ""
    for row in rows:
        if collab_type and collab_type != "all" and row.collab_type != collab_type:
            continue
        if search_lower:
            hay = f"{row.title} {row.author_name} {row.organization} {row.summary} {row.tags_csv}".lower()
            if search_lower not in hay:
                continue
        items.append(serialize_collab(row))
    return {"items": items}


@router.post("/collaborations", status_code=status.HTTP_201_CREATED)
def create_collaboration(payload: CollabCreateRequest, db: Session = Depends(get_db)):
    ensure_alumni_schema_and_seed(db)
    status_map = {
        "job": "Actively Hiring",
        "mentorship": "Mentorship Open",
        "project": "Seeking Collaborators",
        "business": "Open B2B Calls",
    }
    post = CollaborationPost(
        collab_type=payload.collab_type,
        title=payload.title.strip(),
        author_name=payload.author_name.strip(),
        author_batch=payload.author_batch.strip(),
        author_role=payload.author_role.strip(),
        organization=payload.organization.strip(),
        location=payload.location.strip(),
        summary=payload.summary.strip(),
        tags_csv=",".join(payload.tags),
        status_label=status_map.get(payload.collab_type, "Open"),
    )
    db.add(post)
    db.commit()
    db.refresh(post)
    return serialize_collab(post)


@router.get("/batches")
def list_batch_communities(db: Session = Depends(get_db)):
    ensure_alumni_schema_and_seed(db)
    rooms = [
        {"id": "global-lounge", "name": "Global MSGI Lounge", "tag": "All Batches", "description": "Cross-batch announcements, milestones & welcome lounge"},
        {"id": "batch-2016", "name": "Class of 2016 Decennial", "tag": "2016 Cohort", "description": "Planning 10-year reunion showcase & cross-city mixers"},
        {"id": "batch-2020", "name": "Class of 2020 Circle", "tag": "2020 Cohort", "description": "Early-career transitions, global masters & startup catchups"},
        {"id": "software-ai", "name": "Software, Cloud & AI Guild", "tag": "Profession Guild", "description": "System design, AI research, open-source projects & referrals"},
        {"id": "chennai-chapter", "name": "Chennai Home Chapter", "tag": "City Chapter", "description": "Campus labs, student mentorship & Kodambakkam meetups"},
        {"id": "bay-area-chapter", "name": "Bay Area & North America", "tag": "Global Chapter", "description": "San Francisco, New York, Toronto demo nights & networking"},
    ]
    for room in rooms:
        count = db.query(CommunityChatMessage).filter(CommunityChatMessage.room_id == room["id"]).count()
        room["messageCount"] = count
    return {"rooms": rooms}


@router.get("/chat/{room_id}")
def get_room_messages(room_id: str, db: Session = Depends(get_db)):
    ensure_alumni_schema_and_seed(db)
    msgs = (
        db.query(CommunityChatMessage)
        .filter(CommunityChatMessage.room_id == room_id)
        .order_by(CommunityChatMessage.created_at.asc())
        .all()
    )
    return {
        "roomId": room_id,
        "messages": [
            {
                "id": m.id,
                "roomId": m.room_id,
                "senderName": m.sender_name,
                "senderBatch": m.sender_batch,
                "senderRole": m.sender_role,
                "content": m.content,
                "timestamp": m.created_at.strftime("%I:%M %p") if m.created_at else "Now",
            }
            for m in msgs
        ],
    }


@router.post("/chat/{room_id}", status_code=status.HTTP_201_CREATED)
async def post_room_message(room_id: str, payload: ChatPostRequest, db: Session = Depends(get_db)):
    ensure_alumni_schema_and_seed(db)
    msg = CommunityChatMessage(
        room_id=room_id,
        sender_name=payload.sender_name.strip(),
        sender_batch=payload.sender_batch.strip(),
        sender_role=payload.sender_role.strip(),
        content=payload.content.strip(),
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    out = {
        "id": msg.id,
        "roomId": msg.room_id,
        "senderName": msg.sender_name,
        "senderBatch": msg.sender_batch,
        "senderRole": msg.sender_role,
        "content": msg.content,
        "timestamp": msg.created_at.strftime("%I:%M %p"),
    }
    await ws_manager.broadcast(room_id, out)
    return out


class RoomWebSocketManager:
    def __init__(self) -> None:
        self.active: Dict[str, List[WebSocket]] = {}

    async def connect(self, room_id: str, websocket: WebSocket) -> None:
        await websocket.accept()
        self.active.setdefault(room_id, []).append(websocket)

    def disconnect(self, room_id: str, websocket: WebSocket) -> None:
        conns = self.active.get(room_id, [])
        if websocket in conns:
            conns.remove(websocket)

    async def broadcast(self, room_id: str, payload: dict) -> None:
        dead: List[WebSocket] = []
        for ws in self.active.get(room_id, []):
            try:
                await ws.send_json(payload)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(room_id, ws)


ws_manager = RoomWebSocketManager()


@router.websocket("/ws/{room_id}")
async def websocket_room_chat(websocket: WebSocket, room_id: str):
    await ws_manager.connect(room_id, websocket)
    try:
        while True:
            raw = await websocket.receive_text()
            data = json.loads(raw)
            content = str(data.get("content", "")).strip()
            if not content:
                continue
            sender_name = str(data.get("senderName", "MSGI Member")).strip() or "MSGI Member"
            sender_batch = str(data.get("senderBatch", "MSGI Alumni")).strip() or "MSGI Alumni"
            sender_role = str(data.get("senderRole", "Member")).strip() or "Member"

            db = SessionLocal()
            try:
                ensure_alumni_schema_and_seed(db)
                msg = CommunityChatMessage(
                    room_id=room_id,
                    sender_name=sender_name,
                    sender_batch=sender_batch,
                    sender_role=sender_role,
                    content=content,
                )
                db.add(msg)
                db.commit()
                db.refresh(msg)
                payload = {
                    "id": msg.id,
                    "roomId": msg.room_id,
                    "senderName": msg.sender_name,
                    "senderBatch": msg.sender_batch,
                    "senderRole": msg.sender_role,
                    "content": msg.content,
                    "timestamp": datetime.now(timezone.utc).strftime("%I:%M %p"),
                }
            finally:
                db.close()

            await ws_manager.broadcast(room_id, payload)
    except WebSocketDisconnect:
        ws_manager.disconnect(room_id, websocket)
    except Exception:
        ws_manager.disconnect(room_id, websocket)


class AdminCreateUserRequest(BaseModel):
    account_type: str = Field(..., pattern="^(staff|student|alumni)$")
    full_name: str = Field(..., min_length=2, max_length=150)
    username: str = Field(..., min_length=2, max_length=100)
    password: str = Field(..., min_length=3, max_length=128)
    email: Optional[str] = Field(default=None, max_length=255)
    department: str = Field(default="CSE", max_length=100)
    batch_year: str = Field(default="2024", max_length=20)
    company: str = Field(default="MSEC", max_length=160)
    role_title: str = Field(default="Member", max_length=160)
    city: str = Field(default="Chennai", max_length=120)


@router.get("/admin/users")
def admin_list_users(db: Session = Depends(get_db)):
    ensure_alumni_schema_and_seed(db)
    users = db.query(User).order_by(desc(User.created_at)).limit(100).all()
    items = []
    for u in users:
        roles = [ur.role.name for ur in u.user_roles if ur.role and ur.role.is_active]
        account_type = (
            "alumni"
            if u.portal_type == "parent"
            else ("student" if u.portal_type == "student" else "staff")
        )
        items.append(
            {
                "id": str(u.id),
                "username": u.username,
                "full_name": u.full_name,
                "email": u.email,
                "portal_type": u.portal_type,
                "account_type": account_type,
                "roles": roles,
                "is_active": u.is_active,
                "created_at": u.created_at.isoformat() if u.created_at else None,
            }
        )
    return {"items": items, "total": len(items)}


@router.post("/admin/users", status_code=status.HTTP_201_CREATED)
def admin_create_user(payload: AdminCreateUserRequest, db: Session = Depends(get_db)):
    ensure_alumni_schema_and_seed(db)

    clean_username = payload.username.strip().lower()
    if db.query(User).filter(User.username == clean_username).first():
        raise HTTPException(status_code=400, detail="Username is already registered.")

    clean_email = payload.email.strip().lower() if payload.email and payload.email.strip() else None
    if clean_email and db.query(User).filter(User.email == clean_email).first():
        raise HTTPException(status_code=400, detail="Email is already registered.")

    if payload.account_type == "staff":
        portal_type = "staff"
        role_name = "staff"
        role_desc = "MSGI Staff / Faculty"
        default_domain = "staff.msec.edu.in"
    elif payload.account_type == "student":
        portal_type = "student"
        role_name = "student"
        role_desc = "MSGI Student"
        default_domain = "student.msec.edu.in"
    else:
        portal_type = "parent"
        role_name = "parent"
        role_desc = "Verified MSGI Alumni"
        default_domain = "alumni.msec.edu.in"

    final_email = clean_email or f"{clean_username}@{default_domain}"

    new_user = User(
        username=clean_username,
        email=final_email,
        hashed_password=hash_password(payload.password),
        full_name=payload.full_name.strip(),
        portal_type=portal_type,
        is_active=True,
    )
    db.add(new_user)
    db.flush()

    role = db.query(Role).filter(Role.name == role_name).first()
    if not role:
        role = Role(name=role_name, description=role_desc, is_active=True)
        db.add(role)
        db.flush()

    db.add(UserRole(user_id=new_user.id, role_id=role.id))

    if payload.account_type == "alumni":
        parts = payload.full_name.strip().split()
        initials = (
            f"{parts[0][0]}{parts[-1][0]}".upper()
            if len(parts) >= 2
            else payload.full_name.strip()[:2].upper()
        )
        lat, lng, resolved_region = resolve_coords(payload.city, "India")
        alumni_rec = AlumniProfileRecord(
            user_id=str(new_user.id),
            name=payload.full_name.strip(),
            email=final_email,
            batch_year=payload.batch_year.strip() or "2024",
            department=payload.department.strip() or "CSE",
            course=f"B.E. {payload.department.strip() or 'CSE'}",
            role_title=payload.role_title.strip() or "Alumni Member",
            company=payload.company.strip() or "MSGI Network",
            industry="Technology & Engineering",
            profession_group="Software & Engineering",
            city=payload.city.strip() or "Chennai",
            country="India",
            region=resolved_region,
            latitude=lat,
            longitude=lng,
            bio=f"MSGI {payload.batch_year} {payload.department} alumnus.",
            skills_csv=f"{payload.department},Networking",
            open_to_mentor=True,
            open_to_refer=False,
            open_to_collaborate=True,
            initials=initials,
            accent_gradient="from-blue-600 to-indigo-600",
        )
        db.add(alumni_rec)

    db.commit()
    db.refresh(new_user)

    return {
        "id": str(new_user.id),
        "username": new_user.username,
        "full_name": new_user.full_name,
        "email": new_user.email,
        "portal_type": new_user.portal_type,
        "account_type": payload.account_type,
        "roles": [role_name],
        "is_active": new_user.is_active,
        "created_at": new_user.created_at.isoformat() if new_user.created_at else None,
    }
