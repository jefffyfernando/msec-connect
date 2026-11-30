import React, { useEffect, useMemo, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  GraduationCap,
  Briefcase,
  Rocket,
  Building2,
  Plus,
  Check,
  Search,
  MapPin,
  X,
} from 'lucide-react';
import {
  getAllCollaborations,
  getJoinedCollabIds,
  saveCustomCollaboration,
  toggleJoinedCollabId,
} from '../data/msgiCommunityData';

type CollabCategory = 'job' | 'mentorship' | 'project' | 'business';

interface CollabCardItem {
  id: string;
  type: CollabCategory;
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

function normalizeCollabType(t: string): CollabCategory {
  if (t === 'referral' || t === 'job') return 'job';
  if (t === 'venture' || t === 'project') return 'project';
  if (t === 'business') return 'business';
  return 'mentorship';
}

export const CollaboratePage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [items, setItems] = useState<CollabCardItem[]>(() =>
    getAllCollaborations().map((c) => ({ ...c, type: normalizeCollabType(c.type) }))
  );
  const [joinedIds, setJoinedIds] = useState<string[]>(() => getJoinedCollabIds());
  const [activeTab, setActiveTab] = useState<'all' | CollabCategory>('all');
  const [query, setQuery] = useState('');
  const [showPostModal, setShowPostModal] = useState(false);

  const [formState, setFormState] = useState({
    type: 'job' as CollabCategory,
    title: '',
    organization: '',
    location: 'Remote / Hybrid',
    summary: '',
    tagsText: 'Alumni Referral, Collaboration',
  });

  useEffect(() => {
    document.title = 'Professional Collaboration Hub — MSGI Alumni Connect';
    api
      .get('/alumni/collaborations')
      .then((res) => {
        if (Array.isArray(res.data?.items) && res.data.items.length > 0) {
          setItems(
            res.data.items.map((c: CollabCardItem) => ({
              ...c,
              type: normalizeCollabType(c.type),
            }))
          );
        }
      })
      .catch(() => {
        // Offline fallback initialized
      });
  }, []);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (activeTab !== 'all' && item.type !== activeTab) return false;
      if (!q) return true;
      return [item.title, item.authorName, item.organization, item.summary, ...item.tags]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [items, activeTab, query]);

  const handleToggleAction = (item: CollabCardItem) => {
    const next = toggleJoinedCollabId(item.id);
    setJoinedIds(next);
    if (next.includes(item.id)) {
      const verb =
        item.type === 'mentorship'
          ? 'Mentorship request sent to'
          : item.type === 'job'
          ? 'Referral / application interest registered with'
          : item.type === 'business'
          ? 'Business connection request sent to'
          : 'Project collaboration request sent to';
      toast.success(`${verb} ${item.authorName}!`);
    } else {
      toast.showToast('Request withdrawn.', 'info');
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title.trim() || !formState.summary.trim()) {
      toast.error('Please enter a title and brief description.');
      return;
    }

    const authorName =
      (user?.full_name || 'MSGI Alumni Member').replace(/\s*\(Parent\)\s*/i, '');
    const tags = formState.tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      const res = await api.post('/alumni/collaborations', {
        collab_type: formState.type,
        title: formState.title.trim(),
        author_name: authorName,
        author_batch: user?.portal_type === 'student' ? 'Current Student' : 'MSGI Alumni',
        author_role: user?.roles?.[0] || 'Network Member',
        organization: formState.organization.trim() || 'MSGI Network',
        location: formState.location.trim() || 'Remote',
        summary: formState.summary.trim(),
        tags,
      });
      setItems((prev) => [{ ...res.data, type: normalizeCollabType(res.data.type) }, ...prev]);
      toast.success('Published to the Professional Collaboration Hub!');
    } catch {
      const localItem = {
        id: `COL-LOCAL-${Date.now()}`,
        type: (formState.type === 'job' ? 'referral' : formState.type === 'project' ? 'venture' : 'mentorship') as 'referral' | 'venture' | 'mentorship',
        title: formState.title.trim(),
        authorName,
        authorBatch: 'MSGI Alumni',
        authorRole: 'Network Member',
        organization: formState.organization.trim() || 'MSGI Network',
        location: formState.location.trim() || 'Remote',
        summary: formState.summary.trim(),
        tags,
        statusLabel: 'Open',
        postedAt: 'Just now',
      };
      saveCustomCollaboration(localItem);
      setItems((prev) => [{ ...localItem, type: formState.type }, ...prev]);
      toast.success('Published locally to the Collaboration Hub!');
    }

    setShowPostModal(false);
    setFormState({
      type: 'job',
      title: '',
      organization: '',
      location: 'Remote / Hybrid',
      summary: '',
      tagsText: 'Alumni Referral, Collaboration',
    });
  };

  const getTypeBadge = (type: CollabCategory) => {
    if (type === 'mentorship') {
      return {
        label: 'Mentorship (Senior ↔ Junior)',
        icon: GraduationCap,
        cls: 'bg-amber-50 text-amber-800 border-amber-200',
      };
    }
    if (type === 'job') {
      return {
        label: 'Job Opportunity',
        icon: Briefcase,
        cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      };
    }
    if (type === 'business') {
      return {
        label: 'Business Connection',
        icon: Building2,
        cls: 'bg-purple-50 text-purple-700 border-purple-200',
      };
    }
    return {
      label: 'Project Collaboration',
      icon: Rocket,
      cls: 'bg-blue-50 text-blue-700 border-blue-200',
    };
  };

  return (
    <div className="space-y-5 animate-fadeIn pb-8">
      {/* Light Glass Header */}
      <div className="glass-card p-4 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-4">
          <div className="space-y-1 max-w-2xl">
            <h1 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
              Jobs, Mentorship &amp; Projects Hub
            </h1>
            <p className="text-[11px] sm:text-xs text-slate-600 leading-snug">
              Discover alumni job referrals, mentors, research projects &amp; partnerships.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowPostModal(true)}
            className="neu-btn-primary px-3.5 py-2 text-xs gap-1.5 shrink-0 self-start lg:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Post Opportunity</span>
          </button>
        </div>
      </div>

      {/* Category Switcher + Search */}
      <div className="glass-card flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 p-3 sm:p-4">
        <div className="flex flex-nowrap sm:flex-wrap gap-1.5 overflow-x-auto py-1 -my-1 px-0.5 scrollbar-none">
          {[
            { id: 'all', label: 'All' },
            { id: 'job', label: 'Jobs' },
            { id: 'mentorship', label: 'Mentorship' },
            { id: 'project', label: 'Projects' },
            { id: 'business', label: 'Business' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-3 py-1.5 text-[11px] sm:text-xs whitespace-nowrap shrink-0 ${
                activeTab === tab.id ? 'neu-btn-primary' : 'neu-btn'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full xl:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search role, company..."
            className="neu-input w-full pl-9 pr-3 py-1.5 sm:py-2 text-xs"
          />
        </div>
      </div>

      {/* Collaboration Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredItems.map((item) => {
          const badge = getTypeBadge(item.type);
          const BadgeIcon = badge.icon;
          const isJoined = joinedIds.includes(item.id);
          const ctaText =
            item.type === 'mentorship'
              ? isJoined
                ? 'Mentorship Requested ✓'
                : 'Request Senior Mentorship'
              : item.type === 'job'
              ? isJoined
                ? 'Referral Requested ✓'
                : 'Apply / Request Referral'
              : item.type === 'business'
              ? isJoined
                ? 'Business Intro Sent ✓'
                : 'Connect for Business'
              : isJoined
              ? 'Joined Project ✓'
              : 'Collaborate on Project';

          return (
            <div key={item.id} className="glass-card p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${badge.cls}`}
                  >
                    <BadgeIcon className="w-3.5 h-3.5" />
                    <span>{badge.label}</span>
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {item.statusLabel} • {item.postedAt}
                  </span>
                </div>

                <div>
                  <h2 className="text-base font-extrabold text-slate-900 leading-snug">
                    {item.title}
                  </h2>
                  <p className="text-xs font-semibold text-slate-600 mt-1">
                    {item.authorName} ({item.authorBatch}) • {item.organization}
                  </p>
                  <p className="inline-flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                    <MapPin className="w-3 h-3" />
                    <span>{item.location}</span>
                  </p>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{item.summary}</p>

                <div className="flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md bg-white/90 border border-slate-200/70 text-slate-700 text-[10px] font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleToggleAction(item)}
                className={`w-full py-2.5 px-4 text-xs gap-1.5 ${
                  isJoined ? 'ios-gloss-btn-emerald' : 'neu-btn-primary'
                }`}
              >
                {isJoined && <Check className="w-3.5 h-3.5" />}
                <span>{ctaText}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Post Opportunity Modal */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-sm flex items-end sm:items-center justify-center p-2 sm:p-4">
          <form
            onSubmit={handleCreatePost}
            className="glass-card max-w-lg w-full p-5 sm:p-6 space-y-3.5 max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900">
                Share an Opportunity with MSGI
              </h3>
              <button
                type="button"
                onClick={() => setShowPostModal(false)}
                className="neu-btn w-8 h-8 !rounded-xl"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Category</label>
                <select
                  value={formState.type}
                  onChange={(e) =>
                    setFormState({ ...formState, type: e.target.value as CollabCategory })
                  }
                  className="neu-input w-full px-3 py-2 text-xs"
                >
                  <option value="job">Job / Internship Opportunity</option>
                  <option value="mentorship">Senior ↔ Junior Mentorship</option>
                  <option value="project">Project Collaboration</option>
                  <option value="business">Business Connection / B2B</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Company / Venture
                </label>
                <input
                  placeholder="e.g. Microsoft / Robotics Lab"
                  value={formState.organization}
                  onChange={(e) => setFormState({ ...formState, organization: e.target.value })}
                  className="neu-input w-full px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Title *</label>
              <input
                required
                placeholder="e.g. Summer Internship Referrals or SaaS Co-Founder"
                value={formState.title}
                onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                className="neu-input w-full px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Location</label>
              <input
                value={formState.location}
                onChange={(e) => setFormState({ ...formState, location: e.target.value })}
                className="neu-input w-full px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Details *</label>
              <textarea
                rows={3}
                required
                placeholder="Describe who this helps and how alumni or students can collaborate..."
                value={formState.summary}
                onChange={(e) => setFormState({ ...formState, summary: e.target.value })}
                className="neu-input w-full px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Tags (comma-separated)
              </label>
              <input
                value={formState.tagsText}
                onChange={(e) => setFormState({ ...formState, tagsText: e.target.value })}
                className="neu-input w-full px-3 py-2 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowPostModal(false)}
                className="neu-btn px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="neu-btn-primary px-5 py-2 text-xs">
                Publish
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default CollaboratePage;
