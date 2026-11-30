export interface MentorCard {
  id: string;
  name: string;
  batch: string;
  role: string;
  company: string;
  topic: string;
  campus: 'MSEC' | 'MCW';
}

export interface QaQuestion {
  id: string;
  author: string;
  authorRole: string;
  question: string;
  tag: string;
  createdAt: string;
  answers: { id: string; by: string; role: string; text: string }[];
  approved?: boolean;
}

export interface OpportunityCard {
  id: string;
  kind: 'job' | 'internship';
  title: string;
  org: string;
  location: string;
  by: string;
  tag: string;
}

export interface CareerJourney {
  id: string;
  name: string;
  batch: string;
  steps: [string, string, string];
  note: string;
}

export interface ProjectCard {
  id: string;
  title: string;
  owner: string;
  ownerRole: string;
  seeking: string;
  stage: string;
}

export interface ChallengeCard {
  id: string;
  title: string;
  sponsor: string;
  reward: string;
  deadline: string;
}

export interface VolunteerSlot {
  id: string;
  title: string;
  format: string;
  date: string;
  spots: number;
}

export interface ManagedPerson {
  id: string;
  name: string;
  role: 'alumni' | 'student' | 'faculty';
  batchOrDept: string;
  city: string;
  verified: boolean;
}

export interface ManagedCircle {
  id: string;
  name: string;
  kind: 'Batch' | 'Reunion' | 'Club';
  members: number;
  active: boolean;
}

export interface SpotlightItem {
  id: string;
  name: string;
  batch: string;
  headline: string;
  featured: boolean;
}

export interface UserProfileData {
  fullName: string;
  campus: 'MSEC' | 'MCW';
  batch: string;
  department: string;
  headline: string;
  city: string;
  country: string;
  skills: string;
  openToMentor: boolean;
  openToRefer: boolean;
  bio?: string;
  linkedin?: string;
  availability?: 'Open to Chat' | 'Mentoring' | 'Hiring' | 'Focused';
  avatarTheme?: 'aurora' | 'mint' | 'violet' | 'rose';
  showOnMap?: boolean;
  allowMessages?: boolean;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): T {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota error
  }
  return value;
}

export const INITIAL_MENTORS: MentorCard[] = [
  { id: 'M1', name: 'Ananya Sundaram', batch: '2015', role: 'Staff ML Engineer', company: 'Nvidia', topic: 'AI Systems & Grad School', campus: 'MSEC' },
  { id: 'M2', name: 'Priya Dharshini', batch: '2014', role: 'Product Lead', company: 'Atlassian', topic: 'Product & UX Transitions', campus: 'MCW' },
  { id: 'M3', name: 'Vikramaditya Menon', batch: '2013', role: 'EV Powertrain Lead', company: 'Ather', topic: 'Hardware & Core R&D', campus: 'MSEC' },
  { id: 'M4', name: 'Divya Krishnan', batch: '2018', role: 'Cloud Architect', company: 'AWS', topic: 'Distributed Systems & Cloud', campus: 'MCW' },
];

export const INITIAL_QA: QaQuestion[] = [
  {
    id: 'Q1',
    author: 'Rohan K',
    authorRole: '3rd Year CSE',
    question: 'Best way to prepare for system design rounds as a fresher?',
    tag: 'Careers',
    createdAt: '2h ago',
    approved: true,
    answers: [
      { id: 'A1', by: 'Karthik Subramanian', role: '2011 CSE • Google', text: 'Focus on fundamentals: caching, queues, and clean API contracts. Mock one real service per week.' },
    ],
  },
  {
    id: 'Q2',
    author: 'Meera S',
    authorRole: 'Final Year ECE',
    question: 'Do semiconductor teams value RTL open-source projects over grades?',
    tag: 'Core Tech',
    createdAt: '5h ago',
    approved: true,
    answers: [],
  },
  {
    id: 'Q3',
    author: 'Arjun P',
    authorRole: '2nd Year IT',
    question: 'Looking for alumni feedback on building an MS portfolio.',
    tag: 'Higher Ed',
    createdAt: '1d ago',
    approved: true,
    answers: [
      { id: 'A2', by: 'Ananya Sundaram', role: '2015 • Nvidia', text: 'Document 2 reproducible research benchmarks on GitHub with concise writeups.' },
    ],
  },
];

export const INITIAL_OPPORTUNITIES: OpportunityCard[] = [
  { id: 'OP1', kind: 'job', title: 'Frontend Engineer (React + WebGL)', org: 'Razorpay', location: 'Bengaluru', by: 'Siddharth Rao (2016)', tag: 'Referral' },
  { id: 'OP2', kind: 'internship', title: 'Summer Embedded Systems Intern', org: 'Ather Energy', location: 'Chennai / BLR', by: 'Vikramaditya Menon (2013)', tag: '6 Months' },
  { id: 'OP3', kind: 'job', title: 'Data Analyst — FinTech Risk', org: 'Stripe', location: 'Hybrid', by: 'Priya Dharshini (2014)', tag: 'Direct Referral' },
  { id: 'OP4', kind: 'internship', title: 'AI Product Design Intern', org: 'Freshworks', location: 'Chennai', by: 'Neha Natarajan (2019)', tag: 'Stipend' },
];

export const INITIAL_JOURNEYS: CareerJourney[] = [
  { id: 'J1', name: 'Kavya Ramesh', batch: '2016 ECE', steps: ['MSEC Labs', 'VLSI Intern', 'Lead Silicon Designer'], note: 'Started with campus hardware club; two internships unlocked core R&D.' },
  { id: 'J2', name: 'Deepak Varma', batch: '2012 Mech', steps: ['MSEC SAE', 'EV R&D', 'VP Operations'], note: 'Leaned on batch mentors when pivoting from core design to operations.' },
  { id: 'J3', name: 'Shruti Iyer', batch: '2019 CSE', steps: ['MCW Honors', 'MS Robotics', 'Autonomy Engineer'], note: 'Published undergraduate thesis with faculty guide before MS.' },
];

export const INITIAL_PROJECTS: ProjectCard[] = [
  { id: 'PR1', title: 'Campus Solar Grid Monitor', owner: 'Dr. S. Raghavan', ownerRole: 'Faculty • EEE', seeking: 'IoT + React Teammates', stage: 'Active Build' },
  { id: 'PR2', title: 'Tamil Voice Study Companion', owner: 'Aishwarya N', ownerRole: '2025 CSE', seeking: 'ML + UI Designer', stage: 'Recruiting' },
  { id: 'PR3', title: 'EV Battery Thermal Twin', owner: 'Vikramaditya M', ownerRole: '2013 Alumni', seeking: '2 Student Researchers', stage: 'Mentored' },
];

export const INITIAL_CHALLENGES: ChallengeCard[] = [
  { id: 'CH1', title: 'Zero-Waste Campus Hack', sponsor: 'MSGI Green Council', reward: '₹25,000 + Incubation', deadline: 'Dec 28' },
  { id: 'CH2', title: 'AI FinLit Sprint', sponsor: '2015 Alumni Guild', reward: 'Fast-Track Internships', deadline: 'Jan 12' },
];

export const INITIAL_VOLUNTEER: VolunteerSlot[] = [
  { id: 'V1', title: '20-Min Portfolio Reviews', format: 'Online 1:1', date: 'Saturdays', spots: 8 },
  { id: 'V2', title: 'Industry Guest Talk', format: 'Kodambakkam Hall', date: 'Jan Cohort Week', spots: 3 },
  { id: 'V3', title: 'Mock Technical Panel', format: 'Hybrid', date: 'Monthly', spots: 5 },
];

export const INITIAL_PEOPLE: ManagedPerson[] = [
  { id: 'P1', name: 'Vikramaditya Menon', role: 'alumni', batchOrDept: '2013 • EEE', city: 'Chennai', verified: true },
  { id: 'P2', name: 'Priya Dharshini', role: 'alumni', batchOrDept: '2014 • CSE', city: 'London', verified: true },
  { id: 'P3', name: 'Rohan Kartik', role: 'student', batchOrDept: '3rd Yr • CSE', city: 'Chennai', verified: false },
  { id: 'P4', name: 'Meera Sundar', role: 'student', batchOrDept: 'Final Yr • ECE', city: 'Chennai', verified: true },
  { id: 'P5', name: 'Dr. S. Raghavan', role: 'faculty', batchOrDept: 'Professor • EEE', city: 'Chennai', verified: true },
  { id: 'P6', name: 'Prof. Lakshmi Narayanan', role: 'faculty', batchOrDept: 'Mentor • CSE', city: 'Chennai', verified: false },
];

export const INITIAL_CIRCLES: ManagedCircle[] = [
  { id: 'C1', name: 'Class of 2016 Decennial', kind: 'Reunion', members: 148, active: true },
  { id: 'C2', name: 'My Batch • 2020 Circle', kind: 'Batch', members: 212, active: true },
  { id: 'C3', name: 'AI & Robotics Club', kind: 'Club', members: 94, active: true },
  { id: 'C4', name: 'Women in Tech Circle', kind: 'Club', members: 176, active: true },
];

export const INITIAL_SPOTLIGHTS: SpotlightItem[] = [
  { id: 'SP1', name: 'Ananya Sundaram', batch: '2015', headline: 'Led open-source inference speedup at Nvidia', featured: true },
  { id: 'SP2', name: 'Deepak Varma', batch: '2012', headline: 'Scaled EV battery manufacturing across 3 cities', featured: true },
  { id: 'SP3', name: 'Neha Natarajan', batch: '2019', headline: 'Forbes 30 Under 30 finalist in FinTech UX', featured: false },
];

export function getMentorMatchIds(): string[] {
  return readJson<string[]>('msgi_matched_mentors_v1', []);
}
export function toggleMentorMatchId(id: string): string[] {
  const prev = getMentorMatchIds();
  const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
  return writeJson('msgi_matched_mentors_v1', next);
}

export function getQaList(): QaQuestion[] {
  return readJson<QaQuestion[]>('msgi_qa_v1', INITIAL_QA);
}
export function saveQaList(list: QaQuestion[]): QaQuestion[] {
  return writeJson('msgi_qa_v1', list);
}

export function getOpportunities(): OpportunityCard[] {
  return readJson<OpportunityCard[]>('msgi_opps_v1', INITIAL_OPPORTUNITIES);
}
export function saveOpportunities(list: OpportunityCard[]): OpportunityCard[] {
  return writeJson('msgi_opps_v1', list);
}
export function getAppliedOppIds(): string[] {
  return readJson<string[]>('msgi_applied_opps_v1', []);
}
export function toggleAppliedOppId(id: string): string[] {
  const prev = getAppliedOppIds();
  const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
  return writeJson('msgi_applied_opps_v1', next);
}

export function getJourneys(): CareerJourney[] {
  return readJson<CareerJourney[]>('msgi_journeys_v1', INITIAL_JOURNEYS);
}
export function saveJourneys(list: CareerJourney[]): CareerJourney[] {
  return writeJson('msgi_journeys_v1', list);
}

export function getProjects(): ProjectCard[] {
  return readJson<ProjectCard[]>('msgi_projects_v1', INITIAL_PROJECTS);
}
export function saveProjects(list: ProjectCard[]): ProjectCard[] {
  return writeJson('msgi_projects_v1', list);
}
export function getJoinedProjectIds(): string[] {
  return readJson<string[]>('msgi_joined_projects_v1', []);
}
export function toggleJoinedProjectId(id: string): string[] {
  const prev = getJoinedProjectIds();
  const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
  return writeJson('msgi_joined_projects_v1', next);
}

export function getJoinedChallengeIds(): string[] {
  return readJson<string[]>('msgi_joined_challenges_v1', []);
}
export function toggleJoinedChallengeId(id: string): string[] {
  const prev = getJoinedChallengeIds();
  const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
  return writeJson('msgi_joined_challenges_v1', next);
}

export function getVolunteerIds(): string[] {
  return readJson<string[]>('msgi_volunteer_v1', []);
}
export function toggleVolunteerId(id: string): string[] {
  const prev = getVolunteerIds();
  const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
  return writeJson('msgi_volunteer_v1', next);
}

export function getManagedPeople(): ManagedPerson[] {
  return readJson<ManagedPerson[]>('msgi_admin_people_v1', INITIAL_PEOPLE);
}
export function saveManagedPeople(list: ManagedPerson[]): ManagedPerson[] {
  return writeJson('msgi_admin_people_v1', list);
}

export function getManagedCircles(): ManagedCircle[] {
  return readJson<ManagedCircle[]>('msgi_admin_circles_v1', INITIAL_CIRCLES);
}
export function saveManagedCircles(list: ManagedCircle[]): ManagedCircle[] {
  return writeJson('msgi_admin_circles_v1', list);
}

export function getSpotlights(): SpotlightItem[] {
  return readJson<SpotlightItem[]>('msgi_spotlights_v1', INITIAL_SPOTLIGHTS);
}
export function saveSpotlights(list: SpotlightItem[]): SpotlightItem[] {
  return writeJson('msgi_spotlights_v1', list);
}

export function getUserProfile(defaultName: string): UserProfileData {
  const base: UserProfileData = {
    fullName: defaultName || 'MSGI Member',
    campus: 'MSEC',
    batch: '2019',
    department: 'CSE',
    headline: 'Product & Cloud Engineering',
    city: 'Chennai',
    country: 'India',
    skills: 'React, AI, Cloud',
    openToMentor: true,
    openToRefer: true,
    bio: 'Proud MSGIan building scalable systems and helping fellow batchmates connect worldwide.',
    linkedin: '',
    availability: 'Open to Chat',
    avatarTheme: 'aurora',
    showOnMap: true,
    allowMessages: true,
  };
  return { ...base, ...readJson<Partial<UserProfileData>>('msgi_my_profile_v1', {}) };
}

export function saveUserProfile(profile: UserProfileData): UserProfileData {
  return writeJson('msgi_my_profile_v1', profile);
}
