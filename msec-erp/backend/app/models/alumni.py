import uuid
from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import Boolean, DateTime, Float, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.db.base import Base


class AlumniProfileRecord(Base):
    """Geolocated MSGI alumni member profile compatible with PostgreSQL & SQLite."""
    __tablename__ = "alumni_profiles"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: f"ALM-{uuid.uuid4().hex[:10]}")
    user_id: Mapped[Optional[str]] = mapped_column(String(64), index=True, nullable=True)
    name: Mapped[str] = mapped_column(String(150), nullable=False, index=True)
    email: Mapped[Optional[str]] = mapped_column(String(255), nullable=True, index=True)
    batch_year: Mapped[str] = mapped_column(String(16), nullable=False, index=True)
    department: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    course: Mapped[str] = mapped_column(String(100), nullable=False, default="B.E. / B.Tech")
    role_title: Mapped[str] = mapped_column(String(150), nullable=False)
    company: Mapped[str] = mapped_column(String(150), nullable=False)
    industry: Mapped[str] = mapped_column(String(120), nullable=False, default="Engineering & Tech")
    profession_group: Mapped[str] = mapped_column(String(80), nullable=False, index=True, default="Software & Cloud")
    city: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    country: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    region: Mapped[str] = mapped_column(String(60), nullable=False, index=True)
    latitude: Mapped[float] = mapped_column(Float, nullable=False, default=13.0827)
    longitude: Mapped[float] = mapped_column(Float, nullable=False, default=80.2707)
    bio: Mapped[str] = mapped_column(Text, nullable=False, default="")
    skills_csv: Mapped[str] = mapped_column(Text, nullable=False, default="")
    open_to_mentor: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    open_to_refer: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    open_to_collaborate: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    initials: Mapped[str] = mapped_column(String(8), nullable=False, default="MS")
    accent_gradient: Mapped[str] = mapped_column(String(80), nullable=False, default="from-blue-600 to-indigo-600")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )


class AlumniConnection(Base):
    """Tracks peer-to-peer alumni connections."""
    __tablename__ = "alumni_connections"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: f"CON-{uuid.uuid4().hex[:10]}")
    follower_key: Mapped[str] = mapped_column(String(120), index=True, nullable=False)
    target_profile_id: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )


class CollaborationPost(Base):
    """Jobs, Mentorship offers, Project collaborations & Business connections."""
    __tablename__ = "alumni_collaborations"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: f"COL-{uuid.uuid4().hex[:10]}")
    collab_type: Mapped[str] = mapped_column(String(32), index=True, nullable=False)  # job | mentorship | project | business
    title: Mapped[str] = mapped_column(String(220), nullable=False)
    author_name: Mapped[str] = mapped_column(String(120), nullable=False)
    author_batch: Mapped[str] = mapped_column(String(40), nullable=False)
    author_role: Mapped[str] = mapped_column(String(120), nullable=False)
    organization: Mapped[str] = mapped_column(String(150), nullable=False)
    location: Mapped[str] = mapped_column(String(120), nullable=False, default="Remote / Global")
    summary: Mapped[str] = mapped_column(Text, nullable=False)
    tags_csv: Mapped[str] = mapped_column(Text, nullable=False, default="")
    status_label: Mapped[str] = mapped_column(String(60), nullable=False, default="Open")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )


class CommunityChatMessage(Base):
    """Real-time batch & chapter group chat messages stored persistently."""
    __tablename__ = "alumni_chat_messages"

    id: Mapped[str] = mapped_column(String(64), primary_key=True, default=lambda: f"CHT-{uuid.uuid4().hex[:10]}")
    room_id: Mapped[str] = mapped_column(String(80), index=True, nullable=False)
    sender_name: Mapped[str] = mapped_column(String(120), nullable=False)
    sender_batch: Mapped[str] = mapped_column(String(50), nullable=False, default="MSGI Alumni")
    sender_role: Mapped[str] = mapped_column(String(60), nullable=False, default="Member")
    content: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )
