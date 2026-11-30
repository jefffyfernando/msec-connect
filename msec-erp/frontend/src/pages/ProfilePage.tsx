import React, { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Save,
  MapPin,
  Award,
  ShieldCheck,
  Sparkles,
  Plus,
  X,
  Share2,
  CreditCard,
  Check,
  Globe2,
  MessageSquare,
  Briefcase,
  Users,
  Calendar,
  ExternalLink,
} from 'lucide-react';
import {
  getMentorMatchIds,
  getUserProfile,
  saveUserProfile,
  type UserProfileData,
} from '../data/msgiHubData';
import { getConnectedIds, getRsvpEventIds } from '../data/msgiCommunityData';
import { AnimatedInstitutionalLogo } from '../components/AnimatedInstitutionalLogo';

type ProfileTab = 'info' | 'skills' | 'privacy';

const AVATAR_THEMES: Record<
  NonNullable<UserProfileData['avatarTheme']>,
  { label: string; gradient: string; swatch: string }
> = {
  aurora: {
    label: 'Aurora Sky',
    gradient: 'from-sky-500 via-indigo-500 to-purple-500 shadow-[0_10px_26px_rgba(99,102,241,0.35)]',
    swatch: 'from-sky-400 to-indigo-500',
  },
  mint: {
    label: 'Mint Fresh',
    gradient: 'from-emerald-400 via-teal-500 to-cyan-500 shadow-[0_10px_26px_rgba(16,185,129,0.35)]',
    swatch: 'from-emerald-400 to-cyan-500',
  },
  violet: {
    label: 'Violet Prism',
    gradient: 'from-violet-500 via-purple-500 to-fuchsia-500 shadow-[0_10px_26px_rgba(139,92,246,0.35)]',
    swatch: 'from-violet-400 to-fuchsia-500',
  },
  rose: {
    label: 'Coral Rose',
    gradient: 'from-rose-500 via-pink-500 to-orange-400 shadow-[0_10px_26px_rgba(244,63,94,0.35)]',
    swatch: 'from-rose-400 to-orange-400',
  },
};

const AVAILABILITY_OPTIONS: NonNullable<UserProfileData['availability']>[] = [
  'Open to Chat',
  'Mentoring',
  'Hiring',
  'Focused',
];

const SUGGESTED_SKILLS = ['GenAI', 'TypeScript', 'VLSI', 'Cloud Architecture', 'UI/UX', 'FinTech'];

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();

  const cleanDefaultName = (user?.full_name || user?.username || 'MSGI Member').replace(
    /\s*\(Parent\)\s*/i,
    ''
  );
  const [profile, setProfile] = useState<UserProfileData>(() => getUserProfile(cleanDefaultName));
  const [activeTab, setActiveTab] = useState<ProfileTab>('info');
  const [newSkill, setNewSkill] = useState('');
  const [showIdPass, setShowIdPass] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const connectedCount = useMemo(() => getConnectedIds().length, []);
  const mentorCount = useMemo(() => getMentorMatchIds().length, []);
  const rsvpCount = useMemo(() => getRsvpEventIds().length, []);

  const roleTag =
    user?.portal_type === 'student'
      ? 'Student'
      : user?.roles?.includes('super_admin') || user?.username === 'jeffy'
      ? 'Admin'
      : user?.roles?.includes('teacher')
      ? 'Faculty'
      : 'Alumni';

  const skillsList = useMemo(
    () =>
      profile.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [profile.skills]
  );

  const completionPct = useMemo(() => {
    const checks = [
      Boolean(profile.fullName.trim()),
      Boolean(profile.headline.trim()),
      Boolean(profile.batch.trim()),
      Boolean(profile.department.trim()),
      Boolean(profile.city.trim()),
      Boolean(profile.bio?.trim()),
      skillsList.length > 0,
      Boolean(profile.linkedin?.trim()),
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [profile, skillsList.length]);

  const avatarConfig = AVATAR_THEMES[profile.avatarTheme || 'aurora'];

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    saveUserProfile(profile);
    try {
      localStorage.setItem('msgi_selected_campus', profile.campus);
    } catch {
      // ignore
    }
    toast.success('Profile synced & saved.');
  };

  const addSkillTag = (tag: string) => {
    const clean = tag.trim();
    if (!clean) return;
    if (skillsList.some((s) => s.toLowerCase() === clean.toLowerCase())) {
      setNewSkill('');
      return;
    }
    const next = [...skillsList, clean].join(', ');
    setProfile((prev) => ({ ...prev, skills: next }));
    setNewSkill('');
  };

  const removeSkillTag = (tag: string) => {
    const next = skillsList.filter((s) => s !== tag).join(', ');
    setProfile((prev) => ({ ...prev, skills: next }));
  };

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}/alumni-directory?member=${encodeURIComponent(
      profile.fullName
    )}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // clipboard unavailable fallback
    }
    setCopiedLink(true);
    toast.success('Profile invite link copied!');
    window.setTimeout(() => setCopiedLink(false), 2200);
  };

  const toggleField = (key: 'openToMentor' | 'openToRefer' | 'showOnMap' | 'allowMessages') => {
    setProfile((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      saveUserProfile(updated);
      return updated;
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 animate-fadeIn pb-8">
      {/* Top Aurora Liquid Glass Identity Card */}
      <div className="glass-card p-5 sm:p-6 space-y-5 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div
              className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${avatarConfig.gradient} text-white font-black text-2xl flex items-center justify-center border border-white/80 shrink-0 transition-all duration-300`}
            >
              {profile.fullName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-100/85 border border-sky-200/80 text-sky-700 text-[10.5px] font-bold uppercase tracking-wider">
                  <Award className="w-3 h-3" />
                  {roleTag} • {profile.campus}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100/85 border border-emerald-200/80 text-emerald-700 text-[10.5px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {profile.availability || 'Open to Chat'}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 truncate">
                {profile.fullName}
              </h1>
              <p className="text-xs text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  {profile.city}, {profile.country}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-indigo-600">
                  <Briefcase className="w-3.5 h-3.5 shrink-0" />
                  {profile.headline}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowIdPass(true)}
              className="neu-btn px-3.5 py-2 text-xs gap-1.5"
            >
              <CreditCard className="w-3.5 h-3.5 text-indigo-600" />
              <span>Digital ID</span>
            </button>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="neu-btn-primary px-3.5 py-2 text-xs gap-1.5"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copied' : 'Share'}</span>
            </button>
          </div>
        </div>

        {/* Profile Strength Bar + Compact Impact Metrics + Avatar Palette Picker */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 pt-3 border-t border-white/75 items-center">
          <div className="md:col-span-5 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-slate-600 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                Profile Strength
              </span>
              <span className="text-indigo-700">{completionPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/80 border border-white overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-indigo-500 to-rose-400 transition-all duration-500"
                style={{ width: `${completionPct}%` }}
              />
            </div>
          </div>

          <div className="md:col-span-4 flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-1 rounded-xl bg-white/75 border border-white text-[11px] font-bold text-slate-700 inline-flex items-center gap-1">
              <Users className="w-3 h-3 text-sky-600" />
              {connectedCount} Connected
            </span>
            <span className="px-2.5 py-1 rounded-xl bg-white/75 border border-white text-[11px] font-bold text-slate-700 inline-flex items-center gap-1">
              <Calendar className="w-3 h-3 text-rose-500" />
              {rsvpCount + mentorCount} Active
            </span>
          </div>

          <div className="md:col-span-3 flex items-center md:justify-end gap-1.5">
            <span className="text-[10.5px] font-bold text-slate-500 mr-1">Badge:</span>
            {(Object.keys(AVATAR_THEMES) as Array<keyof typeof AVATAR_THEMES>).map((themeKey) => (
              <button
                key={themeKey}
                type="button"
                title={AVATAR_THEMES[themeKey].label}
                onClick={() => setProfile((prev) => ({ ...prev, avatarTheme: themeKey }))}
                className={`w-5 h-5 rounded-full bg-gradient-to-br ${AVATAR_THEMES[themeKey].swatch} border-2 transition-transform cursor-pointer ${
                  (profile.avatarTheme || 'aurora') === themeKey
                    ? 'border-indigo-700 scale-125 shadow-sm'
                    : 'border-white hover:scale-110'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Clean 3-Tab Switcher */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'info', label: 'Profile Info' },
            { id: 'skills', label: `Skills & Badges (${skillsList.length})` },
            { id: 'privacy', label: 'Network & Privacy' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs ${
              activeTab === tab.id ? 'neu-btn-primary' : 'neu-btn'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PROFILE INFO */}
      {activeTab === 'info' && (
        <form onSubmit={handleSave} className="glass-card p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                Name
              </label>
              <input
                required
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                className="neu-input w-full px-3.5 py-2.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                Campus
              </label>
              <select
                value={profile.campus}
                onChange={(e) =>
                  setProfile({ ...profile, campus: e.target.value as 'MSEC' | 'MCW' })
                }
                className="neu-input w-full px-3.5 py-2.5 text-xs"
              >
                <option value="MSEC">MSEC</option>
                <option value="MCW">MCW</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                Batch / Year
              </label>
              <input
                value={profile.batch}
                onChange={(e) => setProfile({ ...profile, batch: e.target.value })}
                className="neu-input w-full px-3.5 py-2.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                Department
              </label>
              <input
                value={profile.department}
                onChange={(e) => setProfile({ ...profile, department: e.target.value })}
                className="neu-input w-full px-3.5 py-2.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                City
              </label>
              <input
                value={profile.city}
                onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                className="neu-input w-full px-3.5 py-2.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                Country
              </label>
              <input
                value={profile.country}
                onChange={(e) => setProfile({ ...profile, country: e.target.value })}
                className="neu-input w-full px-3.5 py-2.5 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                Role / Headline
              </label>
              <input
                value={profile.headline}
                onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                className="neu-input w-full px-3.5 py-2.5 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                LinkedIn / Portfolio
              </label>
              <div className="relative flex items-center">
                <input
                  value={profile.linkedin || ''}
                  onChange={(e) => setProfile({ ...profile, linkedin: e.target.value })}
                  placeholder="https://linkedin.com/in/yourname"
                  className="neu-input w-full px-3.5 py-2.5 pr-9 text-xs"
                />
                {profile.linkedin && (
                  <a
                    href={profile.linkedin.startsWith('http') ? profile.linkedin : `https://${profile.linkedin}`}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute right-3 text-indigo-600 hover:text-indigo-800"
                    title="Open link"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
              Short Bio
            </label>
            <textarea
              rows={2}
              value={profile.bio || ''}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              placeholder="Tell batchmates what you are working on..."
              className="neu-input w-full px-3.5 py-2.5 text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              Live Status
            </span>
            <div className="flex flex-wrap gap-2">
              {AVAILABILITY_OPTIONS.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setProfile({ ...profile, availability: status })}
                  className={`px-3 py-1.5 text-xs ${
                    profile.availability === status ? 'neu-btn-primary' : 'neu-btn'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button type="submit" className="neu-btn-primary px-6 py-2.5 text-xs gap-2">
              <Save className="w-4 h-4" />
              <span>Save Profile</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: SKILLS & BADGES */}
      {activeTab === 'skills' && (
        <div className="space-y-4">
          <div className="glass-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-black text-slate-900">Your Skills</h2>
              <button
                type="button"
                onClick={() => handleSave()}
                className="neu-btn-primary px-4 py-1.5 text-xs gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Skills</span>
              </button>
            </div>

            <div className="flex gap-2">
              <input
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkillTag(newSkill);
                  }
                }}
                placeholder="Type a skill & press Enter..."
                className="neu-input flex-1 px-3.5 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() => addSkillTag(newSkill)}
                className="neu-btn px-4 py-2 text-xs gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {skillsList.map((skill, idx) => {
                const pillPalette = [
                  'bg-sky-100/85 border-sky-200 text-sky-800',
                  'bg-emerald-100/85 border-emerald-200 text-emerald-800',
                  'bg-violet-100/85 border-violet-200 text-violet-800',
                  'bg-rose-100/85 border-rose-200 text-rose-800',
                ][idx % 4];
                return (
                  <span
                    key={skill}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${pillPalette}`}
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => removeSkillTag(skill)}
                      className="hover:opacity-70 cursor-pointer"
                      aria-label={`Remove ${skill}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                );
              })}
            </div>

            <div className="pt-2 border-t border-white/75 space-y-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Quick Add Suggested
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_SKILLS.filter(
                  (s) => !skillsList.some((x) => x.toLowerCase() === s.toLowerCase())
                ).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => addSkillTag(s)}
                    className="neu-btn px-2.5 py-1 text-[11px] !rounded-full gap-1"
                  >
                    <Plus className="w-3 h-3 text-indigo-600" />
                    <span>{s}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="glass-card p-5 sm:p-6 space-y-3">
            <h2 className="text-sm font-black text-slate-900">Earned Community Badges</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-white/75 to-sky-100/50 border border-white flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-500 text-white flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-black text-slate-900">Verified Member</div>
                  <div className="text-[10.5px] text-slate-500">{profile.campus} • {roleTag}</div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-white/75 to-emerald-100/50 border border-white flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-black text-slate-900">Mentor Circle</div>
                  <div className="text-[10.5px] text-slate-500">
                    {profile.openToMentor ? 'Active Mentor' : 'Enable in Privacy'}
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-white/75 to-rose-100/50 border border-white flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-orange-400 text-white flex items-center justify-center shrink-0">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-black text-slate-900">Class of {profile.batch}</div>
                  <div className="text-[10.5px] text-slate-500">{profile.department} Cohort</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: NETWORK & PRIVACY */}
      {activeTab === 'privacy' && (
        <div className="glass-card p-5 sm:p-6 space-y-3">
          <h2 className="text-sm font-black text-slate-900 mb-2">Network Visibility &amp; Roles</h2>

          {[
            {
              key: 'openToMentor' as const,
              title: 'Open to Mentor',
              desc: 'Appear in Mentor Match & student guidance searches',
              icon: Sparkles,
              color: 'text-indigo-600',
            },
            {
              key: 'openToRefer' as const,
              title: 'Offering Job Referrals',
              desc: 'Highlight your profile when alumni or students look for referrals',
              icon: Briefcase,
              color: 'text-emerald-600',
            },
            {
              key: 'showOnMap' as const,
              title: 'Visible on Global Map',
              desc: 'Include your city hub in MSGI worldwide chapter pins',
              icon: Globe2,
              color: 'text-sky-600',
            },
            {
              key: 'allowMessages' as const,
              title: 'Allow Direct Messages',
              desc: 'Let verified batchmates send intro notes to your inbox',
              icon: MessageSquare,
              color: 'text-rose-500',
            },
          ].map((item) => {
            const Icon = item.icon;
            const enabled = Boolean(profile[item.key]);
            return (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 p-3.5 rounded-2xl bg-white/70 border border-white/90"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-white shadow-2xs border border-white flex items-center justify-center shrink-0">
                    <Icon className={`w-4 h-4 ${item.color}`} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900">{item.title}</div>
                    <div className="text-[11px] text-slate-500 truncate">{item.desc}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleField(item.key)}
                  className={`px-3.5 py-1.5 text-xs shrink-0 ${
                    enabled ? 'ios-gloss-btn-emerald' : 'neu-btn'
                  }`}
                >
                  {enabled ? 'Enabled' : 'Off'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* DIGITAL MSGI MEMBER PASS MODAL */}
      {showIdPass && (
        <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card max-w-sm w-full p-6 space-y-4 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AnimatedInstitutionalLogo size="xs" surface="light" className="!w-8" />
                <span className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  MSGI Digital Pass
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowIdPass(false)}
                className="neu-btn w-8 h-8 !rounded-xl"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`p-5 rounded-2xl bg-gradient-to-br ${avatarConfig.gradient} text-white space-y-3`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] bg-white/20 px-2.5 py-0.5 rounded-full">
                  {roleTag} • {profile.campus}
                </span>
                <ShieldCheck className="w-4 h-4 text-white/90" />
              </div>
              <div>
                <div className="text-lg font-black tracking-tight">{profile.fullName}</div>
                <div className="text-xs text-white/85">{profile.headline}</div>
              </div>
              <div className="pt-2 border-t border-white/25 flex items-center justify-between text-[11px] font-bold">
                <span>Batch {profile.batch} • {profile.department}</span>
                <span>{profile.city}</span>
              </div>
            </div>

            <div className="text-center text-[11px] text-slate-500 font-semibold">
              Verified for Campus Entry, Global Reunions &amp; Alumni Events
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
