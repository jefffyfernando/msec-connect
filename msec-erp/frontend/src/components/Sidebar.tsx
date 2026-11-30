import React, { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import {
  LayoutDashboard,
  Users,
  Globe2,
  Handshake,
  LogOut,
  Megaphone,
  MessageCircle,
  X,
  Mail,
  Calendar,
  BarChart3,
  UserCog,
  Settings,
  HelpCircle,
  Briefcase,
  GraduationCap,
  Rocket,
  Trophy,
  Mic,
  Award,
  Compass,
  UserCheck,
  ShieldCheck,
  User,
  ChevronDown,
} from 'lucide-react';
import { AnimatedInstitutionalLogo } from './AnimatedInstitutionalLogo';
import { defaultMessages } from '../data/inboxData';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

interface NavSection {
  title?: string;
  items: NavItem[];
}

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen = false, onCloseMobile }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [pendingSocialCount, setPendingSocialCount] = useState<number>(0);

  const isStudent = user?.portal_type === 'student';
  const isParent = user?.portal_type === 'parent';
  const isSuperAdmin =
    user?.roles?.includes('super_admin') || user?.username === 'adrin';

  const isCoordinator =
    !isSuperAdmin &&
    (user?.roles?.includes('coordinator') ||
      user?.username === 'coordinator1' ||
      user?.username === 'coord1' ||
      user?.username?.startsWith('coord'));

  const isAdmin =
    !isSuperAdmin &&
    !isCoordinator &&
    (user?.roles?.includes('principal') || user?.roles?.includes('admin'));

  const isOfficeStaff =
    !isSuperAdmin &&
    !isCoordinator &&
    !isAdmin &&
    (user?.username === 'staff' ||
      user?.roles?.includes('office_staff') ||
      user?.roles?.includes('accountant') ||
      (user?.portal_type === 'staff' &&
        !user?.roles?.includes('teacher') &&
        user?.username !== 'adrin' &&
        !user?.roles?.includes('principal') &&
        !user?.roles?.includes('coordinator') &&
        !user?.username?.startsWith('staff3') &&
        !user?.username?.startsWith('teacher') &&
        !user?.username?.startsWith('coord')));

  const isTeacher =
    !isSuperAdmin && !isOfficeStaff && !isAdmin && !isCoordinator && !isStudent && !isParent;

  const isAdminRole = isSuperAdmin || isAdmin || isCoordinator || isOfficeStaff;

  const [inboxUnreadCount, setInboxUnreadCount] = useState<number>(() => {
    try {
      let msgs: { toRole?: string; read?: boolean }[] = [];
      const stored = localStorage.getItem('msec_inbox_messages');
      if (stored) {
        msgs = JSON.parse(stored);
      } else {
        msgs = defaultMessages;
        localStorage.setItem('msec_inbox_messages', JSON.stringify(defaultMessages));
      }
      if (Array.isArray(msgs)) {
        return msgs.filter((m) => m.toRole === 'coordinator' && !m.read).length;
      }
    } catch {
      /* ignore storage error */
    }
    return 1;
  });

  useEffect(() => {
    const updateInboxCount = () => {
      const role = isCoordinator
        ? 'coordinator'
        : isTeacher
        ? 'teacher'
        : isParent
        ? 'parent'
        : null;

      if (!role) {
        setInboxUnreadCount(0);
        return;
      }

      try {
        let msgs: { toRole?: string; read?: boolean }[] = [];
        const stored = localStorage.getItem('msec_inbox_messages');
        if (stored) {
          msgs = JSON.parse(stored);
        } else {
          msgs = defaultMessages;
          localStorage.setItem('msec_inbox_messages', JSON.stringify(defaultMessages));
        }
        if (Array.isArray(msgs)) {
          const count = msgs.filter((m) => m.toRole === role && !m.read).length;
          setInboxUnreadCount(count);
          return;
        }
      } catch {
        /* ignore storage error */
      }
      setInboxUnreadCount(role === 'coordinator' ? 1 : 0);
    };

    updateInboxCount();

    window.addEventListener('msec:new-message', updateInboxCount);
    window.addEventListener('msec:inbox-unread-count', updateInboxCount);
    window.addEventListener('storage', updateInboxCount);

    return () => {
      window.removeEventListener('msec:new-message', updateInboxCount);
      window.removeEventListener('msec:inbox-unread-count', updateInboxCount);
      window.removeEventListener('storage', updateInboxCount);
    };
  }, [isCoordinator, isTeacher, isParent]);

  useEffect(() => {
    if (isAdminRole) {
      api
        .get('/social/pending')
        .then((res) => {
          if (Array.isArray(res.data)) {
            setPendingSocialCount(res.data.length);
          }
        })
        .catch(() => {});
    }
  }, [isAdminRole]);

  const msgBadge = inboxUnreadCount > 0 ? inboxUnreadCount : undefined;

  const alumniSections: NavSection[] = [
    {
      items: [{ to: '/', label: 'Home', icon: LayoutDashboard }],
    },
    {
      title: 'Connect',
      items: [
        { to: '/alumni-directory', label: 'Alumni Directory', icon: Users },
        { to: '/batches?tab=my-batch', label: 'My Batch', icon: GraduationCap },
        { to: '/global-map', label: 'Who’s Nearby?', icon: Globe2 },
        { to: '/inbox', label: 'Messages', icon: Mail, badge: msgBadge },
      ],
    },
    {
      title: 'Give Back',
      items: [
        { to: '/hub/mentor-match', label: 'Mentor Match', icon: Handshake },
        { to: '/hub/qa', label: 'Answer Student Questions', icon: HelpCircle },
        { to: '/hub/opportunities', label: 'Share an Opportunity', icon: Briefcase },
        { to: '/hub/volunteer', label: 'Volunteer or Speak', icon: Mic },
      ],
    },
    {
      title: 'Community',
      items: [
        { to: '/batches?tab=reunions', label: 'Reunion Circles', icon: MessageCircle },
        { to: '/events', label: 'Events', icon: Calendar },
        { to: '/social-wall?tab=wins', label: 'Wins & Milestones', icon: Trophy },
        { to: '/social-wall?tab=spotlight', label: 'Alumni Spotlight', icon: Award },
      ],
    },
    {
      items: [{ to: '/profile', label: 'My Profile', icon: User }],
    },
  ];

  const studentSections: NavSection[] = [
    {
      items: [{ to: '/', label: 'Home', icon: LayoutDashboard }],
    },
    {
      title: 'Find Your People',
      items: [
        { to: '/alumni-directory', label: 'Alumni Directory', icon: Users },
        { to: '/hub/mentor-match?mode=find', label: 'Find a Mentor', icon: Handshake },
        { to: '/global-map', label: 'Who’s Nearby?', icon: Globe2 },
        { to: '/inbox', label: 'Messages', icon: Mail, badge: msgBadge },
      ],
    },
    {
      title: 'Grow Your Career',
      items: [
        { to: '/hub/qa?mode=ask', label: 'Ask an Alumnus', icon: HelpCircle },
        { to: '/hub/journeys', label: 'Career Journeys', icon: Compass },
        { to: '/hub/opportunities?kind=job', label: 'Jobs & Referrals', icon: Briefcase },
        { to: '/hub/opportunities?kind=internship', label: 'Internships', icon: GraduationCap },
      ],
    },
    {
      title: 'Make Something',
      items: [
        { to: '/hub/projects', label: 'Project Matchmaking', icon: Rocket },
        { to: '/hub/teammates', label: 'Find Teammates', icon: Users },
        { to: '/hub/challenges', label: 'Community Challenges', icon: Trophy },
      ],
    },
    {
      title: 'Campus Buzz',
      items: [
        { to: '/events', label: 'Events & Workshops', icon: Calendar },
        { to: '/social-wall?tab=wins', label: 'Wins & Milestones', icon: Award },
        { to: '/batches?tab=clubs', label: 'Clubs & Circles', icon: MessageCircle },
      ],
    },
    {
      items: [{ to: '/profile', label: 'My Profile', icon: User }],
    },
  ];

  const facultySections: NavSection[] = [
    {
      items: [{ to: '/', label: 'Home', icon: LayoutDashboard }],
    },
    {
      title: 'Connect',
      items: [
        { to: '/alumni-directory?tab=all', label: 'Alumni & Student Directory', icon: Users },
        { to: '/global-map', label: 'Who’s Nearby?', icon: Globe2 },
        { to: '/inbox', label: 'Messages', icon: Mail, badge: msgBadge },
      ],
    },
    {
      title: 'Mentor & Guide',
      items: [
        { to: '/hub/mentor-match', label: 'Mentor Match', icon: Handshake },
        { to: '/hub/qa', label: 'Answer Questions', icon: HelpCircle },
        { to: '/hub/journeys?mode=share', label: 'Share Career Journeys', icon: Compass },
      ],
    },
    {
      title: 'Collaborate',
      items: [
        { to: '/hub/projects', label: 'Project Matchmaking', icon: Rocket },
        { to: '/hub/opportunities?mode=post', label: 'Post Opportunities', icon: Briefcase },
        { to: '/hub/challenges', label: 'Community Challenges', icon: Trophy },
      ],
    },
    {
      title: 'Campus Buzz',
      items: [
        { to: '/events', label: 'Events & Workshops', icon: Calendar },
        { to: '/social-wall?tab=announcements', label: 'Announcements', icon: Megaphone },
        { to: '/social-wall?tab=wins', label: 'Wins & Milestones', icon: Award },
      ],
    },
    {
      items: [{ to: '/profile', label: 'My Profile', icon: User }],
    },
  ];

  const adminSections: NavSection[] = [
    {
      items: [{ to: '/analytics', label: 'Overview', icon: BarChart3 }],
    },
    {
      title: 'People',
      items: [
        { to: '/analytics?tab=people&role=alumni', label: 'Manage Alumni', icon: Users },
        { to: '/analytics?tab=people&role=student', label: 'Manage Students', icon: GraduationCap },
        { to: '/analytics?tab=people&role=faculty', label: 'Manage Faculty', icon: ShieldCheck },
        { to: '/analytics?tab=people&role=verify', label: 'Verify Profiles', icon: UserCheck },
      ],
    },
    {
      title: 'Community',
      items: [
        { to: '/analytics?tab=circles', label: 'Manage Circles', icon: MessageCircle },
        {
          to: '/analytics?tab=review',
          label: 'Review Posts & Questions',
          icon: HelpCircle,
          badge: pendingSocialCount > 0 ? pendingSocialCount : undefined,
        },
        { to: '/analytics?tab=messages', label: 'Moderate Messages', icon: Mail },
        { to: '/analytics?tab=spotlights', label: 'Manage Spotlights', icon: Award },
      ],
    },
    {
      title: 'Programs',
      items: [
        { to: '/analytics?tab=programs&sub=mentor', label: 'Mentor Match', icon: Handshake },
        { to: '/analytics?tab=programs&sub=projects', label: 'Projects & Challenges', icon: Rocket },
        { to: '/analytics?tab=programs&sub=events', label: 'Events & Workshops', icon: Calendar },
        { to: '/analytics?tab=programs&sub=opportunities', label: 'Jobs & Opportunities', icon: Briefcase },
      ],
    },
    {
      title: 'Insights',
      items: [
        { to: '/analytics?tab=insights&sub=activity', label: 'Membership & Activity', icon: BarChart3 },
        { to: '/analytics?tab=insights&sub=connections', label: 'Connection Requests', icon: Users },
        { to: '/analytics?tab=insights&sub=events', label: 'Event Participation', icon: Trophy },
      ],
    },
    {
      title: 'Settings',
      items: [
        { to: '/admin/roles-users', label: 'Roles & Permissions', icon: UserCog },
        { to: '/admin/settings', label: 'Site Settings', icon: Settings },
      ],
    },
  ];

  const visibleSections: NavSection[] = isAdminRole
    ? adminSections
    : isStudent
    ? studentSections
    : isTeacher
    ? facultySections
    : alumniSections;

  const currentFull = `${location.pathname}${location.search}`;

  const isNavActive = (to: string) => {
    if (to.includes('?')) {
      return currentFull === to;
    }
    if (to === '/') return location.pathname === '/';
    return location.pathname === to && !location.search;
  };

  const [openSection, setOpenSection] = useState<string>(() => {
    const match = visibleSections.find((s) => s.title && s.items.some((i) => isNavActive(i.to)));
    return match?.title || visibleSections.find((s) => s.title)?.title || '';
  });

  useEffect(() => {
    const match = visibleSections.find((s) => s.title && s.items.some((i) => isNavActive(i.to)));
    if (match?.title) setOpenSection(match.title);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search]);

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 lg:z-30 w-[285px] sm:w-72 lg:w-64 max-w-[85vw] bg-gradient-to-b from-white/74 via-sky-50/38 to-violet-50/48 backdrop-blur-2xl backdrop-saturate-200 text-[#1E1B4B] flex flex-col shrink-0 h-screen h-[100dvh] max-h-[100dvh] border-r border-white/90 shadow-[12px_0_40px_rgba(99,102,241,0.08),inset_0_1.5px_1px_rgba(255,255,255,0.98)] select-none transition-transform duration-300 ease-in-out ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
    >
      {/* Brand Header */}
      <div className="w-full px-4 pt-3.5 pb-2.5 bg-transparent flex items-center justify-between relative shrink-0 z-20">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <AnimatedInstitutionalLogo
            size="xs"
            surface="light"
            className="!w-9"
            alt="Meenakshi Sundararajan Engineering College Logo"
          />
          <div className="min-w-0 leading-tight">
            <div className="text-[12.5px] font-black text-[#1E1B4B] tracking-tight truncate">
              MSGI Connect
            </div>
            <div className="text-[10px] font-bold bg-gradient-to-r from-sky-600 via-indigo-600 to-rose-500 bg-clip-text text-transparent truncate">
              {isAdminRole ? 'Admin Console' : isStudent ? 'Student Network' : isTeacher ? 'Faculty Desk' : 'Alumni Network'}
            </div>
          </div>
        </div>
        <button
          onClick={onCloseMobile}
          aria-label="Close navigation drawer"
          className="neu-btn lg:hidden w-9 h-9 !rounded-xl text-indigo-700 shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
        <div
          className={`pointer-events-none absolute left-0 right-0 -bottom-5 h-5 bg-gradient-to-b from-white/75 to-transparent z-20 transition-opacity duration-200 ${
            isScrolled ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </div>

      {/* Role-Based Clean Accordion Liquid Glass Navigation */}
      <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
        <nav
          onScroll={(e) => setIsScrolled(e.currentTarget.scrollTop > 4)}
          className="flex-1 px-3 space-y-2 overflow-y-auto pt-1 pb-4 scrollbar-none"
        >
          {visibleSections.map((section, idx) => {
            const sectionColors = [
              { icon: 'text-sky-600', bg: 'from-white/95 via-sky-50/80 to-cyan-100/75 shadow-[0_6px_18px_rgba(14,165,233,0.16),inset_0_1.5px_1px_#fff]', pill: 'from-sky-500 to-indigo-500' },
              { icon: 'text-indigo-600', bg: 'from-white/95 via-indigo-50/80 to-violet-100/75 shadow-[0_6px_18px_rgba(99,102,241,0.16),inset_0_1.5px_1px_#fff]', pill: 'from-indigo-500 to-purple-500' },
              { icon: 'text-emerald-600', bg: 'from-white/95 via-emerald-50/80 to-teal-100/75 shadow-[0_6px_18px_rgba(16,185,129,0.16),inset_0_1.5px_1px_#fff]', pill: 'from-emerald-500 to-teal-500' },
              { icon: 'text-rose-500', bg: 'from-white/95 via-rose-50/80 to-orange-100/75 shadow-[0_6px_18px_rgba(244,63,94,0.16),inset_0_1.5px_1px_#fff]', pill: 'from-rose-500 to-orange-400' },
            ];
            const palette = sectionColors[idx % sectionColors.length];
            const hasActiveChild = section.items.some((i) => isNavActive(i.to));
            const isExpanded = !section.title || openSection === section.title || hasActiveChild;

            return (
              <div key={section.title || `sec-${idx}`} className="space-y-1">
                {section.title && (
                  <button
                    type="button"
                    onClick={() => setOpenSection((prev) => (prev === section.title ? '' : section.title!))}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-[10.5px] font-extrabold uppercase tracking-[0.14em] transition-all cursor-pointer ${
                      isExpanded
                        ? 'text-indigo-900 bg-white/55 border border-white/80'
                        : 'text-slate-500 hover:text-indigo-800 hover:bg-white/40 border border-transparent'
                    }`}
                  >
                    <span>{section.title}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-300 ${
                        isExpanded ? 'rotate-180 text-indigo-600' : 'text-slate-400'
                      }`}
                    />
                  </button>
                )}

                {isExpanded && (
                  <div className="space-y-0.5 pl-0.5 transition-all">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const active = isNavActive(item.to);

                      return (
                        <NavLink
                          key={`${section.title || 'root'}-${item.label}`}
                          to={item.to}
                          onClick={onCloseMobile}
                          className={`flex items-center justify-between px-2.5 py-1.5 min-h-[36px] rounded-xl text-[12px] transition-all duration-200 ${
                            active
                              ? `bg-gradient-to-r ${palette.bg} backdrop-blur-xl text-[#1E1B4B] font-bold border border-white/95 scale-[1.01]`
                              : 'text-slate-600 hover:text-[#1E1B4B] hover:bg-white/65 hover:backdrop-blur-xl border border-transparent hover:border-white/85 font-medium hover:translate-x-0.5'
                          }`}
                        >
                          <div className="flex items-center space-x-2 min-w-0">
                            <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? palette.icon : `${palette.icon}/75`}`} />
                            <span className="truncate tracking-tight">{item.label}</span>
                          </div>
                          {item.badge && item.badge > 0 ? (
                            <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-black bg-gradient-to-r ${palette.pill} text-white shadow-sm shrink-0`}>
                              {item.badge}
                            </span>
                          ) : null}
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
        <div className="pointer-events-none absolute left-0 right-0 bottom-0 h-5 bg-gradient-to-t from-white/70 to-transparent z-20" />
      </div>

      {/* Footer User Card */}
      {user && (
        <div className="p-2.5 bg-transparent shrink-0 relative z-20 border-t border-white/75">
          <div className="flex items-center justify-between p-2 rounded-2xl bg-gradient-to-r from-white/80 via-sky-50/50 to-indigo-50/50 backdrop-blur-xl shadow-[0_6px_18px_rgba(99,102,241,0.08),inset_0_1px_0_#FFFFFF] border border-white/90">
            <NavLink to="/profile" onClick={onCloseMobile} className="flex items-center space-x-2 min-w-0 flex-1">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-sky-500 via-indigo-500 to-rose-500 flex items-center justify-center text-white font-bold text-xs border border-white/70 shadow-sm shrink-0">
                {user.username === 'staff' ? 'E' : user.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#1E1B4B] truncate leading-tight">
                  {user.username === 'adrin'
                    ? 'Adrin (Admin)'
                    : user.username === 'staff'
                    ? 'MSGI Coordinator'
                    : (user.full_name || user.username).replace(/\s*\(Parent\)\s*/i, '')}
                </div>
                <div className="text-xs text-slate-500 flex items-center space-x-1 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 shrink-0"></span>
                  <span className="truncate font-semibold capitalize">
                    {isAdminRole ? 'Admin' : isTeacher ? 'Faculty' : isStudent ? 'Student' : 'Alumni'}
                  </span>
                </div>
              </div>
            </NavLink>
            <button
              onClick={logout}
              title="Sign Out"
              className="neu-btn p-1.5 !rounded-lg shrink-0 ml-1"
            >
              <LogOut className="w-3.5 h-3.5 text-indigo-600" />
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
