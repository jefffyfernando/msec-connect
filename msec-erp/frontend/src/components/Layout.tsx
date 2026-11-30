import React, { useState, useEffect } from 'react';
import { Outlet, Link, NavLink, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { useAuth } from '../context/AuthContext';
import { useBranding } from '../context/BrandingContext';
import { AnimatedInstitutionalLogo } from './AnimatedInstitutionalLogo';
import {
  Menu,
  WifiOff,
  RefreshCw,
  X,
  LogOut,
  LayoutDashboard,
  Users,
  Globe2,
  Handshake,
  MessageCircle,
} from 'lucide-react';

export const Layout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const { customLogoUrl, schoolName } = useBranding();
  const location = useLocation();
  const isFullStageRoute = location.pathname === '/global-map';
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);
  const [isServerOffline, setIsServerOffline] = useState<boolean>(false);
  const [bannerDismissed, setBannerDismissed] = useState<boolean>(false);
  const [offlineMessage, setOfflineMessage] = useState<string>('Server is currently unreachable. Reconnecting to MSEC campus network...');

  // Auto-close drawer on route change
  useEffect(() => {
    setMobileDrawerOpen(false);
  }, [location.pathname]);

  // Network / Server connection listener
  useEffect(() => {
    const handleStatus = (e: Event) => {
      const customEvent = e as CustomEvent<{ isOffline: boolean; message?: string }>;
      setIsServerOffline(Boolean(customEvent.detail?.isOffline));
      if (customEvent.detail?.message) {
        setOfflineMessage(customEvent.detail.message);
      }
    };

    const handleWindowOffline = () => {
      setIsServerOffline(true);
      setOfflineMessage('No Internet Connection. You are currently working offline.');
    };

    const handleWindowOnline = () => {
      setIsServerOffline(false);
    };

    window.addEventListener('msec:server-status', handleStatus);
    window.addEventListener('offline', handleWindowOffline);
    window.addEventListener('online', handleWindowOnline);

    return () => {
      window.removeEventListener('msec:server-status', handleStatus);
      window.removeEventListener('offline', handleWindowOffline);
      window.removeEventListener('online', handleWindowOnline);
    };
  }, []);

  return (
    <div className="relative min-h-screen min-h-dvh bg-transparent flex flex-col antialiased selection:bg-[#BE185D] selection:text-white w-full max-w-full overflow-x-hidden">
      {/* Top Aurora Liquid Progress Sweep on Every Page Switch */}
      <div
        key={`bar-${location.pathname}${location.search}`}
        aria-hidden="true"
        className="page-switch-bar pointer-events-none fixed top-0 left-0 right-0 h-[3px] z-[80]"
      />
      {/* Ambient High-Energy Aurora Liquid Refraction Field (Sky Cyan, Mint, Lavender, Rose & Peach) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="liquid-orb-a absolute -top-28 -left-24 h-[460px] w-[460px] rounded-full bg-gradient-to-br from-sky-300/45 via-cyan-200/35 to-white/50 blur-[85px]" />
        <div className="liquid-orb-b absolute -top-16 right-[6%] h-[440px] w-[440px] rounded-full bg-gradient-to-bl from-violet-300/40 via-pink-200/35 to-white/50 blur-[90px]" />
        <div className="liquid-orb-a absolute top-1/3 -right-24 h-[460px] w-[460px] rounded-full bg-gradient-to-tl from-emerald-200/45 via-teal-100/35 to-sky-200/35 blur-[95px]" />
        <div className="liquid-orb-b absolute -bottom-24 left-[18%] h-[440px] w-[440px] rounded-full bg-gradient-to-tr from-rose-200/42 via-orange-200/32 to-indigo-100/40 blur-[90px]" />
      </div>
      {/* Sticky Server-Down / Offline Banner */}
      {isServerOffline && !bannerDismissed && (
        <aside
          role="alert"
          aria-live="polite"
          className="sticky top-0 z-[60] w-full bg-rose-600 text-white px-3 sm:px-4 py-2 text-xs font-bold flex items-center justify-between gap-2 shadow-lg animate-fadeIn"
        >
          <div className="flex items-center gap-2 min-w-0">
            <WifiOff className="w-4 h-4 shrink-0 animate-pulse text-rose-200" />
            <span className="truncate">{offlineMessage}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => window.location.reload()}
              aria-label="Retry connection"
              className="px-2.5 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-white text-[11px] font-semibold flex items-center gap-1 transition"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Retry</span>
            </button>
            <button
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss offline banner"
              className="p-1 hover:bg-white/20 rounded-lg text-white/90 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </aside>
      )}

      {/* Mobile Drawer Backdrop (< 1024px) */}
      {mobileDrawerOpen && (
        <div
          onClick={() => setMobileDrawerOpen(false)}
          aria-hidden="true"
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 lg:hidden animate-fadeIn"
        />
      )}

      {/* Main Layout Container */}
      <div
        className={`flex-1 flex flex-col w-full max-w-full min-w-0 lg:pl-64 ${
          isFullStageRoute ? 'h-dvh overflow-hidden' : ''
        }`}
      >
        <Sidebar mobileOpen={mobileDrawerOpen} onCloseMobile={() => setMobileDrawerOpen(false)} />

        {/* Sticky Specular Liquid Glass Top Header */}
        <header className="sticky top-0 z-40 bg-gradient-to-r from-white/74 via-sky-50/42 to-violet-50/46 backdrop-blur-2xl backdrop-saturate-200 border-b border-white/88 px-3 sm:px-6 py-2 flex items-center justify-between shadow-[0_8px_24px_rgba(99,102,241,0.08),inset_0_1.5px_1px_rgba(255,255,255,0.98)] w-full shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden neu-btn p-1.5 !rounded-xl shrink-0 min-h-[36px] min-w-[36px]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <Link to="/" className="flex items-center gap-2 min-w-0">
              <AnimatedInstitutionalLogo src={customLogoUrl || undefined} size="fill" surface="light" wrapperClassName="!w-7 !h-7 sm:!w-8 sm:!h-8 shrink-0" alt={`${schoolName} Logo`} />
              <span className="font-black text-[#1E1B4B] text-xs sm:text-sm tracking-tight truncate">{schoolName}</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {user && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-gradient-to-br from-white/78 via-sky-50/50 to-violet-50/50 backdrop-blur-xl border border-white/90 shadow-[0_6px_16px_rgba(99,102,241,0.08),inset_0_1.5px_1px_rgba(255,255,255,0.96)] text-xs font-semibold text-[#1E1B4B]">
                <span className="w-2 h-2 rounded-full bg-gradient-to-r from-sky-400 via-indigo-400 to-rose-400 shadow-[0_0_8px_rgba(56,189,248,0.85)]"></span>
                <span className="truncate max-w-[150px]">
                  {(user.full_name || user.username).replace(/\s*\(Parent\)\s*/i, '')}
                </span>
              </div>
            )}
            <button
              onClick={logout}
              aria-label="Log Out"
              title="Log Out"
              className="neu-btn px-2.5 sm:px-3 py-1.5 sm:py-2 min-h-[36px] !rounded-xl gap-1.5 text-xs font-bold"
            >
              <LogOut className="w-4 h-4 text-indigo-600" />
              <span className="hidden xs:inline">Log Out</span>
            </button>
          </div>
        </header>

        <main
          style={
            isFullStageRoute
              ? { padding: 0, margin: 0, height: 'calc(100dvh - 60px)', minHeight: '420px' }
              : undefined
          }
          className={
            isFullStageRoute
              ? 'flex-1 min-w-0 !p-0 !m-0 max-w-none w-full relative overflow-hidden'
              : 'flex-1 min-w-0 px-3.5 sm:px-6 md:px-8 pt-3.5 sm:pt-6 pb-24 md:pb-8 max-w-7xl mx-auto w-full min-h-[calc(100vh-60px)] lg:min-h-screen overflow-x-hidden'
          }
        >
          <div
            key={`page-${location.pathname}${location.search}`}
            className={
              isFullStageRoute
                ? 'relative w-full h-full'
                : 'page-switch-enter w-full h-full'
            }
          >
            {children || <Outlet />}
          </div>
        </main>
      </div>

      {/* Mobile Liquid Glass Bottom Navigation Dock (< md) */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-gradient-to-t from-white/82 via-sky-50/60 to-violet-50/50 backdrop-blur-2xl backdrop-saturate-200 border-t border-white/90 shadow-[0_-8px_24px_rgba(99,102,241,0.12),inset_0_1.5px_1px_rgba(255,255,255,0.98)] px-1.5 pt-1 pb-[max(0.35rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 gap-1 max-w-lg mx-auto">
          {[
            { to: '/', label: 'Home', icon: LayoutDashboard },
            { to: '/alumni-directory', label: 'Batches', icon: Users },
            { to: '/global-map', label: 'Map', icon: Globe2 },
            { to: '/collaborate', label: 'Hub', icon: Handshake },
            { to: '/batches', label: 'Chat', icon: MessageCircle },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.to === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all min-h-[42px] ${
                    isActive
                      ? 'bg-gradient-to-b from-white/92 via-sky-50/75 to-indigo-100/72 backdrop-blur-xl text-indigo-700 font-bold border border-white/95 shadow-[0_4px_12px_rgba(99,102,241,0.18),inset_0_1px_1px_#FFFFFF]'
                      : 'text-slate-600 hover:text-indigo-700 font-medium'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="text-[9.5px] leading-tight mt-0.5 truncate max-w-full">
                  {tab.label}
                </span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
