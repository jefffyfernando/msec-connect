export interface MessageItem {
  id: string;
  fromName: string;
  fromRole: 'teacher' | 'coordinator' | 'parent';
  fromUsername: string;
  toName: string;
  toRole: 'teacher' | 'coordinator' | 'parent';
  toUsername: string;
  subject: string;
  body: string;
  timestamp: string;
  date: string;
  read: boolean;
  isUrgent?: boolean;
}

export const defaultMessages: MessageItem[] = [
  {
    id: 'MSG-001',
    fromName: 'Karthik Subramanian (2011 CSE)',
    fromRole: 'parent',
    fromUsername: 'parent1',
    toName: 'MSGI Chapter Coordinator',
    toRole: 'coordinator',
    toUsername: 'coordinator1',
    subject: 'Bay Area Chapter Mixer — Alumni Speaker Lineup',
    body: 'Hi Chapter Team,\n\nWe have confirmed 3 alumni founders from the 2011, 2015, and 2018 batches for the upcoming San Francisco AI & Cloud demo evening.\n\nPlease help circulate the registration link on the Community Wall so recent graduates relocating to California can join.\n\nWarm regards,\nKarthik Subramanian',
    timestamp: '09:15 AM',
    date: 'Today',
    read: false,
    isUrgent: false,
  },
  {
    id: 'MSG-002',
    fromName: 'Divya Narayanan (2014 ECE)',
    fromRole: 'parent',
    fromUsername: 'alumni1',
    toName: 'Prof. David Vance (Faculty Mentor)',
    toRole: 'teacher',
    toUsername: 'teacher1',
    subject: 'VLSI Workshop & Mentorship Cohort for Final-Year Students',
    body: 'Dear Professor Vance,\n\nOur Bengaluru alumni chapter is ready to host an interactive weekend portfolio & SystemVerilog mock-interview clinic for 30 final-year ECE/EEE students.\n\nLet us finalize dates for next Saturday.\n\nBest,\nDivya Narayanan',
    timestamp: '11:40 AM',
    date: 'Today',
    read: false,
    isUrgent: true,
  },
  {
    id: 'MSG-003',
    fromName: 'Prof. David Vance (Faculty Mentor)',
    fromRole: 'teacher',
    fromUsername: 'teacher1',
    toName: 'Rajesh Sharma (Alumni)',
    toRole: 'parent',
    toUsername: 'parent1',
    subject: 'Thank you for supporting the MSGI Research Incubator',
    body: 'Dear Rajesh,\n\nThank you for volunteering to mentor student capstone teams this semester. Two senior batches have signed up for your architecture feedback session.\n\nRegards,\nProf. David Vance',
    timestamp: 'Yesterday',
    date: 'Yesterday',
    read: true,
  },
];
