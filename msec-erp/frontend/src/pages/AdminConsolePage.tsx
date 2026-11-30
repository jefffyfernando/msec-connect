import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import api from '../api/client';
import {
  BarChart3,
  Users,
  Globe2,
  Handshake,
  Calendar,
  ShieldCheck,
  SlidersHorizontal,
  Save,
  Check,
  Trash2,
  Award,
  Plus,
  UserPlus,
  RefreshCw,
} from 'lucide-react';
import {
  GLOBAL_CHAPTERS,
  getAllCollaborations,
  getAllEvents,
} from '../data/msgiCommunityData';
import {
  getManagedPeople,
  saveManagedPeople,
  getManagedCircles,
  saveManagedCircles,
  getQaList,
  saveQaList,
  getSpotlights,
  saveSpotlights,
  getOpportunities,
  getProjects,
} from '../data/msgiHubData';
import { defaultMessages, type MessageItem } from '../data/inboxData';

export const AdminConsolePage: React.FC = () => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const toast = useToast();
  const pathname = location.pathname;

  const urlTab = searchParams.get('tab');
  const activeTab = pathname.includes('roles-users')
    ? 'roles'
    : pathname.includes('settings')
    ? 'settings'
    : urlTab || 'overview';

  const roleFilter = (searchParams.get('role') as 'alumni' | 'student' | 'faculty' | 'verify') || 'alumni';
  const programSub = searchParams.get('sub') || 'mentor';
  const insightSub = searchParams.get('sub') || 'activity';

  const [people, setPeople] = useState(() => getManagedPeople());
  const [circles, setCircles] = useState(() => getManagedCircles());
  const [qaList, setQaList] = useState(() => getQaList());
  const [spotlights, setSpotlights] = useState(() => getSpotlights());
  const [messages, setMessages] = useState<MessageItem[]>(() => {
    try {
      const saved = localStorage.getItem('msec_inbox_messages');
      if (saved) return JSON.parse(saved);
    } catch {
      /* ignore */
    }
    return defaultMessages;
  });
  const [newCircleName, setNewCircleName] = useState('');

  const [requireVerification, setRequireVerification] = useState(true);
  const [allowStudentRequests, setAllowStudentRequests] = useState(true);
  const [allowGlobalChapterCreation, setAllowGlobalChapterCreation] = useState(true);

  type RealUserItem = {
    id: string;
    username: string;
    full_name: string;
    email: string | null;
    portal_type: string;
    account_type: 'staff' | 'student' | 'alumni';
    roles: string[];
    is_active: boolean;
  };
  const [realUsers, setRealUsers] = useState<RealUserItem[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const [accountType, setAccountType] = useState<'staff' | 'student' | 'alumni'>('staff');
  const [newFullName, setNewFullName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newDepartment, setNewDepartment] = useState('CSE');
  const [newBatchYear, setNewBatchYear] = useState('2024');
  const [newCompany, setNewCompany] = useState('');
  const [newCity, setNewCity] = useState('Chennai');

  const fetchRealUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await api.get('/alumni/admin/users');
      setRealUsers(res.data?.items || []);
    } catch {
      /* ignore if backend offline */
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'roles') {
      fetchRealUsers();
    }
  }, [activeTab]);

  const handleCreateRealUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName.trim() || !newUsername.trim() || !newPassword.trim()) {
      toast.error('Please enter Full Name, Username, and Password.');
      return;
    }
    setCreatingUser(true);
    try {
      const res = await api.post('/alumni/admin/users', {
        account_type: accountType,
        full_name: newFullName.trim(),
        username: newUsername.trim().toLowerCase(),
        password: newPassword,
        email: newEmail.trim() || undefined,
        department: newDepartment.trim() || 'CSE',
        batch_year: newBatchYear.trim() || '2024',
        company: newCompany.trim() || 'MSEC Network',
        city: newCity.trim() || 'Chennai',
      });
      setRealUsers((prev) => [res.data, ...prev]);
      toast.success(
        `Created ${accountType} account "${res.data.username}" — ready to sign in on the portal.`
      );
      setNewFullName('');
      setNewUsername('');
      setNewPassword('');
      setNewEmail('');
      setNewCompany('');
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Failed to create user account.');
    } finally {
      setCreatingUser(false);
    }
  };

  const collabs = useMemo(() => getAllCollaborations(), []);
  const events = useMemo(() => getAllEvents(), []);
  const opps = useMemo(() => getOpportunities(), []);
  const projects = useMemo(() => getProjects(), []);
  const totalMapped = useMemo(
    () => GLOBAL_CHAPTERS.reduce((sum, ch) => sum + ch.memberCount, 0),
    []
  );

  const regionCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const ch of GLOBAL_CHAPTERS) {
      map[ch.region] = (map[ch.region] || 0) + ch.memberCount;
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, []);

  const filteredPeople = useMemo(() => {
    if (roleFilter === 'verify') return people.filter((p) => !p.verified);
    return people.filter((p) => p.role === roleFilter);
  }, [people, roleFilter]);

  const titleByTab: Record<string, string> = {
    overview: 'Admin Overview',
    people:
      roleFilter === 'verify'
        ? 'Verify Profiles'
        : roleFilter === 'student'
        ? 'Manage Students'
        : roleFilter === 'faculty'
        ? 'Manage Faculty'
        : 'Manage Alumni',
    circles: 'Manage Circles',
    review: 'Review Posts & Questions',
    messages: 'Moderate Messages',
    spotlights: 'Manage Spotlights',
    programs: 'Programs',
    insights: 'Insights',
    roles: 'Roles & Permissions',
    settings: 'Site Settings',
  };

  return (
    <div className="space-y-5 animate-fadeIn pb-8">
      <div className="glass-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9D174D]">
            MSGI Governance
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {titleByTab[activeTab] || 'Admin Overview'}
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Link to="/analytics" className={`px-3 py-1.5 text-xs ${activeTab === 'overview' ? 'neu-btn-primary' : 'neu-btn'}`}>
            Overview
          </Link>
          <Link to="/analytics?tab=people&role=verify" className={`px-3 py-1.5 text-xs ${activeTab === 'people' ? 'neu-btn-primary' : 'neu-btn'}`}>
            Verify
          </Link>
          <Link to="/admin/roles-users" className={`px-3 py-1.5 text-xs ${activeTab === 'roles' ? 'neu-btn-primary' : 'neu-btn'}`}>
            Roles
          </Link>
          <Link to="/admin/settings" className={`px-3 py-1.5 text-xs ${activeTab === 'settings' ? 'neu-btn-primary' : 'neu-btn'}`}>
            Settings
          </Link>
          <Link to="/admin/customize" className="neu-btn px-3 py-1.5 text-xs gap-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#BE185D]" />
            <span>Brand</span>
          </Link>
        </div>
      </div>

      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card p-5 space-y-1">
              <div className="flex items-center justify-between text-[#831843]">
                <span className="text-[11px] font-bold uppercase">Mapped Alumni</span>
                <span className="w-7 h-7 rounded-lg bg-pink-100/85 border border-pink-200/80 flex items-center justify-center text-[#BE185D]">
                  <Globe2 className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-[#7A1442]">{totalMapped.toLocaleString()}+</div>
            </div>

            <div className="glass-card p-5 space-y-1">
              <div className="flex items-center justify-between text-[#831843]">
                <span className="text-[11px] font-bold uppercase">Profiles</span>
                <span className="w-7 h-7 rounded-lg bg-amber-100/85 border border-amber-200/80 flex items-center justify-center text-[#D97706]">
                  <Users className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-[#7A1442]">{people.length}</div>
            </div>

            <div className="glass-card p-5 space-y-1">
              <div className="flex items-center justify-between text-[#831843]">
                <span className="text-[11px] font-bold uppercase">Programs</span>
                <span className="w-7 h-7 rounded-lg bg-orange-100/85 border border-orange-200/80 flex items-center justify-center text-[#EA580C]">
                  <Handshake className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-[#7A1442]">{collabs.length + projects.length}</div>
            </div>

            <div className="glass-card p-5 space-y-1">
              <div className="flex items-center justify-between text-[#831843]">
                <span className="text-[11px] font-bold uppercase">Events</span>
                <span className="w-7 h-7 rounded-lg bg-rose-100/85 border border-rose-200/80 flex items-center justify-center text-[#E11D48]">
                  <Calendar className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-[#7A1442]">{events.length}</div>
            </div>
          </div>

          <div className="glass-card p-6 space-y-3">
            <h2 className="text-sm font-black text-[#7A1442]">Global Chapters</h2>
            {regionCounts.map(([region, count], idx) => {
              const pct = Math.round((count / totalMapped) * 100);
              const barGrads = [
                'from-[#831843] via-[#EC4899] to-[#F472B6]',
                'from-[#D97706] via-[#F59E0B] to-[#FDE047]',
                'from-[#EA580C] via-[#FB923C] to-[#FDBA74]',
                'from-[#BE185D] via-[#F43F5E] to-[#FB923C]',
              ];
              return (
                <div key={region} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-[#831843]">
                    <span>{region}</span>
                    <span>{count.toLocaleString()} ({pct}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/75 border border-white/90 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${barGrads[idx % barGrads.length]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PEOPLE & VERIFICATION */}
      {activeTab === 'people' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredPeople.length === 0 ? (
            <div className="glass-card p-6 text-xs font-bold text-slate-600 md:col-span-2 text-center">
              All profiles verified.
            </div>
          ) : (
            filteredPeople.map((person) => (
              <div key={person.id} className="glass-card p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-black text-slate-900">{person.name}</div>
                  <div className="text-xs text-slate-600">{person.batchOrDept} • {person.city}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = saveManagedPeople(
                      people.map((p) => (p.id === person.id ? { ...p, verified: !p.verified } : p))
                    );
                    setPeople(next);
                    toast.success(person.verified ? 'Verification removed.' : `${person.name} verified.`);
                  }}
                  className={`px-3 py-1.5 text-xs gap-1 ${
                    person.verified ? 'ios-gloss-btn-emerald' : 'neu-btn-primary'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{person.verified ? 'Verified' : 'Verify'}</span>
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* MANAGE CIRCLES */}
      {activeTab === 'circles' && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newCircleName.trim()) return;
              const next = saveManagedCircles([
                { id: `C-${Date.now()}`, name: newCircleName.trim(), kind: 'Club', members: 1, active: true },
                ...circles,
              ]);
              setCircles(next);
              setNewCircleName('');
              toast.success('Circle created.');
            }}
            className="glass-card p-3.5 flex gap-2"
          >
            <input
              value={newCircleName}
              onChange={(e) => setNewCircleName(e.target.value)}
              placeholder="New circle name..."
              className="neu-input flex-1 px-3 py-2 text-xs"
            />
            <button type="submit" className="neu-btn-primary px-4 py-2 text-xs gap-1">
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {circles.map((c) => (
              <div key={c.id} className="glass-card p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-black text-slate-900">{c.name}</div>
                  <div className="text-xs text-slate-600">{c.kind} • {c.members} members</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = saveManagedCircles(
                      circles.map((x) => (x.id === c.id ? { ...x, active: !x.active } : x))
                    );
                    setCircles(next);
                    toast.showToast(c.active ? 'Circle paused.' : 'Circle active.', 'info');
                  }}
                  className={`px-3 py-1.5 text-xs ${c.active ? 'ios-gloss-btn-emerald' : 'neu-btn'}`}
                >
                  {c.active ? 'Active' : 'Paused'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REVIEW POSTS & QUESTIONS */}
      {activeTab === 'review' && (
        <div className="space-y-3">
          {qaList.map((q) => (
            <div key={q.id} className="glass-card p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-[#9D174D]">{q.author} • {q.authorRole}</div>
                <div className="text-sm font-bold text-slate-900 truncate">{q.question}</div>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const next = saveQaList(qaList.map((x) => (x.id === q.id ? { ...x, approved: true } : x)));
                    setQaList(next);
                    toast.success('Approved.');
                  }}
                  className="ios-gloss-btn-emerald px-3 py-1.5 text-xs"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = saveQaList(qaList.filter((x) => x.id !== q.id));
                    setQaList(next);
                    toast.showToast('Removed.', 'info');
                  }}
                  className="neu-btn px-2.5 py-1.5 text-xs text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODERATE MESSAGES */}
      {activeTab === 'messages' && (
        <div className="space-y-3">
          {messages.map((m) => (
            <div key={m.id} className="glass-card p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#9D174D]">{m.fromName} → {m.toName}</div>
                <div className="text-sm font-bold text-slate-900 truncate">{m.subject}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = messages.filter((x) => x.id !== m.id);
                  setMessages(next);
                  try {
                    localStorage.setItem('msec_inbox_messages', JSON.stringify(next));
                  } catch {
                    /* ignore */
                  }
                  toast.showToast('Message removed.', 'info');
                }}
                className="neu-btn px-3 py-1.5 text-xs text-rose-600 shrink-0"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      {/* MANAGE SPOTLIGHTS */}
      {activeTab === 'spotlights' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {spotlights.map((s) => (
            <div key={s.id} className="glass-card p-5 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between text-[#9D174D] text-[11px] font-bold">
                  <span>Batch {s.batch}</span>
                  <Award className="w-4 h-4" />
                </div>
                <div className="text-sm font-black text-slate-900 mt-1">{s.name}</div>
                <p className="text-xs text-slate-600 mt-1">{s.headline}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = saveSpotlights(
                    spotlights.map((x) => (x.id === s.id ? { ...x, featured: !x.featured } : x))
                  );
                  setSpotlights(next);
                  toast.success(s.featured ? 'Unfeatured.' : 'Featured in Spotlight!');
                }}
                className={`w-full py-2 text-xs ${s.featured ? 'ios-gloss-btn-emerald' : 'neu-btn-primary'}`}
              >
                {s.featured ? 'Featured ✓' : 'Feature'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* PROGRAMS */}
      {activeTab === 'programs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="glass-card p-5 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-[#9D174D] uppercase">{programSub}</div>
              <div className="text-lg font-black text-slate-900 mt-0.5">
                {programSub === 'events'
                  ? `${events.length} Events`
                  : programSub === 'opportunities'
                  ? `${opps.length} Openings`
                  : programSub === 'projects'
                  ? `${projects.length} Active Builds`
                  : 'Mentor Program Active'}
              </div>
            </div>
            <Link
              to={
                programSub === 'events'
                  ? '/events'
                  : programSub === 'opportunities'
                  ? '/hub/opportunities'
                  : programSub === 'projects'
                  ? '/hub/projects'
                  : '/hub/mentor-match'
              }
              className="neu-btn-primary px-4 py-2 text-xs"
            >
              Open
            </Link>
          </div>
        </div>
      )}

      {/* INSIGHTS */}
      {activeTab === 'insights' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { key: 'activity', label: 'Membership & Activity', val: '89% Active' },
            { key: 'connections', label: 'Connection Requests', val: '342 This Month' },
            { key: 'events', label: 'Event Participation', val: '1,240 RSVPs' },
          ].map((ins) => (
            <div
              key={ins.key}
              className={`glass-card p-5 space-y-1 ${insightSub === ins.key ? 'ring-2 ring-pink-400/70' : ''}`}
            >
              <div className="flex items-center justify-between text-[#9D174D] text-[11px] font-bold uppercase">
                <span>{ins.label}</span>
                <BarChart3 className="w-4 h-4" />
              </div>
              <div className="text-2xl font-black text-slate-900">{ins.val}</div>
            </div>
          ))}
        </div>
      )}

      {/* ROLES & REAL USER ACCOUNTS */}
      {activeTab === 'roles' && (
        <div className="space-y-5">
          {/* Add Real Staff / Student / Alumni Form */}
          <div className="glass-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-[#BE185D]" />
                  <span>Add Real Account (Staff / Student / Alumni)</span>
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Creates a live login account in the database so the user can sign in on the root portal.
                </p>
              </div>
              <div className="inline-flex p-1 rounded-xl bg-white/60 border border-white/90 gap-1">
                {(['staff', 'student', 'alumni'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setAccountType(t)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer transition-all ${
                      accountType === t
                        ? 'bg-[#BE185D] text-white shadow-xs'
                        : 'text-slate-700 hover:bg-white/80'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleCreateRealUser} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={newFullName}
                onChange={(e) => setNewFullName(e.target.value)}
                placeholder="Full Name *"
                className="neu-input px-3.5 py-2.5 text-xs"
              />
              <input
                type="text"
                required
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="Username (for login) *"
                className="neu-input px-3.5 py-2.5 text-xs"
              />
              <input
                type="password"
                required
                minLength={3}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Password (min 3 chars) *"
                className="neu-input px-3.5 py-2.5 text-xs"
              />
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="Email (optional)"
                className="neu-input px-3.5 py-2.5 text-xs"
              />

              {accountType === 'alumni' && (
                <>
                  <input
                    type="text"
                    value={newBatchYear}
                    onChange={(e) => setNewBatchYear(e.target.value)}
                    placeholder="Batch Year (e.g. 2022)"
                    className="neu-input px-3.5 py-2.5 text-xs"
                  />
                  <input
                    type="text"
                    value={newDepartment}
                    onChange={(e) => setNewDepartment(e.target.value)}
                    placeholder="Department (e.g. CSE)"
                    className="neu-input px-3.5 py-2.5 text-xs"
                  />
                  <input
                    type="text"
                    value={newCompany}
                    onChange={(e) => setNewCompany(e.target.value)}
                    placeholder="Company / Organization"
                    className="neu-input px-3.5 py-2.5 text-xs"
                  />
                  <input
                    type="text"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    placeholder="City (for Global Map)"
                    className="neu-input px-3.5 py-2.5 text-xs"
                  />
                </>
              )}

              <div className="sm:col-span-2 lg:col-span-4 flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={creatingUser}
                  className="neu-btn-primary px-5 py-2.5 text-xs font-bold gap-2 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>{creatingUser ? 'Creating Account...' : `Create ${accountType.charAt(0).toUpperCase() + accountType.slice(1)} Account`}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Live Database Accounts List */}
          <div className="glass-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900">
                Registered System Accounts ({realUsers.length})
              </h3>
              <button
                type="button"
                onClick={fetchRealUsers}
                disabled={loadingUsers}
                className="neu-btn px-3 py-1.5 text-[11px] font-bold gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${loadingUsers ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
            <div className="overflow-x-auto max-h-72 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200/70 text-[11px] font-bold text-slate-500 uppercase">
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 pr-3">Username</th>
                    <th className="py-2 pr-3">Portal</th>
                    <th className="py-2 pr-3">Email</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/50">
                  {realUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-white/40">
                      <td className="py-2 pr-3 font-semibold text-slate-900">{u.full_name}</td>
                      <td className="py-2 pr-3 font-mono text-indigo-700">{u.username}</td>
                      <td className="py-2 pr-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {u.account_type}
                        </span>
                      </td>
                      <td className="py-2 pr-3 text-slate-600">{u.email || '—'}</td>
                      <td className="py-2">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {u.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {realUsers.length === 0 && !loadingUsers && (
                    <tr>
                      <td colSpan={5} className="py-4 text-center text-slate-500">
                        No database accounts loaded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Role Permission Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { role: 'Alumni', scope: 'Directory, Map, Mentor Match, Q&A, Opportunities, Volunteer' },
              { role: 'Students', scope: 'Directory, Mentor Finder, Q&A, Jobs, Projects, Challenges' },
              { role: 'Faculty', scope: 'All Directory, Mentor Match, Journeys, Projects, Announcements' },
              { role: 'Admin', scope: 'People, Circles, Moderation, Programs, Insights & Settings' },
            ].map((item) => (
              <div key={item.role} className="glass-card p-5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-slate-900">{item.role}</h3>
                  <ShieldCheck className="w-4 h-4 text-[#BE185D]" />
                </div>
                <p className="text-xs text-slate-600">{item.scope}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SETTINGS */}
      {activeTab === 'settings' && (
        <div className="glass-card p-6 space-y-3.5 max-w-2xl">
          <label className="neu-inset flex items-center justify-between p-3.5 cursor-pointer">
            <span className="text-xs font-bold text-slate-800">Verify Batch Before Directory Badge</span>
            <input
              type="checkbox"
              checked={requireVerification}
              onChange={(e) => setRequireVerification(e.target.checked)}
              className="accent-[#BE185D]"
            />
          </label>
          <label className="neu-inset flex items-center justify-between p-3.5 cursor-pointer">
            <span className="text-xs font-bold text-slate-800">Student Mentorship Requests</span>
            <input
              type="checkbox"
              checked={allowStudentRequests}
              onChange={(e) => setAllowStudentRequests(e.target.checked)}
              className="accent-[#BE185D]"
            />
          </label>
          <label className="neu-inset flex items-center justify-between p-3.5 cursor-pointer">
            <span className="text-xs font-bold text-slate-800">Chapter Mixers &amp; Events</span>
            <input
              type="checkbox"
              checked={allowGlobalChapterCreation}
              onChange={(e) => setAllowGlobalChapterCreation(e.target.checked)}
              className="accent-[#BE185D]"
            />
          </label>
          <button
            type="button"
            onClick={() => toast.success('Settings saved.')}
            className="neu-btn-primary px-5 py-2.5 text-xs gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminConsolePage;
