import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { X, ArrowRight } from 'lucide-react';
import { AnimatedInstitutionalLogo } from '../components/AnimatedInstitutionalLogo';
import { AnimatedCampusGate } from '../components/AnimatedCampusGate';
import { AnimatedCourtyardScene } from '../components/AnimatedCourtyardScene';
import { FrostedRubGlass } from '../components/FrostedRubGlass';
import { LoginPage } from './LoginPage';
import '../components/WelcomeScreen.css';
import heroStudentsImg from '../assets/hero-students.jpg';
import womensCollegeImg from '../assets/womens-college.jpg';

interface LandingPageProps {
  initialOpenLogin?: boolean;
}

export const LandingPage: React.FC<LandingPageProps> = ({ initialOpenLogin = false }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [isOpeningGate, setIsOpeningGate] = useState(false);
  const [showCampusPicker, setShowCampusPicker] = useState(false);
  const [isClosingPicker, setIsClosingPicker] = useState(false);
  const [showRootLogin, setShowRootLogin] = useState(Boolean(initialOpenLogin));
  const [rootLoginPortal, setRootLoginPortal] = useState<'staff' | 'student' | 'parent'>('parent');
  const enterTimersRef = useRef<number[]>([]);

  const clearEnterTimers = useCallback(() => {
    for (const id of enterTimersRef.current) window.clearTimeout(id);
    enterTimersRef.current = [];
  }, []);

  useEffect(() => clearEnterTimers, [clearEnterTimers]);

  const handleEnterMsgiClick = useCallback(() => {
    if (isOpeningGate || showCampusPicker) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setShowCampusPicker(true);
      return;
    }

    clearEnterTimers();
    setIsClosingPicker(false);
    setIsOpeningGate(true);

    // Trigger counter-settle Page 2 reveal cleanly near the peak of the Dolly Zoom optical warp
    const t1 = window.setTimeout(() => {
      setShowCampusPicker(true);
    }, 640);

    const t2 = window.setTimeout(() => {
      setIsOpeningGate(false);
    }, 1500);

    enterTimersRef.current.push(t1, t2);
  }, [clearEnterTimers, isOpeningGate, showCampusPicker]);

  const handleCloseCampusPicker = useCallback(() => {
    if (isClosingPicker) return;
    clearEnterTimers();
    setIsOpeningGate(false);
    setIsClosingPicker(true);
    const t = window.setTimeout(() => {
      setShowCampusPicker(false);
      setIsClosingPicker(false);
    }, 280);
    enterTimersRef.current.push(t);
  }, [clearEnterTimers, isClosingPicker]);

  useEffect(() => {
    if (!showCampusPicker) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseCampusPicker();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showCampusPicker, handleCloseCampusPicker]);

  useEffect(() => {
    document.title = 'MSGI Alumni & Community Connect — Meenakshi Sundararajan Group of Institutions';
    const params = new URLSearchParams(location.search);
    if (params.get('login') === 'true' || initialOpenLogin) {
      const portalParam = params.get('portal');
      setRootLoginPortal(
        portalParam === 'student' ? 'student' : portalParam === 'staff' ? 'staff' : 'parent'
      );
      setShowRootLogin(true);
      if (location.search) {
        navigate('/', { replace: true });
      }
    }
  }, [location.search, initialOpenLogin, navigate]);

  const handleOpenLogin = (portal: 'staff' | 'student' | 'parent' | 'alumni' = 'alumni') => {
    setRootLoginPortal(portal === 'student' ? 'student' : portal === 'staff' ? 'staff' : 'parent');
    setShowRootLogin(true);
  };

  return (
    <div className="min-h-screen min-h-dvh w-full max-w-full overflow-hidden bg-slate-900 text-slate-800 font-sans selection:bg-slate-300 selection:text-slate-900">
      {/* FULL-SCREEN LIVING CINEMAGRAPH GATE HERO */}
      <section
        id="home"
        className="relative w-full h-screen h-dvh bg-slate-900 overflow-hidden flex items-center justify-center"
      >
        <AnimatedCampusGate
          alt="Meenakshi Sundararajan Engineering College Campus Gate"
          imageClassName={isOpeningGate ? 'msec-anim-dolly-bg' : undefined}
          imageStyle={{ transformOrigin: '48% 58%' }}
        />

        {/* Interactive Frosted Glassmorphism Pane — clears smoothly during Dolly Zoom */}
        <FrostedRubGlass cleared={isOpeningGate || showCampusPicker} />

        <div
          className="absolute inset-0 pointer-events-none z-10"
          style={{
            background:
              'linear-gradient(180deg, rgba(45, 10, 26, 0.22) 0%, rgba(45, 10, 26, 0.34) 50%, rgba(31, 7, 19, 0.72) 100%)',
          }}
        />

        {/* Foreground subject counter-compressing while background gate surges forward (Dolly Zoom) */}
        <div
          className={`relative z-20 flex flex-col items-center text-center px-5 py-4 sm:py-6 max-w-2xl mx-auto ${isOpeningGate ? 'msec-anim-dolly-fg pointer-events-none' : ''
            }`}
        >
          <div className="mb-3 sm:mb-4 w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36 flex items-center justify-center shrink-0">
            <AnimatedInstitutionalLogo
              size="fill"
              surface="light"
              wrapperClassName="!w-full !h-full"
              imgClassName="drop-shadow-[0_10px_28px_rgba(131,24,67,0.45)]"
              alt="Meenakshi Sundararajan Group of Institutions Logo"
            />
          </div>

          <div className="flex flex-col items-center">
            <h1 className="msec-font-serif text-4xl sm:text-6xl md:text-7xl font-semibold tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.45)]">
              Welcome{' '}
              <span className="bg-gradient-to-br from-white via-pink-200 to-pink-400 bg-clip-text italic text-transparent drop-shadow-[0_0_24px_rgba(244,114,182,0.45)]">
                home
              </span>
            </h1>

            <p className="mt-2.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.28em] text-pink-100/90">
              The gates are waiting
            </p>
          </div>

          <button
            type="button"
            onClick={handleEnterMsgiClick}
            className="msec-btn-shimmer msec-liquid-glass-orange mt-6 inline-flex items-center justify-center rounded-full px-10 py-4 text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.26em] text-white drop-shadow-[0_1px_6px_rgba(131,24,67,0.45)] cursor-pointer"
          >
            Enter MSGI
          </button>
        </div>
      </section>

      {/* FULL-SCREEN "I ♥ MSGI — CHOOSE YOUR CAMPUS" SCREEN (Living Courtyard + Floating Cards) */}
      {showCampusPicker && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Choose Your MSGI Campus"
          className={`fixed inset-0 z-50 overflow-y-auto bg-[#1D0814] transition-opacity duration-300 ease-out ${isClosingPicker ? 'opacity-0' : 'msec-anim-dolly-settle'
            }`}
        >
          <AnimatedCourtyardScene />

          <button
            type="button"
            onClick={handleCloseCampusPicker}
            aria-label="Close campus selection"
            title="Close"
            className="msec-anim-rise fixed left-4 top-4 sm:left-6 sm:top-6 z-50 w-10 h-10 rounded-full border border-white/35 bg-white/18 backdrop-blur-2xl backdrop-saturate-200 text-white shadow-[0_8px_24px_rgba(0,0,0,0.28),inset_0_1.5px_2px_rgba(255,255,255,0.45)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-110 hover:rotate-90 hover:bg-white/30 active:scale-95 cursor-pointer flex items-center justify-center"
            style={{ animationDelay: '0.18s' }}
          >
            <X className="w-4 h-4" />
          </button>

          <div className="relative z-10 flex min-h-full items-center justify-center px-4 py-14 sm:px-6">
            <div className="w-full max-w-3xl mx-auto text-center">
              <div className="overflow-hidden">
                <h2 className="msec-anim-mask-up msec-font-serif text-4xl sm:text-5xl md:text-6xl font-semibold text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)] tracking-tight">
                  I <span className="text-pink-400 drop-shadow-[0_0_18px_rgba(244,114,182,0.75)]">♥</span> MSGI
                </h2>
              </div>

              <div
                className="msec-anim-tracking mt-2.5 flex items-center justify-center gap-3.5"
                style={{ animationDelay: '0.2s' }}
              >
                <span className="h-px w-10 sm:w-16 bg-gradient-to-r from-transparent to-pink-300/90 msec-anim-line origin-right" />
                <p className="text-[10.5px] sm:text-xs font-semibold uppercase tracking-[0.32em] text-pink-200">
                  Select Your Campus
                </p>
                <span className="h-px w-10 sm:w-16 bg-gradient-to-l from-transparent to-pink-300/90 msec-anim-line origin-left" />
              </div>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {[
                  {
                    code: 'MSEC' as const,
                    title: 'Meenakshi Sundararajan Engineering College',
                    subtitle: 'Engineering & Alumni Legacy',
                    image: heroStudentsImg,
                    delay: '0.24s',
                  },
                  {
                    code: 'MCW' as const,
                    title: 'Meenakshi College for Women',
                    subtitle: 'Arts, Science & Heritage',
                    image: womensCollegeImg,
                    delay: '0.36s',
                  },
                ].map((campus) => (
                  <div
                    key={campus.code}
                    className="msec-anim-rise"
                    style={{ animationDelay: campus.delay }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        try {
                          localStorage.setItem('msgi_selected_campus', campus.code);
                        } catch {
                          // ignore
                        }
                        setShowCampusPicker(false);
                        handleOpenLogin('alumni');
                      }}
                      className="msec-btn-shimmer msgi-gloss-wrap group relative h-48 sm:h-52 w-full overflow-hidden rounded-2xl border border-white/75 bg-slate-900/55 text-left shadow-[0_18px_48px_rgba(0,0,0,0.45),inset_0_1.5px_1px_rgba(255,255,255,0.85)] backdrop-blur-xs transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-pink-200 hover:shadow-[0_24px_60px_rgba(190,24,93,0.45),0_0_32px_rgba(244,114,182,0.42)] active:scale-[0.99] cursor-pointer"
                    >
                      <img
                        src={campus.image}
                        alt={campus.title}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      {/* Specular Liquid Glass Clearcoat Gloss */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-[linear-gradient(155deg,rgba(255,255,255,0.42)_0%,rgba(255,255,255,0.12)_32%,transparent_54%,rgba(244,114,182,0.16)_100%)]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#270917]/95 via-[#3B0C22]/35 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 sm:p-6">
                        <div>
                          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-pink-200/95 mb-0.5">
                            {campus.subtitle}
                          </div>
                          <div className="msec-font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white">
                            {campus.code}
                          </div>
                          <div className="text-[11px] sm:text-xs font-medium text-pink-100/90 mt-0.5">
                            {campus.title}
                          </div>
                        </div>
                        <span className="w-9 h-9 rounded-full border border-pink-200/45 bg-white/15 backdrop-blur-md flex items-center justify-center shrink-0 transition-all duration-300 group-hover:border-pink-200 group-hover:bg-gradient-to-r group-hover:from-[#9D174D] group-hover:to-[#F472B6] group-hover:text-white text-pink-200 shadow-[0_0_16px_rgba(244,114,182,0.32)]">
                          <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ROOT-URL EMBEDDED SIGN IN OVERLAY (stays cleanly at /) */}
      {showRootLogin && (
        <div className="fixed inset-0 z-50 overflow-y-auto page-switch-enter">
          <LoginPage
            embeddedOnRoot
            initialPortal={rootLoginPortal}
            onBack={() => setShowRootLogin(false)}
          />
        </div>
      )}
    </div>
  );
};

export default LandingPage;
