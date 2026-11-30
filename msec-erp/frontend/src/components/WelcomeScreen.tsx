import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AnimatedInstitutionalLogo } from './AnimatedInstitutionalLogo';
import { AnimatedCampusGate } from './AnimatedCampusGate';
import gateImg from '../assets/gate-skyclean.jpg';
import loveImg from '../assets/i-love-msgi.jpg';
import campusImg from '../assets/hero-students.jpg';
import womensCollegeImg from '../assets/womens-college.jpg';
import './WelcomeScreen.css';

interface WelcomeScreenProps {
  onComplete?: () => void;
  schoolName?: string;
  variant?: 'intro' | 'portal';
}

type Stage = 'logo' | 'gate' | 'opening' | 'courtyard';

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onComplete,
  schoolName = 'Meenakshi Sundararajan Engineering College',
  variant = 'intro',
}) => {
  const [stage, setStage] = useState<Stage>(() => (variant === 'intro' ? 'gate' : 'logo'));
  const [enteringCourtyard, setEnteringCourtyard] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const timersRef = useRef<number[]>([]);
  const closeTimerRef = useRef<number | null>(null);
  const isClosingRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const handleFinish = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    clearTimers();
    setIsClosing(true);

    try {
      sessionStorage.setItem('msec_welcome_shown', 'true');
    } catch {
      // Safe fallback when sessionStorage is unavailable
    }

    closeTimerRef.current = window.setTimeout(() => {
      setIsVisible(false);
      if (onCompleteRef.current) {
        onCompleteRef.current();
      }
    }, 520);
  }, [clearTimers]);

  useEffect(() => {
    if (variant === 'intro') {
      for (const src of [gateImg, loveImg, campusImg, womensCollegeImg]) {
        const img = new Image();
        img.src = src;
      }
    } else {
      const t1 = window.setTimeout(() => handleFinish(), 1500);
      timersRef.current.push(t1);
    }

    return () => {
      clearTimers();
    };
  }, [clearTimers, handleFinish, variant]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const openGate = () => {
    clearTimers();
    setStage('opening');
    const t1 = window.setTimeout(() => setEnteringCourtyard(true), 1350);
    const t2 = window.setTimeout(() => {
      setStage('courtyard');
      setEnteringCourtyard(false);
    }, 2050);
    timersRef.current.push(t1, t2);
  };

  const handleSelectCampus = (campus: 'MSEC' | 'MCW') => {
    try {
      localStorage.setItem('msgi_selected_campus', campus);
    } catch {
      // ignore storage errors
    }
    handleFinish();
  };

  if (!isVisible) return null;

  const showGate = variant === 'intro' && (stage === 'gate' || stage === 'opening');
  const showCourtyard =
    variant === 'intro' &&
    (stage === 'courtyard' || (stage === 'opening' && enteringCourtyard));

  return (
    <div
      className={`msec-welcome-root ${isClosing ? 'msec-welcome-closing' : ''}`}
      role="banner"
      aria-label="Meenakshi Sundararajan Engineering College Welcome"
    >
      <button
        type="button"
        onClick={handleFinish}
        className="msec-anim-rise absolute right-4 top-4 sm:right-5 sm:top-5 z-50 rounded-full border border-white/25 bg-slate-900/55 px-4 py-1.5 text-[10.5px] font-bold uppercase tracking-[0.2em] text-white/90 backdrop-blur-md transition duration-300 hover:border-amber-300/70 hover:bg-slate-900/75 cursor-pointer"
        title="Skip intro"
      >
        Skip intro
      </button>

      {/* Stage 1: Ceremonial Crest Loader */}
      {stage === 'logo' && (
        <section className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#fcfbf7] px-6 text-slate-900">
          <div
            className="msec-anim-aura pointer-events-none absolute h-80 w-80 rounded-full blur-3xl"
            style={{
              background: 'radial-gradient(circle, rgba(217, 155, 42, 0.28), transparent 70%)',
            }}
          />

          <div className="relative flex h-56 w-56 items-center justify-center md:h-64 md:w-64">
            <span
              aria-hidden="true"
              className="msec-anim-ring-flash pointer-events-none absolute inset-4 rounded-full border border-amber-500/70"
            />

            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 220 220"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="msecWelcomeGold" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FBCFE8" />
                  <stop offset="50%" stopColor="#EC4899" />
                  <stop offset="100%" stopColor="#831843" />
                </linearGradient>
              </defs>

              <circle
                cx="110"
                cy="110"
                r="98"
                fill="none"
                stroke="rgba(131, 24, 67, 0.1)"
                strokeWidth="1.5"
              />
              <circle
                cx="110"
                cy="110"
                r="98"
                fill="none"
                stroke="url(#msecWelcomeGold)"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeDasharray="616"
                className="msec-anim-ring-draw -rotate-90 origin-center"
              />

              <g className="msec-anim-orbit">
                <circle
                  cx="110"
                  cy="110"
                  r="83"
                  fill="none"
                  stroke="rgba(157, 23, 77, 0.24)"
                  strokeWidth="1"
                  strokeDasharray="3 9"
                />
                {[0, 90, 180, 270].map((deg) => (
                  <line
                    key={deg}
                    x1="110"
                    y1="21"
                    x2="110"
                    y2="29"
                    stroke="rgba(236, 72, 153, 0.8)"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    transform={`rotate(${deg} 110 110)`}
                  />
                ))}
              </g>
            </svg>

            <div className="msec-anim-iris relative flex items-center justify-center p-2">
              <AnimatedInstitutionalLogo
                size="md"
                surface="light"
                disableEntrance
                alt="Meenakshi Sundararajan Engineering College crest"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center gap-4">
            <span className="msec-anim-line h-px w-8 origin-right bg-pink-500/65 md:w-14" />
            <p className="msec-anim-tracking msec-font-serif text-center text-lg font-bold text-[#831843] md:text-2xl">
              MSEC CAMPUS
            </p>
            <span className="msec-anim-line h-px w-8 origin-left bg-pink-500/65 md:w-14" />
          </div>

          <p
            className="msec-anim-rise mt-1.5 max-w-md text-center text-[11px] font-semibold uppercase tracking-[0.26em] text-slate-600"
            style={{ animationDelay: '1.15s' }}
          >
            {schoolName}
          </p>

          <div
            className="msec-anim-rise mt-6 h-[2px] w-44 overflow-hidden rounded-full bg-pink-900/10"
            style={{ animationDelay: '0.3s' }}
            aria-hidden="true"
          >
            <div className="msec-anim-progress h-full w-full origin-left rounded-full bg-gradient-to-r from-pink-300 via-pink-500 to-[#831843]" />
          </div>
        </section>
      )}

      {/* Stage 2 & 3: Architectural Gate Entrance & Walk-Through Dolly */}
      {showGate && (
        <section
          className={`absolute inset-0 z-20 overflow-hidden transition-opacity duration-900 ease-out ${
            enteringCourtyard ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <AnimatedCampusGate
            alt="Meenakshi Sundararajan Engineering College entrance gate"
            imageClassName={
              stage === 'opening' ? 'msec-anim-dolly' : 'msec-anim-gate-breathe'
            }
            imageStyle={{ transformOrigin: '45% 62%' }}
          />

          {stage === 'opening' && (
            <div
              className="msec-anim-sun-bloom pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 46% 58%, rgba(254, 240, 199, 0.86) 0%, rgba(245, 198, 92, 0.34) 38%, transparent 72%)',
              }}
            />
          )}

          {/* Borderless feathered 3D translucent side wings */}
          <div
            className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
            style={{ perspective: '1800px' }}
            aria-hidden="true"
          >
            {(['left', 'right'] as const).map((side) => {
              const isLeft = side === 'left';
              return (
                <div
                  key={side}
                  className={`absolute top-0 h-full w-1/2 will-change-transform ${
                    isLeft
                      ? `left-0 ${stage === 'opening' ? 'msec-anim-wing-left' : ''}`
                      : `right-0 ${stage === 'opening' ? 'msec-anim-wing-right' : ''}`
                  }`}
                  style={{
                    transformOrigin: isLeft ? 'left center' : 'right center',
                    transformStyle: 'preserve-3d',
                    backfaceVisibility: 'hidden',
                    backgroundImage: isLeft
                      ? 'linear-gradient(90deg, rgba(11, 21, 48, 0.55) 0%, rgba(11, 21, 48, 0.18) 65%, transparent 100%)'
                      : 'linear-gradient(270deg, rgba(11, 21, 48, 0.55) 0%, rgba(11, 21, 48, 0.18) 65%, transparent 100%)',
                  }}
                />
              );
            })}
          </div>

          <div
            className={`pointer-events-none absolute inset-0 z-20 transition-all duration-500 ${
              stage === 'opening' ? '-translate-y-4 opacity-0' : 'opacity-100'
            }`}
            style={{
              background:
                'linear-gradient(180deg, rgba(11, 21, 48, 0.14) 0%, rgba(11, 21, 48, 0.28) 45%, rgba(11, 21, 48, 0.72) 100%)',
            }}
          />

          <div className="relative z-30 flex h-full flex-col items-center justify-center px-6 pt-10 pb-8">
            <div
              className={`mb-5 ${
                stage === 'opening' ? 'msec-anim-seal-unlock' : 'msec-anim-rise'
              }`}
            >
              <AnimatedInstitutionalLogo
                size="fill"
                surface="light"
                wrapperClassName="h-20 w-20 sm:h-24 sm:w-24 md:h-28 md:w-28"
                imgClassName="drop-shadow-[0_10px_28px_rgba(0,0,0,0.45)]"
                alt="Meenakshi Sundararajan Engineering College crest"
              />
            </div>

            <div
              className={`flex flex-col items-center transition-all duration-500 ease-out ${
                stage === 'opening' ? 'pointer-events-none -translate-y-5 opacity-0' : 'opacity-100'
              }`}
            >
              <div className="overflow-hidden">
                <h1
                  className="msec-anim-mask-up msec-font-serif text-center text-4xl font-semibold tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.45)] sm:text-6xl md:text-7xl"
                  style={{ animationDelay: '0.18s' }}
                >
                  Welcome{' '}
                  <span className="bg-gradient-to-br from-white via-pink-200 to-pink-400 bg-clip-text italic text-transparent">
                    home
                  </span>
                </h1>
              </div>

              <p
                className="msec-anim-rise mt-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.28em] text-pink-100/90 sm:text-xs"
                style={{ animationDelay: '0.35s' }}
              >
                The gates are waiting
              </p>

              <button
                type="button"
                onClick={openGate}
                className="msec-btn-shimmer msec-liquid-glass-orange msec-anim-rise mt-7 inline-flex items-center justify-center rounded-full px-10 py-4 text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.26em] text-white drop-shadow-[0_1px_6px_rgba(131,24,67,0.45)] cursor-pointer"
                style={{ animationDelay: '0.5s' }}
              >
                Enter MSGI
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Stage 4: Interactive "I ♥ MSGI — Choose Your Campus" (MSEC & MCW) */}
      {showCourtyard && (
        <section className="absolute inset-0 z-10 overflow-y-auto">
          <img
            src={loveImg}
            alt="I love MSGI monument on campus"
            className="msec-anim-rack-focus fixed sm:absolute inset-0 h-full w-full object-cover object-[center_42%] will-change-transform"
          />
          <div
            className="pointer-events-none fixed sm:absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(45, 10, 26, 0.22) 0%, rgba(45, 10, 26, 0.45) 45%, rgba(31, 7, 19, 0.85) 100%)',
            }}
          />
          <div className="relative z-10 flex min-h-full flex-col items-center justify-center px-4 py-14 sm:px-6 text-center">
            <h2 className="msec-anim-mask-up msec-font-serif text-4xl font-semibold text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.45)] sm:text-5xl md:text-6xl">
              I <span className="text-pink-400">♥</span> MSGI
            </h2>

            <div
              className="msec-anim-rise mt-2.5 flex items-center justify-center gap-3"
              style={{ animationDelay: '0.18s' }}
            >
              <span className="h-px w-8 sm:w-12 bg-pink-300/75" />
              <p className="text-[10.5px] sm:text-xs font-bold uppercase tracking-[0.28em] text-pink-200">
                Choose Your Campus
              </p>
              <span className="h-px w-8 sm:w-12 bg-pink-300/75" />
            </div>

            <div
              className="msec-anim-rise mt-6 grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2"
              style={{ animationDelay: '0.32s' }}
            >
              {[
                {
                  code: 'MSEC' as const,
                  title: 'Meenakshi Sundararajan Engineering College',
                  image: campusImg,
                },
                {
                  code: 'MCW' as const,
                  title: 'Meenakshi College for Women',
                  image: womensCollegeImg,
                },
              ].map((campus) => (
                <button
                  key={campus.code}
                  type="button"
                  onClick={() => handleSelectCampus(campus.code)}
                  className="group relative h-44 sm:h-48 w-full overflow-hidden rounded-2xl border border-white/60 bg-white/10 backdrop-blur-md text-left shadow-[0_14px_40px_rgba(0,0,0,0.45),inset_0_1.5px_1px_rgba(255,255,255,0.6)] transition-all duration-300 hover:-translate-y-1 hover:border-pink-300 hover:shadow-[0_20px_48px_rgba(190,24,93,0.45),0_0_28px_rgba(244,114,182,0.45)] cursor-pointer"
                >
                  <img
                    src={campus.image}
                    alt={campus.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#270917]/92 via-[#3B0C22]/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 sm:p-5">
                    <div>
                      <div className="msec-font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white">
                        {campus.code}
                      </div>
                      <div className="text-[11px] sm:text-xs font-medium text-pink-100/90">
                        {campus.title}
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-pink-200 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default WelcomeScreen;
