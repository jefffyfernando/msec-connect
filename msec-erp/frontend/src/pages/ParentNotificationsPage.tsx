import React, { useState } from 'react';
import {
  Bell,
  Calendar,
  Handshake,
  Globe2,
  Briefcase,
  MessageSquare,
  Clock,
  Info,
  ChevronRight,
  Filter,
  Search,
} from 'lucide-react';

interface Notification {
  id: string;
  type: 'mentorship' | 'reunion' | 'referral' | 'chapter' | 'general';
  title: string;
  message: string;
  time: string;
  date: string;
  read: boolean;
  priority: 'high' | 'medium' | 'low';
}

const defaultAlumniNotifications: Notification[] = [
  {
    id: 'ALN-001',
    type: 'reunion',
    title: 'MSGI Grand Homecoming & Cross-Batch Summit — Dec 20',
    message:
      'Registration is open for the 2026 Grand Homecoming at MSEC Campus, Kodambakkam. Reconnect with faculty mentors, explore startup showcase booths, and meet batchmates from 20+ graduating years.',
    time: '09:30 AM',
    date: 'Today',
    read: false,
    priority: 'high',
  },
  {
    id: 'ALN-002',
    type: 'referral',
    title: 'New Alumni Referrals Open — Kaveri Cloud & ARM Bengaluru',
    message:
      'Verified MSGI alumni from Batch 2012 IT and Batch 2014 ECE have posted open engineering referrals and final-year internship slots in the Collaboration Hub.',
    time: '04:15 PM',
    date: 'Yesterday',
    read: false,
    priority: 'medium',
  },
  {
    id: 'ALN-003',
    type: 'chapter',
    title: 'Global Map Updated: 10 Active City Chapters Worldwide',
    message:
      'Chennai, Bengaluru, Hyderabad, Dubai, Singapore, London, Berlin, San Francisco, New York/Toronto, and Sydney chapters are now live on the Global MSGIan Map.',
    time: '11:00 AM',
    date: '2 days ago',
    read: true,
    priority: 'low',
  },
];

const typeConfig: Record<string, { icon: React.ElementType; color: string; bg: string; border: string }> = {
  mentorship: { icon: Handshake, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
  reunion: { icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
  referral: { icon: Briefcase, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' },
  chapter: { icon: Globe2, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200' },
  general: { icon: Info, color: 'text-slate-600', bg: 'bg-slate-50', border: 'border-slate-200' },
};

export const ParentNotificationsPage: React.FC = () => {
  const [filter, setFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    try {
      const stored = localStorage.getItem('msgi_community_notifications');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return defaultAlumniNotifications;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filteredNotifications = notifications.filter((n) => {
    const matchesFilter = filter === 'all' || (filter === 'unread' ? !n.read : n.type === filter);
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q || n.title.toLowerCase().includes(q) || n.message.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  const syncStorage = (updated: Notification[]) => {
    const remainingUnread = updated.filter((n) => !n.read).length;
    try {
      localStorage.setItem('msgi_community_notifications', JSON.stringify(updated));
      localStorage.setItem('msec_parent_unread_count', String(remainingUnread));
      window.dispatchEvent(new CustomEvent('msec:parent-unread-count', { detail: remainingUnread }));
    } catch {
      // ignore storage errors
    }
  };

  const markAsRead = (id: string) => {
    const updated = notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    setNotifications(updated);
    syncStorage(updated);
  };

  const markAllRead = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(updated);
    syncStorage(updated);
  };

  const filterTabs = [
    { key: 'all', label: 'All Alerts' },
    { key: 'unread', label: `Unread (${unreadCount})` },
    { key: 'reunion', label: 'Reunions' },
    { key: 'referral', label: 'Referrals' },
    { key: 'chapter', label: 'Chapters' },
    { key: 'mentorship', label: 'Mentorship' },
  ];

  return (
    <div className="space-y-6 animate-fadeIn pb-8">
      <div className="bg-white/75 backdrop-blur-xl rounded-3xl p-6 border border-white/90 shadow-[0_8px_30px_rgba(148,163,184,0.12)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200/70 flex items-center justify-center shadow-2xs">
            <Bell className="w-6 h-6 text-[#0071E3]" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
              Community Alerts &amp; Chapter Updates
            </h1>
            <p className="text-xs text-slate-500">
              Stay updated on batch reunions, global chapter mixers, and alumni referrals
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
          {unreadCount > 0 && (
            <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200/80">
              {unreadCount} Unread
            </span>
          )}
          <button
            type="button"
            onClick={markAllRead}
            className="neu-btn-primary px-4 py-2 text-xs"
          >
            Mark All Read
          </button>
        </div>
      </div>

      <div className="glass-card p-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-2 flex-wrap gap-y-2">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            {filterTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-3 py-1.5 !rounded-full text-[11px] ${
                  filter === tab.key ? 'neu-btn-primary' : 'neu-btn'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search community updates..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 rounded-xl text-xs text-slate-700 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {filteredNotifications.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80">
            <Bell className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-600 font-bold">No alerts match your filter</p>
          </div>
        ) : (
          filteredNotifications.map((notification) => {
            const config = typeConfig[notification.type] || typeConfig.general;
            const Icon = config.icon;
            return (
              <div
                key={notification.id}
                onClick={() => markAsRead(notification.id)}
                className={`bg-white rounded-2xl p-5 cursor-pointer transition-all border shadow-xs hover:shadow-md ${
                  !notification.read
                    ? 'border-l-4 border-l-[#D4AF37] border-slate-200'
                    : 'border-slate-200/80'
                }`}
              >
                <div className="flex items-start space-x-4">
                  <div
                    className={`w-10 h-10 rounded-2xl ${config.bg} flex items-center justify-center shrink-0 border ${config.border}`}
                  >
                    <Icon className={`w-5 h-5 ${config.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                          <span>{notification.title}</span>
                          {!notification.read && (
                            <span className="inline-flex w-2 h-2 rounded-full bg-[#D4AF37]" />
                          )}
                        </h3>
                        <div className="flex items-center space-x-2 mt-0.5 text-[11px] text-slate-400">
                          <Clock className="w-3 h-3" />
                          <span>
                            {notification.time} · {notification.date}
                          </span>
                          {notification.priority === 'high' && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-amber-100 text-amber-800 border border-amber-200">
                              Highlight
                            </span>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 shrink-0 mt-1" />
                    </div>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {notification.message}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 flex items-center justify-between text-xs text-slate-500">
        <div className="flex items-center space-x-2">
          <MessageSquare className="w-4 h-4 text-slate-400" />
          <span>
            Showing {filteredNotifications.length} of {notifications.length} community alerts
          </span>
        </div>
        <span className="text-[11px] font-semibold text-[#B08A1E]">
          MSGI Global Alumni &amp; Community Connect
        </span>
      </div>
    </div>
  );
};

export default ParentNotificationsPage;
