import React, { useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Handshake,
  HelpCircle,
  Briefcase,
  Compass,
  Rocket,
  Trophy,
  Mic,
  Check,
  Plus,
  Send,
  Users,
  MapPin,
} from 'lucide-react';
import {
  INITIAL_MENTORS,
  INITIAL_CHALLENGES,
  INITIAL_VOLUNTEER,
  getMentorMatchIds,
  toggleMentorMatchId,
  getQaList,
  saveQaList,
  getOpportunities,
  saveOpportunities,
  getAppliedOppIds,
  toggleAppliedOppId,
  getJourneys,
  saveJourneys,
  getProjects,
  saveProjects,
  getJoinedProjectIds,
  toggleJoinedProjectId,
  getJoinedChallengeIds,
  toggleJoinedChallengeId,
  getVolunteerIds,
  toggleVolunteerId,
  type QaQuestion,
} from '../data/msgiHubData';

export const CommunityHubPage: React.FC = () => {
  const { section = 'mentor-match' } = useParams<{ section: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const toast = useToast();

  const cleanName = (user?.full_name || user?.username || 'Member').replace(/\s*\(Parent\)\s*/i, '');
  const roleLabel =
    user?.portal_type === 'student'
      ? 'Student'
      : user?.roles?.includes('teacher')
      ? 'Faculty'
      : 'Alumni';

  const [matchedMentors, setMatchedMentors] = useState<string[]>(() => getMentorMatchIds());
  const [qaList, setQaList] = useState<QaQuestion[]>(() => getQaList());
  const [opps, setOpps] = useState(() => getOpportunities());
  const [appliedOpps, setAppliedOpps] = useState<string[]>(() => getAppliedOppIds());
  const [journeys, setJourneys] = useState(() => getJourneys());
  const [projects, setProjects] = useState(() => getProjects());
  const [joinedProjects, setJoinedProjects] = useState<string[]>(() => getJoinedProjectIds());
  const [joinedChallenges, setJoinedChallenges] = useState<string[]>(() => getJoinedChallengeIds());
  const [volunteers, setVolunteers] = useState<string[]>(() => getVolunteerIds());

  // Compact inputs
  const [newQuestion, setNewQuestion] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [oppDraft, setOppDraft] = useState({ title: '', org: '', location: 'Chennai', kind: 'job' as 'job' | 'internship' });
  const [journeyDraft, setJourneyDraft] = useState({ step1: 'Campus', step2: '', step3: '', note: '' });
  const [projectDraft, setProjectDraft] = useState({ title: '', seeking: '' });

  const oppKindFilter = (searchParams.get('kind') as 'all' | 'job' | 'internship') || 'all';
  const filteredOpps = useMemo(() => {
    if (oppKindFilter === 'all') return opps;
    return opps.filter((o) => o.kind === oppKindFilter);
  }, [opps, oppKindFilter]);

  const headerMeta: Record<string, { title: string; badge: string; icon: React.ComponentType<{ className?: string }> }> = {
    'mentor-match': {
      title: searchParams.get('mode') === 'find' ? 'Find a Mentor' : 'Mentor Match',
      badge: '1:1 Guidance',
      icon: Handshake,
    },
    qa: {
      title: searchParams.get('mode') === 'ask' ? 'Ask an Alumnus' : 'Answer Questions',
      badge: 'Q&A Circle',
      icon: HelpCircle,
    },
    opportunities: {
      title:
        oppKindFilter === 'internship'
          ? 'Internships'
          : oppKindFilter === 'job'
          ? 'Jobs & Referrals'
          : 'Opportunities',
      badge: 'Career Board',
      icon: Briefcase,
    },
    journeys: {
      title: searchParams.get('mode') === 'share' ? 'Share Career Journeys' : 'Career Journeys',
      badge: 'Paths',
      icon: Compass,
    },
    projects: { title: 'Project Matchmaking', badge: 'Build Together', icon: Rocket },
    teammates: { title: 'Find Teammates', badge: 'Open Teams', icon: Users },
    challenges: { title: 'Community Challenges', badge: 'Compete', icon: Trophy },
    volunteer: { title: 'Volunteer or Speak', badge: 'Give Back', icon: Mic },
  };

  const meta = headerMeta[section] || headerMeta['mentor-match'];
  const HeaderIcon = meta.icon;

  return (
    <div className="space-y-5 animate-fadeIn pb-8">
      {/* Minimal Liquid Glass Title Bar */}
      <div className="glass-card p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#831843] via-[#EC4899] to-[#FB923C] text-white flex items-center justify-center shadow-[0_6px_18px_rgba(244,114,182,0.35)]">
            <HeaderIcon className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9D174D]">
              {meta.badge}
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-[#7A1442] tracking-tight">
              {meta.title}
            </h1>
          </div>
        </div>

        {section === 'opportunities' && (
          <div className="flex gap-1.5">
            {(['all', 'job', 'internship'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setSearchParams(k === 'all' ? {} : { kind: k })}
                className={`px-3 py-1.5 text-xs ${oppKindFilter === k ? 'neu-btn-primary' : 'neu-btn'}`}
              >
                {k === 'all' ? 'All' : k === 'job' ? 'Jobs' : 'Internships'}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 1. MENTOR MATCH / FIND A MENTOR */}
      {section === 'mentor-match' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {INITIAL_MENTORS.map((m, idx) => {
            const matched = matchedMentors.includes(m.id);
            const topicPills = [
              'bg-pink-100/85 border-pink-200/80',
              'bg-amber-100/85 border-amber-200/80',
              'bg-orange-100/85 border-orange-200/80',
            ];
            return (
              <div key={m.id} className="glass-card p-5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-black text-[#7A1442] truncate">{m.name}</div>
                  <div className="text-[11px] font-bold text-[#9D174D]">
                    {m.batch} • {m.campus}
                  </div>
                  <div className="text-xs text-[#9D3B68] mt-1 truncate">
                    {m.role}, {m.company}
                  </div>
                  <span className={`inline-block mt-2 px-2.5 py-0.5 rounded-full border ${topicPills[idx % topicPills.length]} text-[#831843] text-[10px] font-bold`}>
                    {m.topic}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = toggleMentorMatchId(m.id);
                    setMatchedMentors(next);
                    toast.success(next.includes(m.id) ? `Matched with ${m.name}` : 'Match removed');
                  }}
                  className={`px-3.5 py-2 text-xs shrink-0 gap-1 ${
                    matched ? 'ios-gloss-btn-emerald' : 'neu-btn-primary'
                  }`}
                >
                  {matched ? <><Check className="w-3.5 h-3.5" /><span>Matched</span></> : 'Match'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* 2. Q&A (ASK ALUMNUS / ANSWER QUESTIONS) */}
      {section === 'qa' && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newQuestion.trim()) return;
              const q: QaQuestion = {
                id: `Q-${Date.now()}`,
                author: cleanName,
                authorRole: roleLabel,
                question: newQuestion.trim(),
                tag: 'General',
                createdAt: 'Now',
                approved: true,
                answers: [],
              };
              const next = saveQaList([q, ...qaList]);
              setQaList(next);
              setNewQuestion('');
              toast.success('Question posted.');
            }}
            className="glass-card p-3.5 flex gap-2"
          >
            <input
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="Ask a concise question..."
              className="neu-input flex-1 px-3.5 py-2 text-xs"
            />
            <button type="submit" className="neu-btn-primary px-4 py-2 text-xs gap-1.5 shrink-0">
              <Send className="w-3.5 h-3.5" />
              <span>Ask</span>
            </button>
          </form>

          <div className="space-y-3">
            {qaList.map((item) => (
              <div key={item.id} className="glass-card p-5 space-y-3">
                <div className="flex items-center justify-between text-[11px] text-[#9D174D] font-bold">
                  <span>{item.author} • {item.authorRole}</span>
                  <span>{item.createdAt}</span>
                </div>
                <p className="text-sm font-bold text-slate-900">{item.question}</p>

                {item.answers.map((ans) => (
                  <div key={ans.id} className="neu-inset p-3 text-xs space-y-0.5">
                    <div className="font-bold text-[#831843]">{ans.by} • {ans.role}</div>
                    <div className="text-slate-700">{ans.text}</div>
                  </div>
                ))}

                <div className="flex gap-2">
                  <input
                    value={replyDrafts[item.id] || ''}
                    onChange={(e) => setReplyDrafts({ ...replyDrafts, [item.id]: e.target.value })}
                    placeholder="Write an answer..."
                    className="neu-input flex-1 px-3 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const txt = (replyDrafts[item.id] || '').trim();
                      if (!txt) return;
                      const next = saveQaList(
                        qaList.map((q) =>
                          q.id === item.id
                            ? {
                                ...q,
                                answers: [
                                  ...q.answers,
                                  { id: `A-${Date.now()}`, by: cleanName, role: roleLabel, text: txt },
                                ],
                              }
                            : q
                        )
                      );
                      setQaList(next);
                      setReplyDrafts({ ...replyDrafts, [item.id]: '' });
                      toast.success('Answer added.');
                    }}
                    className="neu-btn px-3.5 py-1.5 text-xs"
                  >
                    Reply
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. JOBS, REFERRALS & INTERNSHIPS */}
      {section === 'opportunities' && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!oppDraft.title.trim() || !oppDraft.org.trim()) return;
              const next = saveOpportunities([
                {
                  id: `OP-${Date.now()}`,
                  kind: oppDraft.kind,
                  title: oppDraft.title.trim(),
                  org: oppDraft.org.trim(),
                  location: oppDraft.location.trim() || 'Remote',
                  by: cleanName,
                  tag: oppDraft.kind === 'internship' ? 'Internship' : 'Referral',
                },
                ...opps,
              ]);
              setOpps(next);
              setOppDraft({ title: '', org: '', location: 'Chennai', kind: 'job' });
              toast.success('Opportunity shared.');
            }}
            className="glass-card p-3.5 grid grid-cols-1 sm:grid-cols-4 gap-2"
          >
            <input
              value={oppDraft.title}
              onChange={(e) => setOppDraft({ ...oppDraft, title: e.target.value })}
              placeholder="Role title..."
              className="neu-input px-3 py-2 text-xs sm:col-span-2"
            />
            <input
              value={oppDraft.org}
              onChange={(e) => setOppDraft({ ...oppDraft, org: e.target.value })}
              placeholder="Company..."
              className="neu-input px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <select
                value={oppDraft.kind}
                onChange={(e) => setOppDraft({ ...oppDraft, kind: e.target.value as 'job' | 'internship' })}
                className="neu-input px-2.5 py-2 text-xs flex-1"
              >
                <option value="job">Job</option>
                <option value="internship">Intern</option>
              </select>
              <button type="submit" className="neu-btn-primary px-3.5 py-2 text-xs gap-1">
                <Plus className="w-3.5 h-3.5" />
                <span>Post</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredOpps.map((o, idx) => {
              const applied = appliedOpps.includes(o.id);
              const tagStyles = [
                'bg-pink-100/85 border-pink-200/80',
                'bg-amber-100/85 border-amber-200/80',
                'bg-orange-100/85 border-orange-200/80',
              ];
              return (
                <div key={o.id} className="glass-card p-5 flex items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <span className={`px-2 py-0.5 rounded-full border ${tagStyles[idx % tagStyles.length]} text-[#831843] text-[10px] font-bold uppercase`}>
                      {o.tag}
                    </span>
                    <div className="text-sm font-black text-[#7A1442] truncate">{o.title}</div>
                    <div className="text-xs text-[#831843] font-semibold flex items-center gap-1.5">
                      <span>{o.org}</span>
                      <span>•</span>
                      <MapPin className="w-3 h-3 text-[#EA580C]" />
                      <span>{o.location}</span>
                    </div>
                    <div className="text-[11px] text-[#B35582]">By {o.by}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = toggleAppliedOppId(o.id);
                      setAppliedOpps(next);
                      toast.success(next.includes(o.id) ? 'Interest sent.' : 'Removed.');
                    }}
                    className={`px-3.5 py-2 text-xs shrink-0 ${
                      applied ? 'ios-gloss-btn-emerald' : 'neu-btn-primary'
                    }`}
                  >
                    {applied ? 'Applied ✓' : 'Apply'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. CAREER JOURNEYS */}
      {section === 'journeys' && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!journeyDraft.step2.trim() || !journeyDraft.step3.trim()) return;
              const next = saveJourneys([
                {
                  id: `J-${Date.now()}`,
                  name: cleanName,
                  batch: roleLabel,
                  steps: [journeyDraft.step1.trim() || 'Campus', journeyDraft.step2.trim(), journeyDraft.step3.trim()],
                  note: journeyDraft.note.trim() || 'Shared milestone path.',
                },
                ...journeys,
              ]);
              setJourneys(next);
              setJourneyDraft({ step1: 'Campus', step2: '', step3: '', note: '' });
              toast.success('Journey shared.');
            }}
            className="glass-card p-3.5 grid grid-cols-1 sm:grid-cols-4 gap-2"
          >
            <input
              value={journeyDraft.step2}
              onChange={(e) => setJourneyDraft({ ...journeyDraft, step2: e.target.value })}
              placeholder="Milestone (e.g. Intern)"
              className="neu-input px-3 py-2 text-xs"
            />
            <input
              value={journeyDraft.step3}
              onChange={(e) => setJourneyDraft({ ...journeyDraft, step3: e.target.value })}
              placeholder="Current role..."
              className="neu-input px-3 py-2 text-xs"
            />
            <input
              value={journeyDraft.note}
              onChange={(e) => setJourneyDraft({ ...journeyDraft, note: e.target.value })}
              placeholder="1-line takeaway..."
              className="neu-input px-3 py-2 text-xs"
            />
            <button type="submit" className="neu-btn-primary px-4 py-2 text-xs">
              Share Journey
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {journeys.map((j) => (
              <div key={j.id} className="glass-card p-5 space-y-2.5">
                <div className="text-sm font-black text-slate-900">{j.name}</div>
                <div className="text-[11px] font-bold text-[#9D174D]">{j.batch}</div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                  {j.steps.map((st, idx) => (
                    <React.Fragment key={`${j.id}-${idx}`}>
                      <span className="px-2 py-0.5 rounded-lg bg-white/75 border border-pink-200/70 text-[#831843]">
                        {st}
                      </span>
                      {idx < j.steps.length - 1 && <span className="text-[#BE185D]">→</span>}
                    </React.Fragment>
                  ))}
                </div>
                <p className="text-xs text-slate-600 leading-snug">{j.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. PROJECT MATCHMAKING & FIND TEAMMATES */}
      {(section === 'projects' || section === 'teammates') && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!projectDraft.title.trim()) return;
              const next = saveProjects([
                {
                  id: `PR-${Date.now()}`,
                  title: projectDraft.title.trim(),
                  owner: cleanName,
                  ownerRole: roleLabel,
                  seeking: projectDraft.seeking.trim() || 'Collaborators',
                  stage: 'Open',
                },
                ...projects,
              ]);
              setProjects(next);
              setProjectDraft({ title: '', seeking: '' });
              toast.success('Project listed.');
            }}
            className="glass-card p-3.5 flex flex-col sm:flex-row gap-2"
          >
            <input
              value={projectDraft.title}
              onChange={(e) => setProjectDraft({ ...projectDraft, title: e.target.value })}
              placeholder="Project title..."
              className="neu-input flex-1 px-3 py-2 text-xs"
            />
            <input
              value={projectDraft.seeking}
              onChange={(e) => setProjectDraft({ ...projectDraft, seeking: e.target.value })}
              placeholder="Skills needed..."
              className="neu-input flex-1 px-3 py-2 text-xs"
            />
            <button type="submit" className="neu-btn-primary px-4 py-2 text-xs gap-1">
              <Plus className="w-3.5 h-3.5" />
              <span>Add Project</span>
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {projects.map((p) => {
              const joined = joinedProjects.includes(p.id);
              return (
                <div key={p.id} className="glass-card p-5 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <span className="px-2 py-0.5 rounded-full bg-pink-100/80 text-[#9D174D] text-[10px] font-bold">
                      {p.stage}
                    </span>
                    <div className="text-sm font-black text-slate-900">{p.title}</div>
                    <div className="text-xs text-slate-600">{p.owner} • {p.ownerRole}</div>
                    <div className="text-[11px] font-bold text-[#831843] pt-1">Need: {p.seeking}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = toggleJoinedProjectId(p.id);
                      setJoinedProjects(next);
                      toast.success(next.includes(p.id) ? 'Joined project!' : 'Left project.');
                    }}
                    className={`w-full py-2 text-xs ${
                      joined ? 'ios-gloss-btn-emerald' : 'neu-btn-primary'
                    }`}
                  >
                    {joined ? 'In Team ✓' : section === 'teammates' ? 'Offer Skills' : 'Join Project'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. COMMUNITY CHALLENGES */}
      {section === 'challenges' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {INITIAL_CHALLENGES.map((ch) => {
            const joined = joinedChallenges.includes(ch.id);
            return (
              <div key={ch.id} className="glass-card p-5 flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-[10.5px] font-bold text-[#9D174D] uppercase">
                    Due {ch.deadline} • {ch.sponsor}
                  </div>
                  <div className="text-sm font-black text-slate-900">{ch.title}</div>
                  <div className="text-xs text-slate-700 font-semibold">{ch.reward}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = toggleJoinedChallengeId(ch.id);
                    setJoinedChallenges(next);
                    toast.success(next.includes(ch.id) ? 'Entered challenge!' : 'Withdrawn.');
                  }}
                  className={`px-4 py-2 text-xs shrink-0 ${
                    joined ? 'ios-gloss-btn-emerald' : 'neu-btn-primary'
                  }`}
                >
                  {joined ? 'Joined ✓' : 'Join'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* 7. VOLUNTEER OR SPEAK */}
      {section === 'volunteer' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {INITIAL_VOLUNTEER.map((v) => {
            const signed = volunteers.includes(v.id);
            return (
              <div key={v.id} className="glass-card p-5 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <span className="px-2 py-0.5 rounded-full bg-pink-100/80 text-[#9D174D] text-[10px] font-bold">
                    {v.format}
                  </span>
                  <div className="text-sm font-black text-slate-900">{v.title}</div>
                  <div className="text-xs text-slate-600">{v.date} • {v.spots} spots</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = toggleVolunteerId(v.id);
                    setVolunteers(next);
                    toast.success(next.includes(v.id) ? 'Signed up!' : 'Cancelled.');
                  }}
                  className={`w-full py-2 text-xs ${
                    signed ? 'ios-gloss-btn-emerald' : 'neu-btn-primary'
                  }`}
                >
                  {signed ? 'Registered ✓' : 'Sign Up'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CommunityHubPage;
