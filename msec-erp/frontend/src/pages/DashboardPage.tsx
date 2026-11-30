import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { AnimatedInstitutionalLogo } from '../components/AnimatedInstitutionalLogo';
import {
  Users,
  Globe2,
  Handshake,
  Calendar,
  Megaphone,
  ArrowRight,
  MapPin,
  Briefcase,
  Award,
  Mail,
  MessageCircle,
  AlertTriangle,
  X,
} from 'lucide-react';
import {
  GLOBAL_CHAPTERS,
  getAllAlumni,
  getAllCollaborations,
  getAllEvents,
  getConnectedIds,
  getRsvpEventIds,
  type AlumniProfile,
  type CollaborationItem,
} from '../data/msgiCommunityData';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [alumniList, setAlumniList] = useState<AlumniProfile[]>(() => getAllAlumni());
  const [connectedIds, setConnectedIds] = useState<string[]>(() => getConnectedIds());
  const [collaborations, setCollaborations] = useState<CollaborationItem[]>(() =>
    getAllCollaborations()
  );
  const [restrictedNotice, setRestrictedNotice] = useState<string | null>(() => {
    const state = location.state as { accessRestricted?: boolean; restrictedMessage?: string } | null;
    if (state?.accessRestricted) {
      return (
        state.restrictedMessage ||
        'Access Restricted: You do not have administrative permissions for that area.'
      );
    }
    return null;
  });

  useEffect(() => {
    document.title = 'Dashboard — MSGI Alumni & Community Connect';
    const state = location.state as { accessRestricted?: boolean } | null;
    if (state?.accessRestricted) {
      try {
        window.history.replaceState({}, document.title);
      } catch {
        // ignore history error
      }
    }

    const followerKey = encodeURIComponent(user?.username || 'default');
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
      .catch(() => {});

    api
      .get('/alumni/collaborations')
      .then((res) => {
        if (Array.isArray(res.data?.items) && res.data.items.length > 0) {
          setCollaborations(res.data.items);
        }
      })
      .catch(() => {});
  }, [location.state, user?.username]);

  const events = useMemo(() => getAllEvents(), []);
  const rsvpIds = useMemo(() => getRsvpEventIds(), []);

  const totalMappedMembers = useMemo(
    () => GLOBAL_CHAPTERS.reduce((sum, ch) => sum + ch.memberCount, 0),
    []
  );

  const roleBadge = useMemo(() => {
    if (user?.portal_type === 'parent') return 'Verified Alumni Member';
    if (user?.portal_type === 'student') return 'Current Student Member';
    if (user?.roles?.includes('super_admin')) return 'Community Council Admin';
    return 'Faculty & Chapter Mentor';
  }, [user]);

  const cleanName = (user?.full_name || 'MSGI Member').replace(/\s*\(Parent\)\s*/i, '');

  return (
    <div className="space-y-6 animate-fadeIn pb-8">
      {restrictedNotice && (
        <div className="p-4 rounded-2xl bg-amber-50/90 backdrop-blur-md border border-amber-200/80 text-amber-900 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="font-semibold">{restrictedNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setRestrictedNotice(null)}
            className="p-1 rounded-lg hover:bg-amber-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Liquid Glass Hero Banner */}
      <div className="glass-card rounded-3xl p-5 sm:p-7 text-[#1E1B4B] relative overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-gradient-to-br from-sky-200/45 via-violet-200/35 to-emerald-200/35 blur-2xl" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex rounded-2xl bg-gradient-to-br from-white/85 via-sky-50/55 to-indigo-50/50 backdrop-blur-2xl p-2 border border-white/95 shadow-[0_8px_24px_rgba(99,102,241,0.12),inset_0_1.5px_1px_#FFFFFF] shrink-0">
              <AnimatedInstitutionalLogo size="sm" surface="light" />
            </div>
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500 text-white shadow-sm text-[10.5px] font-bold uppercase tracking-wider">
                <Award className="w-3 h-3 text-sky-100" />
                {roleBadge}
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-[#1E1B4B] tracking-tight">
                Welcome back, {cleanName}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 max-w-xl">
                Explore global chapters, discover batchmates, and jump into live collaborations.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link to="/alumni-directory" className="neu-btn-primary px-4 py-2.5 text-xs gap-2">
              <Users className="w-4 h-4" />
              <span>Directory</span>
            </Link>
            <Link to="/global-map" className="neu-btn px-4 py-2.5 text-xs gap-2">
              <Globe2 className="w-4 h-4 text-sky-600" />
              <span>Global Map</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4 High-Energy Multi-Light Pastel Glass Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Link
          to="/alumni-directory"
          className="glass-card rounded-2xl p-5 hover:border-sky-300/85 transition-all group space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-500 text-white shadow-[0_6px_16px_rgba(14,165,233,0.28)] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-sky-700 bg-sky-100/85 backdrop-blur-sm px-2.5 py-0.5 rounded-full border border-sky-200/85">
              {connectedIds.length} Connected
            </span>
          </div>
          <div>
            <div className="text-2xl font-black text-[#1E1B4B]">{alumniList.length} Featured</div>
            <div className="text-xs font-semibold text-slate-600 mt-0.5">
              Batches &amp; Professions
            </div>
          </div>
          <div className="text-[11px] font-bold text-sky-600 flex items-center gap-1 group-hover:gap-2 transition-all">
            <span>Open Directory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>

        <Link
          to="/global-map"
          className="glass-card rounded-2xl p-5 hover:border-emerald-300/90 transition-all group space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-[0_6px_16px_rgba(16,185,129,0.28)] flex items-center justify-center">
              <Globe2 className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-100/85 backdrop-blur-sm px-2.5 py-0.5 rounded-full border border-emerald-200/90">
              {GLOBAL_CHAPTERS.length} Chapters
            </span>
          </div>
          <div>
            <div className="text-2xl font-black text-[#1E1B4B]">
              {totalMappedMembers.toLocaleString()}+
            </div>
            <div className="text-xs font-semibold text-slate-600 mt-0.5">
              Mapped Worldwide
            </div>
          </div>
          <div className="text-[11px] font-bold text-emerald-600 flex items-center gap-1 group-hover:gap-2 transition-all">
            <span>Explore Map</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>

        <Link
          to="/collaborate"
          className="glass-card rounded-2xl p-5 hover:border-violet-300/90 transition-all group space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 text-white shadow-[0_6px_16px_rgba(139,92,246,0.28)] flex items-center justify-center">
              <Handshake className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-violet-700 bg-violet-100/85 backdrop-blur-sm px-2.5 py-0.5 rounded-full border border-violet-200/90">
              Mentors &amp; Referrals
            </span>
          </div>
          <div>
            <div className="text-2xl font-black text-[#1E1B4B]">{collaborations.length} Active</div>
            <div className="text-xs font-semibold text-slate-600 mt-0.5">
              Collaborate &amp; Grow
            </div>
          </div>
          <div className="text-[11px] font-bold text-violet-600 flex items-center gap-1 group-hover:gap-2 transition-all">
            <span>Collaboration Hub</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>

        <Link
          to="/events"
          className="glass-card rounded-2xl p-5 hover:border-rose-300/85 transition-all group space-y-3"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-orange-400 text-white shadow-[0_6px_16px_rgba(244,63,94,0.28)] flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-rose-700 bg-rose-100/85 backdrop-blur-sm px-2.5 py-0.5 rounded-full border border-rose-200/85">
              {rsvpIds.length} RSVP&apos;d
            </span>
          </div>
          <div>
            <div className="text-2xl font-black text-[#1E1B4B]">{events.length} Upcoming</div>
            <div className="text-xs font-semibold text-slate-600 mt-0.5">
              Reunions &amp; Meetups
            </div>
          </div>
          <div className="text-[11px] font-bold text-rose-600 flex items-center gap-1 group-hover:gap-2 transition-all">
            <span>View Events</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </Link>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 glass-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#1E1B4B]">
                Alumni Spotlights
              </h2>
              <p className="text-xs text-slate-500">
                Leaders, founders &amp; mentors across batches
              </p>
            </div>
            <Link
              to="/alumni-directory"
              className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1"
            >
              <span>See All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {alumniList.slice(0, 4).map((alumnus, idx) => {
              const cardTints = [
                'from-white/74 via-sky-50/55 to-cyan-100/45',
                'from-white/74 via-emerald-50/55 to-teal-100/45',
                'from-white/74 via-violet-50/55 to-indigo-100/45',
                'from-white/74 via-rose-50/55 to-orange-100/45',
              ];
              const avatarGrads = [
                'from-sky-500 to-indigo-500 shadow-[0_4px_12px_rgba(14,165,233,0.3)]',
                'from-emerald-500 to-teal-500 shadow-[0_4px_12px_rgba(16,185,129,0.3)]',
                'from-violet-500 to-purple-500 shadow-[0_4px_12px_rgba(139,92,246,0.3)]',
                'from-rose-500 to-orange-400 shadow-[0_4px_12px_rgba(244,63,94,0.3)]',
              ];
              return (
              <div
                key={alumnus.id}
                className={`p-4 rounded-2xl bg-gradient-to-br ${cardTints[idx % cardTints.length]} backdrop-blur-xl border border-white/90 shadow-[0_8px_22px_rgba(99,102,241,0.06),inset_0_1.5px_1px_rgba(255,255,255,0.98)] hover:-translate-y-0.5 transition-all space-y-2`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${avatarGrads[idx % avatarGrads.length]} text-white font-black text-xs flex items-center justify-center shrink-0`}>
                    {alumnus.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#1E1B4B] truncate">
                      {alumnus.name}
                    </div>
                    <div className="text-[11px] font-bold text-indigo-600">
                      Batch {alumnus.batch} • {alumnus.department}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-slate-700 font-semibold flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span className="truncate">
                    {alumnus.role}, {alumnus.company}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  <span>
                    {alumnus.city}, {alumnus.country}
                  </span>
                </div>
              </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="glass-card rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-[#1E1B4B]">Top Global Hubs</h2>
              <Link to="/global-map" className="text-xs font-bold text-indigo-600 hover:underline">
                Full Map
              </Link>
            </div>
            <div className="space-y-2">
              {GLOBAL_CHAPTERS.slice(0, 5).map((ch, idx) => {
                const badgeTints = [
                  'bg-sky-100/85 border-sky-200/80 text-sky-700',
                  'bg-emerald-100/85 border-emerald-200/80 text-emerald-700',
                  'bg-violet-100/85 border-violet-200/80 text-violet-700',
                  'bg-rose-100/85 border-rose-200/80 text-rose-700',
                ];
                return (
                <div
                  key={ch.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r from-white/74 via-sky-50/35 to-indigo-50/35 backdrop-blur-xl border border-white/90 text-xs shadow-[inset_0_1px_1px_rgba(255,255,255,0.96)] hover:from-white/90 transition-all"
                >
                  <div>
                    <div className="font-bold text-[#1E1B4B]">{ch.city}</div>
                    <div className="text-[11px] text-slate-500">{ch.country}</div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-lg ${badgeTints[idx % badgeTints.length]} border font-bold text-[11px] shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]`}>
                    {ch.memberCount}
                  </span>
                </div>
                );
              })}
            </div>
          </div>

          <div className="glass-card rounded-3xl p-5 space-y-2.5">
            <h2 className="text-sm font-black text-[#1E1B4B]">Quick Access</h2>
            <Link
              to="/batches"
              className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-white/75 via-sky-50/50 to-cyan-50/45 hover:from-white/95 backdrop-blur-xl border border-white/90 shadow-[inset_0_1px_1px_rgba(255,255,255,0.96)] text-xs font-bold text-[#1E1B4B] transition-all"
            >
              <span className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-sky-600" />
                Batch Live Rooms
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-sky-600" />
            </Link>
            <Link
              to="/social-wall"
              className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-white/75 via-emerald-50/50 to-teal-50/45 hover:from-white/95 backdrop-blur-xl border border-white/90 shadow-[inset_0_1px_1px_rgba(255,255,255,0.96)] text-xs font-bold text-[#1E1B4B] transition-all"
            >
              <span className="flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-emerald-600" />
                Community Wall
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-600" />
            </Link>
            <Link
              to="/inbox"
              className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-white/75 via-violet-50/50 to-rose-50/45 hover:from-white/95 backdrop-blur-xl border border-white/90 shadow-[inset_0_1px_1px_rgba(255,255,255,0.96)] text-xs font-bold text-[#1E1B4B] transition-all"
            >
              <span className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-violet-600" />
                Direct Inbox
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-violet-600" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
