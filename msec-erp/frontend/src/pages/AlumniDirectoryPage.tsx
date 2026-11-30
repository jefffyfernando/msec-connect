import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Search,
  Users,
  Briefcase,
  MapPin,
  GraduationCap,
  Check,
  UserPlus,
  MessageSquare,
  Plus,
  X,
  Globe2,
  Handshake,
  Layers,
  ChevronDown,
  ChevronUp,
  ChevronRight,
} from 'lucide-react';
import {
  getAllAlumni,
  getConnectedIds,
  inferProfessionGroup,
  saveCustomAlumnus,
  toggleConnectedId,
  type AlumniProfile,
} from '../data/msgiCommunityData';
import { defaultMessages, type MessageItem } from '../data/inboxData';

type GroupByMode = 'year' | 'batch' | 'profession' | 'region' | 'flat';

export const AlumniDirectoryPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [alumniList, setAlumniList] = useState<AlumniProfile[]>(() => getAllAlumni());
  const [connectedIds, setConnectedIds] = useState<string[]>(() => getConnectedIds());
  const [groupBy, setGroupBy] = useState<GroupByMode>('flat');
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [batchFilter, setBatchFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [onlyMentors, setOnlyMentors] = useState(false);
  const [onlyReferrers, setOnlyReferrers] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const followerKey = encodeURIComponent(user?.username || 'default');

  useEffect(() => {
    document.title = 'Alumni Network Directory — MSGI Alumni Connect';
    api
      .get(`/alumni/directory?follower_key=${followerKey}`)
      .then((res) => {
        if (Array.isArray(res.data?.items) && res.data.items.length > 0) {
          setAlumniList(res.data.items);
        }
        if (Array.isArray(res.data?.connectedIds)) {
          setConnectedIds(res.data.connectedIds);
          try {
            localStorage.setItem('msgi_connected_alumni_v1', JSON.stringify(res.data.connectedIds));
          } catch {
            // ignore
          }
        }
      })
      .catch(() => {
        // Fallback offline profiles loaded
      });
  }, [followerKey]);

  const [selectedAlumnus, setSelectedAlumnus] = useState<AlumniProfile | null>(null);
  const [noteTarget, setNoteTarget] = useState<AlumniProfile | null>(null);
  const [noteMessage, setNoteMessage] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const [newProfile, setNewProfile] = useState({
    name: user?.full_name?.replace(/\s*\(Parent\)\s*/i, '').replace(/\s*\(.*\)$/, '') || '',
    batch: '2021',
    department: 'CSE' as AlumniProfile['department'],
    role: '',
    company: '',
    industry: 'Software & Cloud',
    city: 'Chennai',
    country: 'India',
    region: 'India' as AlumniProfile['region'],
    bio: '',
    skillsText: 'Product Engineering, Cloud, System Design',
    openToMentor: true,
    openToRefer: true,
    openToCollaborate: true,
  });

  const batches = useMemo(() => {
    const unique = Array.from(new Set(alumniList.map((a) => a.batch))).sort((a, b) =>
      b.localeCompare(a)
    );
    return ['All', ...unique];
  }, [alumniList]);

  const departments = ['All', 'CSE', 'ECE', 'EEE', 'Mechanical', 'Civil', 'IT', 'MBA'];
  const locations = useMemo(() => {
    const locs = Array.from(new Set(alumniList.map((a) => `${a.city}, ${a.country}`))).sort();
    return ['All', ...locs];
  }, [alumniList]);
  const regions = ['All', 'India', 'North America', 'Europe', 'Middle East', 'Asia-Pacific'];

  const filteredAlumni = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return alumniList.filter((alumnus) => {
      if (batchFilter !== 'All' && alumnus.batch !== batchFilter) return false;
      if (deptFilter !== 'All' && alumnus.department !== deptFilter) return false;
      if (locationFilter !== 'All' && `${alumnus.city}, ${alumnus.country}` !== locationFilter)
        return false;
      if (onlyMentors && !alumnus.openToMentor) return false;
      if (onlyReferrers && !alumnus.openToRefer) return false;

      if (!q) return true;
      const haystack = [
        alumnus.name,
        alumnus.role,
        alumnus.company,
        alumnus.industry,
        inferProfessionGroup(alumnus),
        alumnus.city,
        alumnus.country,
        alumnus.department,
        alumnus.batch,
        ...alumnus.skills,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [alumniList, batchFilter, deptFilter, locationFilter, onlyMentors, onlyReferrers, searchQuery]);

  // Dynamic grouped cohorts by Graduation Year, Batch+Dept, Profession, or Region
  const groupedCohorts = useMemo(() => {
    if (groupBy === 'flat') return [];

    const buckets = new Map<string, AlumniProfile[]>();
    for (const alumnus of filteredAlumni) {
      let key = '';
      if (groupBy === 'year') key = `Class of ${alumnus.batch}`;
      else if (groupBy === 'batch') key = `${alumnus.batch} • ${alumnus.department}`;
      else if (groupBy === 'profession') key = inferProfessionGroup(alumnus);
      else key = `${alumnus.region} Chapter`;

      const existing = buckets.get(key) || [];
      existing.push(alumnus);
      buckets.set(key, existing);
    }

    const entries = Array.from(buckets.entries()).map(([title, members]) => {
      const mentorCount = members.filter((m) => m.openToMentor).length;
      const referrerCount = members.filter((m) => m.openToRefer).length;
      const cities = Array.from(new Set(members.map((m) => m.city)));
      return {
        title,
        members,
        mentorCount,
        referrerCount,
        citiesSummary: cities.slice(0, 3).join(', ') + (cities.length > 3 ? ` +${cities.length - 3}` : ''),
      };
    });

    if (groupBy === 'year' || groupBy === 'batch') {
      entries.sort((a, b) => b.title.localeCompare(a.title));
    } else {
      entries.sort((a, b) => b.members.length - a.members.length);
    }
    return entries;
  }, [filteredAlumni, groupBy]);

  const handleToggleConnect = async (alumnus: AlumniProfile) => {
    try {
      const res = await api.post(
        `/alumni/directory/${alumnus.id}/connect?follower_key=${followerKey}`
      );
      if (Array.isArray(res.data?.connectedIds)) {
        setConnectedIds(res.data.connectedIds);
        try {
          localStorage.setItem('msgi_connected_alumni_v1', JSON.stringify(res.data.connectedIds));
        } catch {
          // ignore
        }
        if (res.data.connected) {
          toast.success(`Connected with ${alumnus.name} (${alumnus.batch} ${alumnus.department})`);
        } else {
          toast.showToast(`Removed connection with ${alumnus.name}`, 'info');
        }
        return;
      }
    } catch {
      // Offline fallback below
    }
    const updated = toggleConnectedId(alumnus.id);
    setConnectedIds(updated);
    if (updated.includes(alumnus.id)) {
      toast.success(`Connected with ${alumnus.name} (${alumnus.batch} ${alumnus.department})`);
    } else {
      toast.showToast(`Removed connection with ${alumnus.name}`, 'info');
    }
  };

  const handleSendNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTarget || !noteMessage.trim()) return;

    const now = new Date();
    const senderName = (user?.full_name || 'MSGI Member').replace(/\s*\(Parent\)\s*/i, '');
    const senderRole: MessageItem['fromRole'] =
      user?.portal_type === 'parent'
        ? 'parent'
        : user?.roles?.includes('teacher')
        ? 'teacher'
        : 'coordinator';

    const newMsg: MessageItem = {
      id: `MSG-DIR-${Date.now()}`,
      fromName: senderName,
      fromRole: senderRole,
      fromUsername: user?.username || 'member',
      toName: `${noteTarget.name} (${noteTarget.batch} ${noteTarget.department})`,
      toRole: 'parent',
      toUsername: noteTarget.id,
      subject: `Intro from ${senderName} via Alumni Directory`,
      body: noteMessage.trim(),
      timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: 'Today',
      read: false,
    };

    try {
      const existing = JSON.parse(localStorage.getItem('msec_inbox_messages') || 'null');
      const base = Array.isArray(existing) ? existing : defaultMessages;
      localStorage.setItem('msec_inbox_messages', JSON.stringify([newMsg, ...base]));
      window.dispatchEvent(new CustomEvent('msec:new-message'));
    } catch {
      // ignore storage errors
    }

    toast.success(`Message delivered to ${noteTarget.name} and saved to Direct Inbox!`);
    setNoteMessage('');
    setNoteTarget(null);
  };

  const handleAddProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProfile.name.trim() || !newProfile.role.trim() || !newProfile.company.trim()) {
      toast.error('Please enter your name, current role, and company.');
      return;
    }

    const skills = newProfile.skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const profGroup = inferProfessionGroup({
      industry: newProfile.industry,
      role: newProfile.role,
      department: newProfile.department,
    });

    try {
      const res = await api.post('/alumni/profiles', {
        name: newProfile.name.trim(),
        batch: newProfile.batch.trim() || '2022',
        department: newProfile.department,
        course: `B.E. ${newProfile.department}`,
        role: newProfile.role.trim(),
        company: newProfile.company.trim(),
        industry: newProfile.industry.trim() || profGroup,
        profession_group: profGroup,
        city: newProfile.city.trim() || 'Chennai',
        country: newProfile.country.trim() || 'India',
        region: newProfile.region,
        bio:
          newProfile.bio.trim() ||
          `MSGI ${newProfile.batch} ${newProfile.department} alumnus open to connecting across batches.`,
        skills,
        open_to_mentor: newProfile.openToMentor,
        open_to_refer: newProfile.openToRefer,
        open_to_collaborate: newProfile.openToCollaborate,
      });
      setAlumniList((prev) => [res.data, ...prev]);
      setShowAddModal(false);
      toast.success('Your MSGI Alumni Card is live in Batches & Global Map!');
      return;
    } catch {
      // Fallback to local profile storage when API is unavailable
    }

    const parts = newProfile.name.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : newProfile.name.slice(0, 2).toUpperCase();

    const created: AlumniProfile = {
      id: `ALM-CUSTOM-${Date.now()}`,
      name: newProfile.name.trim(),
      batch: newProfile.batch.trim() || '2022',
      department: newProfile.department,
      role: newProfile.role.trim(),
      company: newProfile.company.trim(),
      industry: newProfile.industry.trim() || 'Software & Cloud',
      professionGroup: profGroup,
      city: newProfile.city.trim() || 'Chennai',
      country: newProfile.country.trim() || 'India',
      region: newProfile.region,
      bio:
        newProfile.bio.trim() ||
        `MSGI ${newProfile.batch} ${newProfile.department} alumnus open to connecting across batches.`,
      skills,
      openToMentor: newProfile.openToMentor,
      openToRefer: newProfile.openToRefer,
      openToCollaborate: newProfile.openToCollaborate,
      initials,
      accentGradient: 'from-blue-600 to-indigo-600',
    };

    const next = saveCustomAlumnus(created);
    setAlumniList(next);
    setShowAddModal(false);
    toast.success('Your MSGI Alumni Card is now live in Batches & Cohorts!');
  };

  const toggleGroupCollapse = (title: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const renderAlumniCard = (alumnus: AlumniProfile) => {
    return (
      <button
        key={alumnus.id}
        type="button"
        onClick={() => setSelectedAlumnus(alumnus)}
        className="glass-card w-full p-4 sm:p-5 flex items-center justify-between gap-3.5 text-left group cursor-pointer hover:bg-white/85 active:scale-[0.98] transition-all"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div
            className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${alumnus.accentGradient} text-white font-black text-sm flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform duration-300`}
          >
            {alumnus.initials}
          </div>
          <span className="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">
            {alumnus.name}
          </span>
        </div>

        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all shrink-0" />
      </button>
    );
  };

  return (
    <div className="space-y-5 animate-fadeIn pb-8">
      {/* Minimal Streamlined Liquid Glass Header */}
      <div className="glass-card px-5 py-4 sm:px-6 sm:py-5 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-100/80 border border-sky-200/80 text-sky-700 text-[10.5px] font-bold uppercase tracking-wider">
              <Users className="w-3 h-3" />
              Directory
            </span>
            <span className="text-[11px] font-bold text-indigo-600">
              {filteredAlumni.length} Alumni • {connectedIds.length} Connected
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            MSGI Alumni Network
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link to="/global-map" className="neu-btn px-3.5 py-2 text-xs gap-1.5">
            <Globe2 className="w-3.5 h-3.5 text-sky-600" />
            <span>Map</span>
          </Link>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="neu-btn-primary px-4 py-2 text-xs gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Card</span>
          </button>
        </div>
      </div>

      {/* Unified Sleek Search, View Switcher & Optional Filter Drawer */}
      <div className="glass-card p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search alumni, company, batch, or city..."
              className="neu-input w-full pl-10 pr-4 py-2 text-xs"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none shrink-0">
            {(
              [
                { id: 'flat', label: 'All Cards' },
                { id: 'year', label: 'By Year' },
                { id: 'batch', label: 'Dept' },
                { id: 'profession', label: 'Field' },
                { id: 'region', label: 'Global' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setGroupBy(opt.id)}
                className={`px-3 py-1.5 text-xs whitespace-nowrap shrink-0 ${
                  groupBy === opt.id ? 'neu-btn-primary' : 'neu-btn'
                }`}
              >
                {opt.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setOnlyMentors((v) => !v)}
              className={`px-3 py-1.5 text-xs gap-1 whitespace-nowrap shrink-0 ${
                onlyMentors ? 'neu-btn-primary' : 'neu-btn'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Mentors</span>
            </button>

            <button
              type="button"
              onClick={() => setOnlyReferrers((v) => !v)}
              className={`px-3 py-1.5 text-xs gap-1 whitespace-nowrap shrink-0 ${
                onlyReferrers ? 'ios-gloss-btn-emerald' : 'neu-btn'
              }`}
            >
              <Handshake className="w-3.5 h-3.5" />
              <span>Referrals</span>
            </button>

            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className={`px-3 py-1.5 text-xs gap-1 whitespace-nowrap shrink-0 ${
                showFilters || batchFilter !== 'All' || deptFilter !== 'All' || locationFilter !== 'All'
                  ? 'neu-btn-primary'
                  : 'neu-btn'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-2 border-t border-white/70">
            <select
              value={batchFilter}
              onChange={(e) => setBatchFilter(e.target.value)}
              aria-label="Filter by Year"
              className="neu-input px-3 py-2 text-xs font-semibold"
            >
              {batches.map((b) => (
                <option key={b} value={b}>
                  {b === 'All' ? 'All Years' : `Class of ${b}`}
                </option>
              ))}
            </select>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              aria-label="Filter by Department"
              className="neu-input px-3 py-2 text-xs font-semibold"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Departments' : d}
                </option>
              ))}
            </select>

            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              aria-label="Filter by Location"
              className="neu-input px-3 py-2 text-xs font-semibold"
            >
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc === 'All' ? 'All Locations' : loc}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setBatchFilter('All');
                setDeptFilter('All');
                setLocationFilter('All');
                setOnlyMentors(false);
                setOnlyReferrers(false);
              }}
              className="neu-btn px-3 py-2 text-xs text-rose-600"
            >
              Reset All
            </button>
          </div>
        )}
      </div>

      {/* Grouped or Flat Display */}
      {filteredAlumni.length === 0 ? (
        <div className="glass-card p-10 text-center space-y-2">
          <Users className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No alumni match those filters</h3>
          <p className="text-xs text-slate-500">
            Clear a filter to explore every MSGI batch and profession group.
          </p>
        </div>
      ) : groupBy === 'flat' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {filteredAlumni.map(renderAlumniCard)}
        </div>
      ) : (
        <div className="space-y-4">
          {groupedCohorts.map((group) => {
            const isCollapsed = Boolean(collapsedGroups[group.title]);
            return (
              <section
                key={group.title}
                id={`cohort-${group.title.replace(/[^a-zA-Z0-9]/g, '-')}`}
                className="glass-card p-4 sm:p-5 space-y-4"
              >
                <button
                  type="button"
                  onClick={() => toggleGroupCollapse(group.title)}
                  className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#0071E3] border border-blue-200/70 flex items-center justify-center font-black text-xs shrink-0">
                      {group.members.length}
                    </div>
                    <div>
                      <h2 className="text-base font-black text-slate-900">{group.title}</h2>
                      <p className="text-[11px] text-slate-500">
                        {group.citiesSummary} • {group.mentorCount} Mentors • {group.referrerCount}{' '}
                        Referrers
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                    <span>{isCollapsed ? 'Expand Cohort' : 'Collapse'}</span>
                    {isCollapsed ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronUp className="w-4 h-4" />
                    )}
                  </div>
                </button>

                {!isCollapsed && (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {group.members.map(renderAlumniCard)}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Alumnus Profile Modal */}
      {selectedAlumnus && (
        <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-sm flex items-end sm:items-center justify-center p-2 sm:p-4">
          <div className="glass-card max-w-lg w-full p-5 sm:p-6 space-y-4 max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${selectedAlumnus.accentGradient} text-white font-black text-lg flex items-center justify-center`}
                >
                  {selectedAlumnus.initials}
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900">{selectedAlumnus.name}</h2>
                  <p className="text-xs font-bold text-[#B08A1E]">
                    Batch of {selectedAlumnus.batch} • {selectedAlumnus.department}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAlumnus(null)}
                className="neu-btn w-8 h-8 !rounded-xl"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5 text-xs bg-white/80 p-3.5 rounded-2xl border border-slate-200/70">
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <Briefcase className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>{selectedAlumnus.role} • {selectedAlumnus.company}</span>
              </div>
              <div className="text-slate-600 pl-5">
                Profession Group: {inferProfessionGroup(selectedAlumnus)} ({selectedAlumnus.industry})
              </div>
              <div className="flex items-center gap-1.5 text-slate-600">
                <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span>{selectedAlumnus.city}, {selectedAlumnus.country} ({selectedAlumnus.region})</span>
              </div>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">{selectedAlumnus.bio}</p>

            <div className="flex flex-wrap gap-1.5">
              {selectedAlumnus.openToMentor && (
                <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200/80 text-[11px] font-bold">
                  Open to Mentor
                </span>
              )}
              {selectedAlumnus.openToRefer && (
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-bold">
                  Offering Referrals
                </span>
              )}
              {selectedAlumnus.skills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 rounded-lg bg-white/90 border border-slate-200/70 text-slate-700 text-[11px] font-semibold"
                >
                  {skill}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => handleToggleConnect(selectedAlumnus)}
                className={`flex-1 py-2.5 text-xs gap-1.5 ${
                  connectedIds.includes(selectedAlumnus.id)
                    ? 'ios-gloss-btn-emerald'
                    : 'neu-btn-primary'
                }`}
              >
                {connectedIds.includes(selectedAlumnus.id) ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Connected</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Connect Now</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = selectedAlumnus;
                  setSelectedAlumnus(null);
                  setNoteTarget(target);
                }}
                className="neu-btn flex-1 py-2.5 text-xs gap-1.5"
              >
                <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                <span>Send Intro Note</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Intro Message Modal */}
      {noteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-sm flex items-end sm:items-center justify-center p-2 sm:p-4">
          <form
            onSubmit={handleSendNote}
            className="glass-card max-w-md w-full p-5 sm:p-6 space-y-4 max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900">Message {noteTarget.name}</h3>
              <button
                type="button"
                onClick={() => setNoteTarget(null)}
                className="neu-btn w-8 h-8 !rounded-xl"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              {noteTarget.role} at {noteTarget.company} ({noteTarget.batch} {noteTarget.department})
            </p>
            <textarea
              rows={4}
              required
              value={noteMessage}
              onChange={(e) => setNoteMessage(e.target.value)}
              placeholder="Write a quick note about mentorship, referrals, or connecting in the chapter..."
              className="neu-input w-full p-3 text-xs"
            />
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setNoteTarget(null)}
                className="neu-btn px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="neu-btn-primary px-4 py-2 text-xs">
                Send Note
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Alumni Profile Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-sm flex items-end sm:items-center justify-center p-2 sm:p-4">
          <form
            onSubmit={handleAddProfile}
            className="glass-card max-w-lg w-full p-5 sm:p-6 space-y-3.5 max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900">
                Publish Your MSGI Alumni Card
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="neu-btn w-8 h-8 !rounded-xl"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Full Name *</label>
                <input
                  required
                  value={newProfile.name}
                  onChange={(e) => setNewProfile({ ...newProfile, name: e.target.value })}
                  className="neu-input w-full px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Batch Year</label>
                  <input
                    value={newProfile.batch}
                    onChange={(e) => setNewProfile({ ...newProfile, batch: e.target.value })}
                    className="neu-input w-full px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Department</label>
                  <select
                    value={newProfile.department}
                    onChange={(e) =>
                      setNewProfile({
                        ...newProfile,
                        department: e.target.value as AlumniProfile['department'],
                      })
                    }
                    className="neu-input w-full px-2 py-2 text-xs"
                  >
                    {departments
                      .filter((d) => d !== 'All')
                      .map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Current Role *</label>
                <input
                  required
                  placeholder="e.g. Senior Product Engineer"
                  value={newProfile.role}
                  onChange={(e) => setNewProfile({ ...newProfile, role: e.target.value })}
                  className="neu-input w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Company *</label>
                <input
                  required
                  placeholder="e.g. Zoho / NVIDIA / Self-employed"
                  value={newProfile.company}
                  onChange={(e) => setNewProfile({ ...newProfile, company: e.target.value })}
                  className="neu-input w-full px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">City</label>
                <input
                  value={newProfile.city}
                  onChange={(e) => setNewProfile({ ...newProfile, city: e.target.value })}
                  className="neu-input w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Country</label>
                <input
                  value={newProfile.country}
                  onChange={(e) => setNewProfile({ ...newProfile, country: e.target.value })}
                  className="neu-input w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Region</label>
                <select
                  value={newProfile.region}
                  onChange={(e) =>
                    setNewProfile({
                      ...newProfile,
                      region: e.target.value as AlumniProfile['region'],
                    })
                  }
                  className="neu-input w-full px-2 py-2 text-xs"
                >
                  {regions
                    .filter((r) => r !== 'All')
                    .map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Skills (comma-separated)
              </label>
              <input
                value={newProfile.skillsText}
                onChange={(e) => setNewProfile({ ...newProfile, skillsText: e.target.value })}
                className="neu-input w-full px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Bio</label>
              <textarea
                rows={2}
                placeholder="How can fellow MSGIans collaborate with you?"
                value={newProfile.bio}
                onChange={(e) => setNewProfile({ ...newProfile, bio: e.target.value })}
                className="neu-input w-full px-3 py-2 text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-4 text-xs">
              <label className="flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newProfile.openToMentor}
                  onChange={(e) => setNewProfile({ ...newProfile, openToMentor: e.target.checked })}
                />
                Open to Mentor
              </label>
              <label className="flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newProfile.openToRefer}
                  onChange={(e) => setNewProfile({ ...newProfile, openToRefer: e.target.checked })}
                />
                Open to Refer
              </label>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="neu-btn px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="neu-btn-primary px-5 py-2 text-xs">
                Publish Profile
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default AlumniDirectoryPage;
