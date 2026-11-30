import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { resolveApiBaseUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../api/client';
import {
  MessageCircle,
  Send,
  Users,
  Wifi,
  WifiOff,
  Hash,
} from 'lucide-react';

interface ChatRoom {
  id: string;
  name: string;
  tag: string;
  description: string;
  messageCount?: number;
}

interface ChatMessage {
  id: string;
  roomId: string;
  senderName: string;
  senderBatch: string;
  senderRole: string;
  content: string;
  timestamp: string;
}

const FALLBACK_ROOMS: ChatRoom[] = [
  {
    id: 'global-lounge',
    name: 'Global MSGI Lounge',
    tag: 'All Batches',
    description: 'Cross-batch announcements, milestones & welcome lounge',
  },
  {
    id: 'batch-2016',
    name: 'Class of 2016 Decennial',
    tag: '2016 Cohort',
    description: 'Planning 10-year reunion showcase & cross-city mixers',
  },
  {
    id: 'batch-2020',
    name: 'Class of 2020 Circle',
    tag: '2020 Cohort',
    description: 'Early-career transitions, global masters & startup catchups',
  },
  {
    id: 'software-ai',
    name: 'Software, Cloud & AI Guild',
    tag: 'Profession Guild',
    description: 'System design, AI research, open-source projects & referrals',
  },
  {
    id: 'chennai-chapter',
    name: 'Chennai Home Chapter',
    tag: 'City Chapter',
    description: 'Campus labs, student mentorship & Kodambakkam meetups',
  },
  {
    id: 'bay-area-chapter',
    name: 'Bay Area & North America',
    tag: 'Global Chapter',
    description: 'San Francisco, New York, Toronto demo nights & networking',
  },
];

export const BatchCommunitiesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const toast = useToast();

  const [rooms, setRooms] = useState<ChatRoom[]>(FALLBACK_ROOMS);
  const [activeRoom, setActiveRoom] = useState<ChatRoom>(FALLBACK_ROOMS[0]);

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'reunions') {
      const target = rooms.find((r) => r.id.includes('2016')) || rooms[1] || rooms[0];
      if (target) setActiveRoom(target);
    } else if (tab === 'clubs') {
      const target = rooms.find((r) => r.id.includes('software')) || rooms[3] || rooms[0];
      if (target) setActiveRoom(target);
    } else if (tab === 'my-batch') {
      const target = rooms.find((r) => r.id.includes('2020')) || rooms[2] || rooms[0];
      if (target) setActiveRoom(target);
    }
  }, [searchParams, rooms]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [wsConnected, setWsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  const senderName = useMemo(
    () => (user?.full_name || user?.username || 'MSGI Member').replace(/\s*\(Parent\)\s*/i, ''),
    [user]
  );

  const senderRole = useMemo(() => {
    if (user?.portal_type === 'student') return 'Student Member';
    if (user?.roles?.includes('teacher')) return 'Faculty Mentor';
    if (user?.roles?.includes('super_admin')) return 'Community Admin';
    return 'Verified Alumni';
  }, [user]);

  useEffect(() => {
    document.title = 'Batch Communities & Live Chat — MSGI Alumni Connect';
    api
      .get('/alumni/batches')
      .then((res) => {
        if (Array.isArray(res.data?.rooms) && res.data.rooms.length > 0) {
          setRooms(res.data.rooms);
        }
      })
      .catch(() => {
        // Fallback rooms already hydrated
      });
  }, []);

  // Load room history and open live WebSocket connection
  useEffect(() => {
    let cancelled = false;

    api
      .get(`/alumni/chat/${activeRoom.id}`)
      .then((res) => {
        if (!cancelled && Array.isArray(res.data?.messages) && res.data.messages.length > 0) {
          setMessages(res.data.messages);
        } else if (!cancelled) {
          setMessages([
            {
              id: `welcome-${activeRoom.id}`,
              roomId: activeRoom.id,
              senderName: 'MSGI Community Host',
              senderBatch: activeRoom.tag,
              senderRole: 'Chapter Moderator',
              content: `Welcome to ${activeRoom.name}! Share updates, meetups, or career asks with your cohort.`,
              timestamp: 'Live',
            },
          ]);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMessages([
            {
              id: `local-${activeRoom.id}`,
              roomId: activeRoom.id,
              senderName: 'MSGI Community Host',
              senderBatch: activeRoom.tag,
              senderRole: 'Chapter Moderator',
              content: `Welcome to ${activeRoom.name}! Start a discussion or connect with batchmates.`,
              timestamp: 'Now',
            },
          ]);
        }
      });

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    const apiBase = resolveApiBaseUrl();
    let wsUrl = '';
    if (apiBase.startsWith('https://')) {
      wsUrl = `${apiBase.replace(/^https:\/\//, 'wss://')}/alumni/ws/${activeRoom.id}`;
    } else if (apiBase.startsWith('http://')) {
      wsUrl = `${apiBase.replace(/^http:\/\//, 'ws://')}/alumni/ws/${activeRoom.id}`;
    } else {
      const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
      wsUrl = `${protocol}://${window.location.host}${apiBase}/alumni/ws/${activeRoom.id}`;
    }

    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        if (!cancelled) setWsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const incoming = JSON.parse(event.data) as ChatMessage;
          setMessages((prev) => {
            if (prev.some((m) => m.id === incoming.id)) return prev;
            return [...prev, incoming];
          });
        } catch {
          // ignore malformed payload
        }
      };

      ws.onclose = () => {
        if (!cancelled) setWsConnected(false);
      };

      ws.onerror = () => {
        if (!cancelled) setWsConnected(false);
      };
    } catch {
      setWsConnected(false);
    }

    return () => {
      cancelled = true;
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [activeRoom]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content) return;

    const payload = {
      senderName,
      senderBatch: activeRoom.tag,
      senderRole,
      content,
    };

    setDraft('');

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
      return;
    }

    // Graceful HTTP REST fallback when WebSocket handshake is unavailable
    try {
      const res = await api.post(`/alumni/chat/${activeRoom.id}`, {
        sender_name: payload.senderName,
        sender_batch: payload.senderBatch,
        sender_role: payload.senderRole,
        content: payload.content,
      });
      setMessages((prev) =>
        prev.some((m) => m.id === res.data.id) ? prev : [...prev, res.data]
      );
    } catch {
      const offlineMsg: ChatMessage = {
        id: `offline-${Date.now()}`,
        roomId: activeRoom.id,
        senderName: payload.senderName,
        senderBatch: payload.senderBatch,
        senderRole: payload.senderRole,
        content: payload.content,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, offlineMsg]);
      toast.showToast('Message added locally.', 'info');
    }
  };

  return (
    <div className="space-y-5 animate-fadeIn pb-8">
      {/* Clean Compact Liquid Glass Header */}
      <div className="glass-card px-5 py-4 sm:px-6 sm:py-5 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-100/80 border border-sky-200/80 text-sky-700 text-[10.5px] font-bold uppercase tracking-wider">
            <MessageCircle className="w-3 h-3" />
            Live Lounges
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            MSGI Community Circles
          </h1>
        </div>

        <div
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold shrink-0 ${
            wsConnected
              ? 'bg-emerald-50/90 text-emerald-700 border-emerald-200/80'
              : 'bg-sky-50/90 text-sky-700 border-sky-200/80'
          }`}
        >
          {wsConnected ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
          <span>{wsConnected ? 'Live' : 'Synced'}</span>
        </div>
      </div>

      {/* Mobile Horizontal Scrollable Room Switcher (< lg) */}
      <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {rooms.map((room) => {
          const isSelected = activeRoom.id === room.id;
          return (
            <button
              key={`mob-${room.id}`}
              type="button"
              onClick={() => setActiveRoom(room)}
              className={`px-3.5 py-2 text-xs whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                isSelected ? 'neu-btn-primary' : 'neu-btn'
              }`}
            >
              <Hash className="w-3.5 h-3.5 shrink-0" />
              <span>{room.name}</span>
            </button>
          );
        })}
      </div>

      {/* Split Layout: Rooms List + Live Discussion Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Rooms Sidebar (Desktop 4 cols) */}
        <div className="hidden lg:block lg:col-span-4 glass-card p-4 space-y-2.5">
          <div className="flex items-center justify-between px-1 pb-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#0071E3]" />
              Batch &amp; Chapter Rooms ({rooms.length})
            </span>
          </div>

          <div className="space-y-2">
            {rooms.map((room) => {
              const isSelected = activeRoom.id === room.id;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => setActiveRoom(room)}
                  className={`w-full text-left p-3.5 !block transition-all ${
                    isSelected ? 'neu-pressed border-[#0071E3]/40' : 'neu-btn'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-extrabold flex items-center gap-1.5 ${
                        isSelected ? 'text-[#0071E3]' : 'text-slate-800'
                      }`}
                    >
                      <Hash className="w-3.5 h-3.5 shrink-0" />
                      {room.name}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white/90 border border-slate-200/70 text-[10px] font-bold text-slate-600 shrink-0">
                      {room.tag}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 font-normal">
                    {room.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live WebSocket Group Discussion (8 cols) */}
        <div className="lg:col-span-8 glass-card p-4 sm:p-6 flex flex-col justify-between h-[calc(100dvh-280px)] min-h-[380px] sm:min-h-[460px] lg:h-[600px]">
          {/* Room Top Bar */}
          <div className="pb-3 border-b border-slate-200/70 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-black text-slate-900 flex items-center gap-1.5">
                <Hash className="w-4 h-4 text-[#0071E3]" />
                <span>{activeRoom.name}</span>
              </h2>
              <p className="text-[11px] text-slate-500">{activeRoom.description}</p>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200/70 text-[10.5px] font-bold shrink-0">
              <Users className="w-3 h-3" />
              {activeRoom.tag}
            </span>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto py-4 space-y-3 pr-1">
            {messages.map((msg) => {
              const isMine = msg.senderName.toLowerCase() === senderName.toLowerCase();
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-3.5 sm:px-4 py-2.5 shadow-2xs border text-xs ${
                      isMine
                        ? 'bg-[#0071E3]/10 border-[#0071E3]/30 text-slate-900'
                        : 'bg-white/85 border-slate-200/70 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-extrabold text-[11px] text-slate-900">
                        {msg.senderName}
                      </span>
                      <span className="text-[10px] font-bold text-[#B08A1E]">
                        {msg.senderRole}
                      </span>
                      <span className="text-[10px] text-slate-400 ml-auto">{msg.timestamp}</span>
                    </div>
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              );
            })}
            <div ref={listEndRef} />
          </div>

          {/* Live Message Input Bar */}
          <form onSubmit={handleSend} className="pt-3 border-t border-slate-200/70 flex gap-2.5">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Message #${activeRoom.name}...`}
              className="neu-input flex-1 px-4 py-2.5 text-xs"
            />
            <button type="submit" className="neu-btn-primary px-5 py-2.5 text-xs gap-1.5 shrink-0">
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BatchCommunitiesPage;
