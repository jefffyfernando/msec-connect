const CREST_SRC = "/images/college-crest.png";

/**
 * Ceremonial opening loader featuring the college shield crest centered inside
 * self-drawing gold orbital arcs, rotating engineering compass ticks, and a
 * synchronized hairline progress bar.
 */
export function CrestLoader({ leaving = false }: { leaving?: boolean }) {
  return (
    <section
      className={`absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#fcfbf7] px-6 ${
        leaving ? "animate-curtain-dissolve" : ""
      }`}
      aria-label="Loading MSGI Family"
    >
      <div
        className="animate-aura-breathe pointer-events-none absolute h-80 w-80 rounded-full blur-3xl"
        style={{
          background: "radial-gradient(circle, oklch(0.86 0.1 85 / 0.3), transparent 70%)",
        }}
      />

      <div className="relative flex h-56 w-56 items-center justify-center md:h-64 md:w-64">
        {/* Completion halo pulse once orbital ring finishes */}
        <span
          aria-hidden="true"
          className="animate-ring-flash pointer-events-none absolute inset-4 rounded-full border border-gold/70"
        />

        {/* Vector orbital & engineering compass rings */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 220 220"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="crestRingGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="oklch(0.86 0.1 85)" />
              <stop offset="50%" stopColor="oklch(0.74 0.13 80)" />
              <stop offset="100%" stopColor="oklch(0.62 0.13 72)" />
            </linearGradient>
          </defs>

          {/* Subtle base track */}
          <circle
            cx="110"
            cy="110"
            r="98"
            fill="none"
            stroke="oklch(0.25 0.09 265 / 0.08)"
            strokeWidth="1.5"
          />

          {/* Self-drawing primary gold ring */}
          <circle
            cx="110"
            cy="110"
            r="98"
            fill="none"
            stroke="url(#crestRingGold)"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeDasharray="616"
            className="animate-ring-draw origin-center -rotate-90"
          />

          {/* Slowly rotating inner engineering tick ring */}
          <g className="animate-orbit-slow origin-center">
            <circle
              cx="110"
              cy="110"
              r="83"
              fill="none"
              stroke="oklch(0.25 0.09 265 / 0.22)"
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
                stroke="oklch(0.74 0.13 80 / 0.75)"
                strokeWidth="1.75"
                strokeLinecap="round"
                transform={`rotate(${deg} 110 110)`}
              />
            ))}
          </g>
        </svg>

        {/* Official college shield crest */}
        <div className="animate-iris-reveal relative flex items-center justify-center overflow-hidden rounded-full p-3">
          <img
            src={CREST_SRC}
            alt="Meenakshi Sundararajan Engineering College crest — Labor Omnia Vincit In Robus"
            className="animate-crest-float h-28 w-28 object-contain drop-shadow-[0_10px_22px_rgba(15,28,63,0.14)] md:h-32 md:w-32"
          />
          <span className="animate-gold-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#fcfbf7]/80 to-transparent" />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-4">
        <span className="animate-line-expand h-px w-10 origin-right bg-gold/65 md:w-16" />
        <p className="animate-tracking-settle font-display text-xl font-semibold text-navy md:text-2xl">
          MSGI FAMILY
        </p>
        <span className="animate-line-expand h-px w-10 origin-left bg-gold/65 md:w-16" />
      </div>

      <p
        className="animate-rise mt-1.5 text-center text-[11px] uppercase tracking-[0.3em] text-navy/65"
        style={{ animationDelay: "1.25s" }}
      >
        Labor Omnia Vincit · MSEC &amp; MCW
      </p>

      {/* Hairline progress indicator synced to transition */}
      <div
        className="animate-rise mt-6 h-[2px] w-44 overflow-hidden rounded-full bg-navy/10"
        style={{ animationDelay: "0.35s" }}
        aria-hidden="true"
      >
        <div className="animate-progress-fill h-full w-full origin-left rounded-full bg-gold-gradient" />
      </div>
    </section>
  );
}
