import React, { useContext } from 'react';
import { BrandingContext } from '../context/BrandingContext';
import defaultCrestImg from '../assets/logo.png';
import './AnimatedLogo.css';

interface AnimatedLogoProps {
  className?: string;
  subtext?: string;
  idPrefix?: string;
  title?: string;
}

export const AnimatedLogo: React.FC<AnimatedLogoProps> = ({
  className = 'w-full max-w-[360px] sm:max-w-[420px]',
  subtext,
  idPrefix = 'logo',
  title,
}) => {
  const branding = useContext(BrandingContext);
  const brandName = branding?.schoolName ?? 'Meenakshi Sundararajan Engineering College';
  const brandTagline = branding?.tagline ?? 'Labor Omnia Vincit • Excellence in Engineering';
  const customLogoUrl = branding?.customLogoUrl ?? null;

  const displayTitle = title || brandName || 'Meenakshi Sundararajan Engineering College';
  const displaySubtext = subtext !== undefined ? subtext : brandTagline;
  const activeCrest = customLogoUrl || defaultCrestImg;
  const isCompact = idPrefix === 'sidebar-logo' || className.includes('max-w-[135px]');

  if (customLogoUrl || isCompact) {
    return (
      <div className={`flex items-center gap-2.5 p-1 ${className}`}>
        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-300/60 bg-[#fcfbf7] p-1 shadow-[2px_2px_6px_#D4DAE5,-2px_-2px_6px_#FFFFFF]">
          <img
            src={activeCrest}
            alt={displayTitle}
            className="h-full w-full object-contain animate-logo-float"
          />
        </div>
        <div className="min-w-0 text-left overflow-hidden">
          <div className="truncate text-xs font-black tracking-tight text-slate-800 leading-tight">
            {isCompact && !customLogoUrl ? 'MSEC Campus' : displayTitle}
          </div>
          {displaySubtext && (
            <div className="mt-0.5 truncate text-[10px] font-semibold tracking-tight text-slate-500 leading-tight">
              {isCompact && !customLogoUrl ? 'Labor Omnia Vincit' : displaySubtext}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`msec-crest-wrap flex-col items-start text-left ${className}`}>
      <div className="relative flex h-44 w-44 items-center justify-center rounded-full bg-[#fcfbf7]/90 shadow-[10px_10px_28px_#D4DAE5,-10px_-10px_28px_#FFFFFF] border border-amber-200/70">
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 220 220"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${idPrefix}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="50%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
          </defs>

          <circle
            cx="110"
            cy="110"
            r="98"
            fill="none"
            stroke="rgba(30, 41, 59, 0.08)"
            strokeWidth="1.5"
          />
          <circle
            cx="110"
            cy="110"
            r="98"
            fill="none"
            stroke={`url(#${idPrefix}-gold)`}
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeDasharray="616"
            className="msec-ring-draw -rotate-90 origin-center"
          />

          <g className="msec-orbit-slow">
            <circle
              cx="110"
              cy="110"
              r="84"
              fill="none"
              stroke="rgba(30, 41, 59, 0.18)"
              strokeWidth="1"
              strokeDasharray="3 9"
            />
            {[0, 90, 180, 270].map((deg) => (
              <line
                key={deg}
                x1="110"
                y1="20"
                x2="110"
                y2="28"
                stroke="#D97706"
                strokeWidth="1.75"
                strokeLinecap="round"
                transform={`rotate(${deg} 110 110)`}
              />
            ))}
          </g>
        </svg>

        <div className="msec-crest-settle relative overflow-hidden rounded-full p-3">
          <img
            src={activeCrest}
            alt={displayTitle}
            className="h-24 w-24 object-contain animate-logo-float drop-shadow-sm"
          />
          <span className="msec-gold-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/80 to-transparent" />
        </div>
      </div>

      <div className="mt-4 space-y-1">
        <div className="text-lg font-black tracking-tight text-slate-900 leading-snug">
          {displayTitle}
        </div>
        {displaySubtext && (
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
            {displaySubtext}
          </div>
        )}
      </div>
    </div>
  );
};

export default AnimatedLogo;
