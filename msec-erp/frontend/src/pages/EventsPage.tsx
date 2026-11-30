import React, { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Calendar,
  MapPin,
  Clock,
  Users,
  Check,
  Plus,
  X,
} from 'lucide-react';
import {
  getAllEvents,
  getRsvpEventIds,
  saveCustomEvent,
  toggleRsvpEventId,
  type CommunityEvent,
} from '../data/msgiCommunityData';

export const EventsPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [events, setEvents] = useState<CommunityEvent[]>(() => getAllEvents());
  const [rsvpIds, setRsvpIds] = useState<string[]>(() => getRsvpEventIds());
  const [categoryFilter, setCategoryFilter] = useState<'All' | CommunityEvent['category']>('All');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [newEvent, setNewEvent] = useState({
    title: '',
    category: 'Chapter Mixer' as CommunityEvent['category'],
    date: 'Jan 15, 2027',
    time: '06:30 PM',
    location: '',
    chapter: 'Chennai (Home Campus)',
    description: '',
  });

  const filteredEvents = useMemo(() => {
    if (categoryFilter === 'All') return events;
    return events.filter((e) => e.category === categoryFilter);
  }, [events, categoryFilter]);

  const handleToggleRsvp = (evt: CommunityEvent) => {
    const next = toggleRsvpEventId(evt.id);
    setRsvpIds(next);
    if (next.includes(evt.id)) {
      toast.success(`RSVP confirmed for "${evt.title}"!`);
    } else {
      toast.showToast(`Removed RSVP for "${evt.title}".`, 'info');
    }
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.title.trim() || !newEvent.location.trim()) {
      toast.error('Please enter an event title and location.');
      return;
    }

    const created: CommunityEvent = {
      id: `EVT-CUSTOM-${Date.now()}`,
      title: newEvent.title.trim(),
      category: newEvent.category,
      date: newEvent.date.trim() || 'TBD',
      time: newEvent.time.trim() || '06:00 PM',
      location: newEvent.location.trim(),
      chapter: newEvent.chapter.trim() || 'Global MSGI',
      host: user?.full_name?.replace(/\s*\(.*\)$/, '') || 'MSGI Chapter Member',
      rsvpCount: 1,
      description:
        newEvent.description.trim() ||
        'Community-organized gathering connecting MSGI alumni, students, and faculty.',
    };

    setEvents(saveCustomEvent(created));
    setShowCreateModal(false);
    setNewEvent({
      title: '',
      category: 'Chapter Mixer',
      date: 'Jan 15, 2027',
      time: '06:30 PM',
      location: '',
      chapter: 'Chennai (Home Campus)',
      description: '',
    });
    toast.success('Event published to the MSGI Community Calendar!');
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-8">
      {/* Light Glassmorphic Header */}
      <div className="rounded-3xl bg-gradient-to-br from-white/85 via-sky-50/70 to-amber-50/40 backdrop-blur-xl p-6 sm:p-8 text-slate-900 shadow-[0_8px_30px_rgba(148,163,184,0.12)] border border-white/90">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50/90 border border-purple-200/70 text-purple-700 text-[11px] font-bold uppercase tracking-wider">
              <Users className="w-3.5 h-3.5" />
              Bring the Community Closer
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Reunions, Homecoming &amp; Chapter Meetups
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              RSVP for batch jubilees, campus homecoming summits, and city chapter mixers across the world.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="neu-btn-primary px-4 py-2.5 text-xs gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Host a Meetup</span>
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-nowrap sm:flex-wrap items-center gap-2.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
        {(['All', 'Homecoming', 'Reunion', 'Chapter Mixer', 'Career & Tech'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3.5 py-2 text-xs whitespace-nowrap shrink-0 ${
              categoryFilter === cat ? 'neu-btn-primary' : 'neu-btn'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Event Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredEvents.map((evt) => {
          const hasRsvp = rsvpIds.includes(evt.id);
          const count = evt.rsvpCount + (hasRsvp ? 1 : 0);

          return (
            <div
              key={evt.id}
              className="glass-card p-5 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-amber-50 text-[#B08A1E] border border-amber-200 text-[11px] font-bold">
                    {evt.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
                    <Users className="w-3.5 h-3.5 text-blue-600" />
                    <span>{count} Attending</span>
                  </span>
                </div>

                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                    {evt.title}
                  </h2>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">
                    Hosted by {evt.host} • Chapter: {evt.chapter}
                  </p>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{evt.description}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs text-slate-700">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>{evt.date}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>{evt.time}</span>
                  </div>
                  <div className="flex items-center gap-1.5 sm:col-span-2">
                    <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span>{evt.location}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleToggleRsvp(evt)}
                className={`w-full py-2.5 px-4 text-xs gap-1.5 ${
                  hasRsvp ? 'ios-gloss-btn-emerald' : 'neu-btn-primary'
                }`}
              >
                {hasRsvp && <Check className="w-3.5 h-3.5" />}
                <span>{hasRsvp ? 'RSVP Confirmed ✓' : 'RSVP to Attend'}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Create Meetup Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-sm flex items-end sm:items-center justify-center p-2 sm:p-4">
          <form
            onSubmit={handleCreateEvent}
            className="glass-card max-w-lg w-full p-5 sm:p-6 space-y-3.5 max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900">Host an MSGI Meetup</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="neu-btn w-8 h-8 !rounded-xl"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Event Title *</label>
              <input
                required
                placeholder="e.g. 2015 Batch Bengaluru Coffee Meetup"
                value={newEvent.title}
                onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                className="neu-input w-full px-3 py-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Category</label>
                <select
                  value={newEvent.category}
                  onChange={(e) =>
                    setNewEvent({
                      ...newEvent,
                      category: e.target.value as CommunityEvent['category'],
                    })
                  }
                  className="neu-input w-full px-3 py-2 text-xs"
                >
                  <option value="Chapter Mixer">Chapter Mixer</option>
                  <option value="Reunion">Reunion</option>
                  <option value="Career & Tech">Career & Tech</option>
                  <option value="Homecoming">Homecoming</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Chapter</label>
                <input
                  value={newEvent.chapter}
                  onChange={(e) => setNewEvent({ ...newEvent, chapter: e.target.value })}
                  className="neu-input w-full px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Date</label>
                <input
                  value={newEvent.date}
                  onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                  className="neu-input w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Time</label>
                <input
                  value={newEvent.time}
                  onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                  className="neu-input w-full px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Venue / Link *</label>
              <input
                required
                placeholder="Address or Virtual Meetup Link"
                value={newEvent.location}
                onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                className="neu-input w-full px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Agenda</label>
              <textarea
                rows={2}
                value={newEvent.description}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                placeholder="Brief details for fellow MSGIans..."
                className="neu-input w-full px-3 py-2 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="neu-btn px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="neu-btn-primary px-5 py-2 text-xs">
                Publish Event
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default EventsPage;
