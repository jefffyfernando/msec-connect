export type ProfessionGroup =
  | 'Software & Cloud'
  | 'AI & Research'
  | 'Semiconductors & EV'
  | 'Startups & Finance'
  | 'Core Engineering';

export interface AlumniProfile {
  id: string;
  name: string;
  batch: string;
  department: 'CSE' | 'ECE' | 'EEE' | 'Mechanical' | 'Civil' | 'IT' | 'MBA';
  role: string;
  company: string;
  industry: string;
  professionGroup?: ProfessionGroup;
  city: string;
  country: string;
  region: 'India' | 'North America' | 'Europe' | 'Middle East' | 'Asia-Pacific';
  bio: string;
  skills: string[];
  openToMentor: boolean;
  openToRefer: boolean;
  openToCollaborate: boolean;
  initials: string;
  accentGradient: string;
}

export function inferProfessionGroup(alumnus: Pick<AlumniProfile, 'industry' | 'role' | 'department' | 'professionGroup'>): ProfessionGroup {
  if (alumnus.professionGroup) return alumnus.professionGroup;
  const text = `${alumnus.industry} ${alumnus.role} ${alumnus.department}`.toLowerCase();
  if (text.includes('ai') || text.includes('ml') || text.includes('scientist') || text.includes('research')) {
    return 'AI & Research';
  }
  if (text.includes('silicon') || text.includes('semiconductor') || text.includes('ev') || text.includes('robotics') || text.includes('firmware') || text.includes('ece') || text.includes('eee')) {
    return 'Semiconductors & EV';
  }
  if (text.includes('venture') || text.includes('founder') || text.includes('fintech') || text.includes('product') || text.includes('mba')) {
    return 'Startups & Finance';
  }
  if (text.includes('cloud') || text.includes('saas') || text.includes('cyber') || text.includes('software') || text.includes('cse') || text.includes('it')) {
    return 'Software & Cloud';
  }
  return 'Core Engineering';
}

export interface GlobalChapter {
  id: string;
  city: string;
  country: string;
  region: 'India' | 'North America' | 'Europe' | 'Middle East' | 'Asia-Pacific';
  xPct: number;
  yPct: number;
  memberCount: number;
  activeMentors: number;
  leadName: string;
  leadBatch: string;
  nextMeetup: string;
  highlights: string;
}

export interface CollaborationItem {
  id: string;
  type: 'mentorship' | 'referral' | 'venture';
  title: string;
  authorName: string;
  authorBatch: string;
  authorRole: string;
  organization: string;
  location: string;
  summary: string;
  tags: string[];
  statusLabel: string;
  postedAt: string;
}

export interface CommunityEvent {
  id: string;
  title: string;
  category: 'Reunion' | 'Chapter Mixer' | 'Career & Tech' | 'Homecoming';
  date: string;
  time: string;
  location: string;
  chapter: string;
  host: string;
  rsvpCount: number;
  description: string;
}

export const DEFAULT_ALUMNI: AlumniProfile[] = [
  {
    id: 'ALM-2011-01',
    name: 'Karthik Subramanian',
    batch: '2011',
    department: 'CSE',
    role: 'Principal Systems Architect',
    company: 'CloudScale Technologies',
    industry: 'Cloud & Distributed Systems',
    city: 'San Francisco',
    country: 'United States',
    region: 'North America',
    bio: 'Architecting high-throughput distributed databases. Happy to guide MSGI grads breaking into core systems engineering and Bay Area chapters.',
    skills: ['Distributed Systems', 'Go', 'Kubernetes', 'System Design'],
    openToMentor: true,
    openToRefer: true,
    openToCollaborate: true,
    initials: 'KS',
    accentGradient: 'from-blue-600 to-indigo-700',
  },
  {
    id: 'ALM-2014-02',
    name: 'Divya Narayanan',
    batch: '2014',
    department: 'ECE',
    role: 'Lead Silicon Verification Engineer',
    company: 'ARM Holdings',
    industry: 'Semiconductors & Embedded',
    city: 'Bengaluru',
    country: 'India',
    region: 'India',
    bio: 'Leading RTL verification teams for mobile & edge AI silicon. Coordinating the Bengaluru MSGI mentorship circle.',
    skills: ['VLSI', 'SystemVerilog', 'Edge AI', 'Hardware Architecture'],
    openToMentor: true,
    openToRefer: true,
    openToCollaborate: false,
    initials: 'DN',
    accentGradient: 'from-amber-500 to-orange-600',
  },
  {
    id: 'ALM-2008-03',
    name: 'Suresh Balasubramanian',
    batch: '2008',
    department: 'Mechanical',
    role: 'VP of Clean Energy Operations',
    company: 'Vestas Renewables',
    industry: 'CleanTech & Manufacturing',
    city: 'London',
    country: 'United Kingdom',
    region: 'Europe',
    bio: '17+ years scaling offshore wind turbine supply chains across Europe. Looking to co-invest and advise sustainable hardware startups.',
    skills: ['Renewable Energy', 'Operations', 'Supply Chain', 'Venture Advisory'],
    openToMentor: true,
    openToRefer: false,
    openToCollaborate: true,
    initials: 'SB',
    accentGradient: 'from-emerald-600 to-teal-700',
  },
  {
    id: 'ALM-2016-04',
    name: 'Ananya Krishnamurthy',
    batch: '2016',
    department: 'IT',
    role: 'Staff Product Manager',
    company: 'Grab',
    industry: 'FinTech & Consumer Apps',
    city: 'Singapore',
    country: 'Singapore',
    region: 'Asia-Pacific',
    bio: 'Building Southeast Asia payments & merchant lending tools. Leading APAC MSGI Women in Tech connect sessions.',
    skills: ['Product Strategy', 'FinTech', 'Growth', 'UX Research'],
    openToMentor: true,
    openToRefer: true,
    openToCollaborate: true,
    initials: 'AK',
    accentGradient: 'from-purple-600 to-fuchsia-600',
  },
  {
    id: 'ALM-2009-05',
    name: 'Arvind Rajagopal',
    batch: '2009',
    department: 'Civil',
    role: 'Director of Urban Infrastructure',
    company: 'Emaar Engineering',
    industry: 'Infrastructure & Smart Cities',
    city: 'Dubai',
    country: 'UAE',
    region: 'Middle East',
    bio: 'Directing smart-city transit & sustainable structural programs in the GCC region. Always glad to welcome MSEC/MSGI grads relocating to Dubai.',
    skills: ['Structural Design', 'Smart Cities', 'BIM', 'Project Controls'],
    openToMentor: true,
    openToRefer: true,
    openToCollaborate: false,
    initials: 'AR',
    accentGradient: 'from-cyan-600 to-blue-700',
  },
  {
    id: 'ALM-2019-06',
    name: 'Meenakshi Sundaram R',
    batch: '2019',
    department: 'CSE',
    role: 'Applied ML Scientist',
    company: 'DeepMind Health Partner Labs',
    industry: 'AI & Healthcare Tech',
    city: 'Toronto',
    country: 'Canada',
    region: 'North America',
    bio: 'Researching multimodal diagnostic imaging models. Looking for MSGI collaborators on open biomedical datasets and graduate school SOP reviews.',
    skills: ['PyTorch', 'Computer Vision', 'Healthcare AI', 'Research'],
    openToMentor: true,
    openToRefer: false,
    openToCollaborate: true,
    initials: 'MS',
    accentGradient: 'from-rose-500 to-red-600',
  },
  {
    id: 'ALM-2013-07',
    name: 'Vikramaditya Menon',
    batch: '2013',
    department: 'EEE',
    role: 'EV Powertrain Engineering Lead',
    company: 'Ather Energy',
    industry: 'Electric Mobility & Robotics',
    city: 'Chennai',
    country: 'India',
    region: 'India',
    bio: 'Working on battery thermal systems and motor controllers. Hosting monthly campus alumni engineering showcases in Kodambakkam.',
    skills: ['EV Powertrain', 'BMS', 'Embedded C', 'Power Electronics'],
    openToMentor: true,
    openToRefer: true,
    openToCollaborate: true,
    initials: 'VM',
    accentGradient: 'from-indigo-600 to-violet-700',
  },
  {
    id: 'ALM-2017-08',
    name: 'Shruti Venkatesh',
    batch: '2017',
    department: 'MBA',
    role: 'Investment Principal',
    company: 'Peak XV Partners',
    industry: 'Venture Capital & Startups',
    city: 'Mumbai',
    country: 'India',
    region: 'India',
    bio: 'Backing early-stage SaaS & deeptech founders. Open to pitch decks from MSGI alumni entrepreneurs and student innovators.',
    skills: ['Venture Capital', 'SaaS Metrics', 'Fundraising', 'GTM'],
    openToMentor: true,
    openToRefer: false,
    openToCollaborate: true,
    initials: 'SV',
    accentGradient: 'from-amber-600 to-yellow-600',
  },
  {
    id: 'ALM-2015-09',
    name: 'Pranav Deshmukh',
    batch: '2015',
    department: 'CSE',
    role: 'Senior Cybersecurity Architect',
    company: 'CrowdStrike',
    industry: 'Cybersecurity',
    city: 'New York',
    country: 'United States',
    region: 'North America',
    bio: 'Zero-trust infrastructure and threat intelligence lead. Running East Coast MSGI referral threads for graduating seniors.',
    skills: ['Cloud Security', 'Zero Trust', 'Rust', 'Threat Intel'],
    openToMentor: false,
    openToRefer: true,
    openToCollaborate: false,
    initials: 'PD',
    accentGradient: 'from-slate-700 to-slate-900',
  },
  {
    id: 'ALM-2020-10',
    name: 'Nandini Natarajan',
    batch: '2020',
    department: 'ECE',
    role: 'Robotics Firmware Engineer',
    company: 'Bosch Mobility Solutions',
    industry: 'Automotive & Robotics',
    city: 'Berlin',
    country: 'Germany',
    region: 'Europe',
    bio: 'Developing autonomous warehouse robotics stacks in Germany. Happy to help MSGIians pursuing MS/careers across the EU.',
    skills: ['ROS2', 'C++', 'Sensor Fusion', 'Autonomous Systems'],
    openToMentor: true,
    openToRefer: true,
    openToCollaborate: true,
    initials: 'NN',
    accentGradient: 'from-teal-600 to-emerald-700',
  },
  {
    id: 'ALM-2012-11',
    name: 'Raghavendra Rao',
    batch: '2012',
    department: 'IT',
    role: 'Co-Founder & CTO',
    company: 'Kaveri Cloud Labs',
    industry: 'B2B SaaS & Entrepreneurship',
    city: 'Hyderabad',
    country: 'India',
    region: 'India',
    bio: 'Bootstrapped developer analytics platform to 400+ enterprise teams. Actively hiring MSGI interns and engineers.',
    skills: ['TypeScript', 'PostgreSQL', 'Startups', 'Engineering Leadership'],
    openToMentor: true,
    openToRefer: true,
    openToCollaborate: true,
    initials: 'RR',
    accentGradient: 'from-sky-600 to-blue-700',
  },
  {
    id: 'ALM-2018-12',
    name: 'Harishankar Krishnan',
    batch: '2018',
    department: 'Mechanical',
    role: 'Aerospace Propulsion Specialist',
    company: 'Gilmour Space Technologies',
    industry: 'Aerospace & Defense',
    city: 'Sydney',
    country: 'Australia',
    region: 'Asia-Pacific',
    bio: 'Hybrid rocket propulsion design and test telemetry. Connecting MSGIians across Australia & New Zealand.',
    skills: ['CFD', 'Propulsion', 'CAD', 'Flight Telemetry'],
    openToMentor: true,
    openToRefer: false,
    openToCollaborate: true,
    initials: 'HK',
    accentGradient: 'from-indigo-500 to-blue-800',
  },
];

export const GLOBAL_CHAPTERS: GlobalChapter[] = [
  {
    id: 'CH-CHN',
    city: 'Chennai',
    country: 'India (Home Campus)',
    region: 'India',
    xPct: 71.51,
    yPct: 48.5,
    memberCount: 1840,
    activeMentors: 112,
    leadName: 'Vikramaditya Menon',
    leadBatch: '2013 EEE',
    nextMeetup: 'Annual MSGI Homecoming • Dec 20',
    highlights: 'Founding alumni council, campus lab mentoring & entrepreneur incubator.',
  },
  {
    id: 'CH-BLR',
    city: 'Bengaluru',
    country: 'India',
    region: 'India',
    xPct: 70.74,
    yPct: 48.58,
    memberCount: 920,
    activeMentors: 74,
    leadName: 'Divya Narayanan',
    leadBatch: '2014 ECE',
    nextMeetup: 'Indiranagar Tech & Founders Mixer • Dec 07',
    highlights: 'Strongest engineering & semiconductor network outside Chennai.',
  },
  {
    id: 'CH-HYD',
    city: 'Hyderabad',
    country: 'India',
    region: 'India',
    xPct: 70.99,
    yPct: 45.38,
    memberCount: 385,
    activeMentors: 28,
    leadName: 'Raghavendra Rao',
    leadBatch: '2012 IT',
    nextMeetup: 'HITEC City SaaS Roundtable • Dec 14',
    highlights: 'Cloud startups, product referrals & internship cohort placement.',
  },
  {
    id: 'CH-DXB',
    city: 'Dubai',
    country: 'United Arab Emirates',
    region: 'Middle East',
    xPct: 64.36,
    yPct: 39.72,
    memberCount: 310,
    activeMentors: 24,
    leadName: 'Arvind Rajagopal',
    leadBatch: '2009 Civil',
    nextMeetup: 'GCC Infrastructure & Business Evening • Jan 11',
    highlights: 'Infrastructure, energy, fintech & soft-landing hub for new arrivals.',
  },
  {
    id: 'CH-SGP',
    city: 'Singapore',
    country: 'Singapore',
    region: 'Asia-Pacific',
    xPct: 78.23,
    yPct: 57.0,
    memberCount: 275,
    activeMentors: 31,
    leadName: 'Ananya Krishnamurthy',
    leadBatch: '2016 IT',
    nextMeetup: 'Marina Bay APAC Alumni Dinner • Dec 18',
    highlights: 'APAC fintech, supply chain & Women in Tech leadership circle.',
  },
  {
    id: 'CH-LDN',
    city: 'London',
    country: 'United Kingdom',
    region: 'Europe',
    xPct: 48.54,
    yPct: 20.66,
    memberCount: 230,
    activeMentors: 21,
    leadName: 'Suresh Balasubramanian',
    leadBatch: '2008 Mech',
    nextMeetup: 'Canary Wharf Climate & Quant Meetup • Jan 18',
    highlights: 'UK CleanTech, quantitative finance & Chevening/Russell Group scholars.',
  },
  {
    id: 'CH-BER',
    city: 'Berlin',
    country: 'Germany',
    region: 'Europe',
    xPct: 52.4,
    yPct: 19.92,
    memberCount: 145,
    activeMentors: 16,
    leadName: 'Nandini Natarajan',
    leadBatch: '2020 ECE',
    nextMeetup: 'EU Robotics & MS Info Session • Dec 12',
    highlights: 'German automotive, TU graduates & EU Blue Card career clinic.',
  },
  {
    id: 'CH-SFO',
    city: 'San Francisco',
    country: 'United States',
    region: 'North America',
    xPct: 13.6,
    yPct: 30.6,
    memberCount: 420,
    activeMentors: 49,
    leadName: 'Karthik Subramanian',
    leadBatch: '2011 CSE',
    nextMeetup: 'Bay Area AI Founders Demo Night • Jan 09',
    highlights: 'Silicon Valley AI/cloud architects, angel investors & H-1B mentors.',
  },
  {
    id: 'CH-NYC',
    city: 'New York & Toronto',
    country: 'USA / Canada',
    region: 'North America',
    xPct: 26.71,
    yPct: 27.68,
    memberCount: 295,
    activeMentors: 27,
    leadName: 'Pranav Deshmukh',
    leadBatch: '2015 CSE',
    nextMeetup: 'East Coast Security & ML Mixer • Jan 24',
    highlights: 'Wall Street fintech, cybersecurity & North East MS research labs.',
  },
  {
    id: 'CH-SYD',
    city: 'Sydney',
    country: 'Australia',
    region: 'Asia-Pacific',
    xPct: 91.77,
    yPct: 82.5,
    memberCount: 165,
    activeMentors: 14,
    leadName: 'Harishankar Krishnan',
    leadBatch: '2018 Mech',
    nextMeetup: 'Harbour Aerospace & Engineering Social • Feb 02',
    highlights: 'ANZ aerospace, renewable grid & skilled migration support.',
  },
];

export const DEFAULT_COLLABORATIONS: CollaborationItem[] = [
  {
    id: 'COL-01',
    type: 'mentorship',
    title: '1:1 System Design & Distributed Systems Mock Interviews',
    authorName: 'Karthik Subramanian',
    authorBatch: '2011 CSE',
    authorRole: 'Principal Systems Architect',
    organization: 'CloudScale Technologies',
    location: 'San Francisco / Remote',
    summary: 'Hosting 4 weekly slots for final-year students and early-career MSGI alumni targeting senior backend & cloud infrastructure roles.',
    tags: ['System Design', 'Backend', 'Mock Interview'],
    statusLabel: '4 Slots Open',
    postedAt: '2 days ago',
  },
  {
    id: 'COL-02',
    type: 'referral',
    title: 'Software & Data Engineering Referrals (Graduating + Experienced)',
    authorName: 'Raghavendra Rao',
    authorBatch: '2012 IT',
    authorRole: 'Co-Founder & CTO',
    organization: 'Kaveri Cloud Labs',
    location: 'Hyderabad / Hybrid',
    summary: 'Hiring full-stack TypeScript engineers and 2026 summer interns directly into our core product team. Fast-track alumni review guaranteed.',
    tags: ['React / TypeScript', 'PostgreSQL', 'Internship + FTE'],
    statusLabel: 'Actively Referring',
    postedAt: '3 days ago',
  },
  {
    id: 'COL-03',
    type: 'venture',
    title: 'Co-Building an Open EV Battery Health Diagnostics Toolkit',
    authorName: 'Vikramaditya Menon',
    authorBatch: '2013 EEE',
    authorRole: 'EV Powertrain Lead',
    organization: 'Ather / MSGI Innovation Lab',
    location: 'Chennai',
    summary: 'Looking for 2 embedded firmware devs and 1 ML engineer from MSEC/MSGI batches to co-author edge BMS telemetry benchmarks.',
    tags: ['EV Tech', 'Embedded C', 'Co-Build'],
    statusLabel: '3 Collaborators Needed',
    postedAt: '5 days ago',
  },
  {
    id: 'COL-04',
    type: 'referral',
    title: 'RTL Verification & Edge AI Silicon Referrals — ARM Bengaluru',
    authorName: 'Divya Narayanan',
    authorBatch: '2014 ECE',
    authorRole: 'Lead Silicon Verification Engineer',
    organization: 'ARM Holdings',
    location: 'Bengaluru',
    summary: 'Multiple openings for ECE/EEE graduates and 2–5 yr experienced VLSI engineers working on UVM & low-power SoC blocks.',
    tags: ['VLSI', 'SystemVerilog', 'Bengaluru'],
    statusLabel: '5 Openings',
    postedAt: '1 week ago',
  },
  {
    id: 'COL-05',
    type: 'venture',
    title: 'Seed / Pre-Seed Office Hours for MSGI Student & Alumni Founders',
    authorName: 'Shruti Venkatesh',
    authorBatch: '2017 MBA',
    authorRole: 'Investment Principal',
    organization: 'Peak XV Partners',
    location: 'Mumbai / Virtual',
    summary: 'Monthly pitch-deck review, GTM critique, and angel network introductions for MSGIians building SaaS, climate, or AI products.',
    tags: ['Startups', 'Pitch Review', 'Fundraising'],
    statusLabel: 'Monthly Cohort',
    postedAt: '1 week ago',
  },
  {
    id: 'COL-06',
    type: 'mentorship',
    title: 'EU Masters & Robotics Career Transition Clinic',
    authorName: 'Nandini Natarajan',
    authorBatch: '2020 ECE',
    authorRole: 'Robotics Firmware Engineer',
    organization: 'Bosch Mobility Solutions',
    location: 'Berlin / Remote',
    summary: 'End-to-end guidance on German/EU technical universities, DAAD scholarships, ROS2 portfolios, and research internships.',
    tags: ['Higher Studies', 'Germany / EU', 'Robotics'],
    statusLabel: 'Open Mentorship',
    postedAt: '2 weeks ago',
  },
];

export const DEFAULT_EVENTS: CommunityEvent[] = [
  {
    id: 'EVT-01',
    title: 'MSGI Grand Homecoming & Cross-Batch Alumni Summit 2026',
    category: 'Homecoming',
    date: 'Dec 20, 2026',
    time: '09:30 AM IST',
    location: 'MSEC Main Auditorium, Kodambakkam, Chennai',
    chapter: 'Chennai (Home Campus)',
    host: 'MSGI Alumni Council & Management',
    rsvpCount: 342,
    description: 'Annual gathering uniting 20+ graduating batches with keynote panels, startup demo booths, department lab tours, and silver-jubilee honors.',
  },
  {
    id: 'EVT-02',
    title: 'Bengaluru Tech Leaders & Founders Fireside Mixer',
    category: 'Chapter Mixer',
    date: 'Dec 07, 2026',
    time: '06:00 PM IST',
    location: 'Indiranagar Rooftop Lounge, Bengaluru',
    chapter: 'Bengaluru',
    host: 'Divya Narayanan (2014 ECE)',
    rsvpCount: 94,
    description: 'Informal evening for MSGIans in Bengaluru across software, hardware, product, and venture capital to swap ideas and mentor newcomers.',
  },
  {
    id: 'EVT-03',
    title: 'Class of 2016 Ten-Year Reunion Celebration',
    category: 'Reunion',
    date: 'Dec 27, 2026',
    time: '04:00 PM IST',
    location: 'MSEC Heritage Courtyard & Auditorium',
    chapter: 'Chennai (Home Campus)',
    host: '2016 Reunion Committee',
    rsvpCount: 128,
    description: 'Celebrating a decade since graduation! Campus walk, faculty appreciation dinner, batch showcase reel, and scholarship pledge.',
  },
  {
    id: 'EVT-04',
    title: 'Bay Area AI Architects & Startup Demo Evening',
    category: 'Career & Tech',
    date: 'Jan 09, 2027',
    time: '05:30 PM PST',
    location: 'Palo Alto Community Hub, CA',
    chapter: 'San Francisco',
    host: 'Karthik Subramanian (2011 CSE)',
    rsvpCount: 68,
    description: 'Lightning talks from MSGI AI/cloud builders in Silicon Valley followed by networking and referral table matching.',
  },
];

const STORAGE_KEYS = {
  alumni: 'msgi_custom_alumni_profiles',
  connected: 'msgi_connected_alumni_ids',
  collaborations: 'msgi_custom_collaborations',
  joinedCollabIds: 'msgi_joined_collab_ids',
  events: 'msgi_custom_events',
  rsvpEventIds: 'msgi_rsvp_event_ids',
  userPin: 'msgi_user_map_pin',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

export function getAllAlumni(): AlumniProfile[] {
  const custom = readStorage<AlumniProfile[]>(STORAGE_KEYS.alumni, []);
  return [...custom, ...DEFAULT_ALUMNI];
}

export function saveCustomAlumnus(profile: AlumniProfile): AlumniProfile[] {
  const existing = readStorage<AlumniProfile[]>(STORAGE_KEYS.alumni, []);
  const updated = [profile, ...existing.filter((p) => p.id !== profile.id)];
  writeStorage(STORAGE_KEYS.alumni, updated);
  return [...updated, ...DEFAULT_ALUMNI];
}

export function getConnectedIds(): string[] {
  return readStorage<string[]>(STORAGE_KEYS.connected, ['ALM-2011-01', 'ALM-2014-02']);
}

export function toggleConnectedId(id: string): string[] {
  const current = getConnectedIds();
  const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
  writeStorage(STORAGE_KEYS.connected, next);
  return next;
}

export function getAllCollaborations(): CollaborationItem[] {
  const custom = readStorage<CollaborationItem[]>(STORAGE_KEYS.collaborations, []);
  return [...custom, ...DEFAULT_COLLABORATIONS];
}

export function saveCustomCollaboration(item: CollaborationItem): CollaborationItem[] {
  const existing = readStorage<CollaborationItem[]>(STORAGE_KEYS.collaborations, []);
  const updated = [item, ...existing];
  writeStorage(STORAGE_KEYS.collaborations, updated);
  return [...updated, ...DEFAULT_COLLABORATIONS];
}

export function getJoinedCollabIds(): string[] {
  return readStorage<string[]>(STORAGE_KEYS.joinedCollabIds, []);
}

export function toggleJoinedCollabId(id: string): string[] {
  const current = getJoinedCollabIds();
  const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
  writeStorage(STORAGE_KEYS.joinedCollabIds, next);
  return next;
}

export function getAllEvents(): CommunityEvent[] {
  const custom = readStorage<CommunityEvent[]>(STORAGE_KEYS.events, []);
  return [...custom, ...DEFAULT_EVENTS];
}

export function saveCustomEvent(event: CommunityEvent): CommunityEvent[] {
  const existing = readStorage<CommunityEvent[]>(STORAGE_KEYS.events, []);
  const updated = [event, ...existing];
  writeStorage(STORAGE_KEYS.events, updated);
  return [...updated, ...DEFAULT_EVENTS];
}

export function getRsvpEventIds(): string[] {
  return readStorage<string[]>(STORAGE_KEYS.rsvpEventIds, ['EVT-01']);
}

export function toggleRsvpEventId(id: string): string[] {
  const current = getRsvpEventIds();
  const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
  writeStorage(STORAGE_KEYS.rsvpEventIds, next);
  return next;
}
