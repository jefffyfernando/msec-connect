import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { GatePortal } from "@/components/GatePortal";
import { CrestLoader } from "@/components/CrestLoader";

const gate = "/images/gate.jpg";
const campus = "/images/eng-campus.jpg";
const love = "/images/i-love-msgi.jpg";
const women = "/images/womens-college.jpg";
const logo = "/images/college-crest.png";

type Stage = "logo" | "gate" | "opening" | "love" | "role";
type Campus = "MSEC" | "MCW";

const PETALS = [
  { left: 12, delay: 0.3, dur: 11, size: 9 },
  { left: 26, delay: 2.1, dur: 13, size: 7 },
  { left: 41, delay: 0.9, dur: 10, size: 10 },
  { left: 58, delay: 3.4, dur: 12, size: 8 },
  { left: 73, delay: 1.4, dur: 14, size: 9 },
  { left: 87, delay: 2.8, dur: 11, size: 7 },
  { left: 94, delay: 0.6, dur: 13, size: 8 },
];

function Petals() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {PETALS.map((p, i) => (
        <span
          key={i}
          className="animate-petal absolute -top-6 rounded-full rounded-tl-none bg-rose/55 blur-[0.5px]"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 1.25,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
          }}
        />
      ))}
    </div>
  );
}

export function MsgiJourney() {
  const [stage, setStage] = useState<Stage>("logo");
  const [leavingLogo, setLeavingLogo] = useState(false);
  const [enteringLove, setEnteringLove] = useState(false);
  const [choice, setChoice] = useState<Campus>("MSEC");
  const [seen, setSeen] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  useEffect(() => {
    setSeen(localStorage.getItem("msgi-seen") === "1");

    // Preload all 5 scenes upfront so stage transitions never stutter or flash.
    for (const src of [gate, love, campus, women]) {
      const img = new Image();
      img.src = src;
    }

    const t1 = window.setTimeout(() => setLeavingLogo(true), 3100);
    const t2 = window.setTimeout(() => {
      setStage("gate");
      setLeavingLogo(false);
    }, 4000);
    timersRef.current.push(t1, t2);

    return clearTimers;
  }, [clearTimers]);

  const openGate = () => {
    clearTimers();
    setStage("opening");
    localStorage.setItem("msgi-seen", "1");
    const t1 = window.setTimeout(() => setEnteringLove(true), 2050);
    const t2 = window.setTimeout(() => {
      setStage("love");
      setEnteringLove(false);
    }, 2950);
    timersRef.current.push(t1, t2);
  };

  const skipIntro = () => {
    clearTimers();
    setLeavingLogo(false);
    setEnteringLove(false);
    setStage("love");
  };

  const pickCampus = (c: Campus) => {
    setChoice(c);
    setStage("role");
  };

  const showGate = stage === "gate" || stage === "opening" || (stage === "logo" && leavingLogo);
  const showLove = stage === "love" || (stage === "opening" && enteringLove);

  return (
    <main className="relative h-screen w-full overflow-hidden bg-navy-deep text-ivory select-none">
      {seen && (stage === "logo" || stage === "gate") && (
        <button
          onClick={skipIntro}
          className="animate-rise absolute right-5 top-5 z-50 rounded-full border border-gold/40 bg-navy-deep/55 px-4 py-1.5 text-[11px] uppercase tracking-[0.22em] text-gold-soft backdrop-blur-md transition duration-300 hover:border-gold hover:bg-gold/15"
        >
          Skip intro
        </button>
      )}

      {/* Stage 1: Ceremonial Crest Loading Animation */}
      {stage === "logo" && <CrestLoader leaving={leavingLogo} />}

      {/* Stage 2 & 3: Architectural Gate Entrance & Walk-Through Dolly */}
      {showGate && (
        <section
          className={`absolute inset-0 z-20 overflow-hidden transition-opacity duration-900 ease-out ${
            enteringLove ? "opacity-0" : "opacity-100"
          }`}
        >
          <img
            src={gate}
            alt="Meenakshi Sundararajan Engineering College entrance gate"
            className={`absolute inset-0 h-full w-full object-cover will-change-transform ${
              stage === "opening" ? "animate-avenue-dolly" : "animate-gate-breathe"
            }`}
            style={{ transformOrigin: "45% 62%" }}
          />

          {/* Soft golden sunlight flare during walk-through */}
          {stage === "opening" && (
            <div
              className="animate-sun-bloom pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 46% 58%, oklch(0.95 0.08 85 / 0.85) 0%, oklch(0.86 0.1 85 / 0.32) 38%, transparent 72%)",
              }}
            />
          )}

          <GatePortal opening={stage === "opening"} />

          {/* Lower scrim & foreground welcome typography */}
          <div
            className={`pointer-events-none absolute inset-0 z-20 transition-all duration-500 ${
              stage === "opening" ? "-translate-y-4 opacity-0" : "opacity-100"
            }`}
            style={{
              background:
                "linear-gradient(180deg, oklch(0.16 0.06 265 / 0.12) 0%, oklch(0.16 0.06 265 / 0.15) 45%, oklch(0.14 0.06 265 / 0.9) 100%)",
            }}
          />

          <div className="relative z-30 flex h-full flex-col items-center justify-end px-6 pb-16 md:pb-20">
            <div
              className={`mb-5 rounded-2xl bg-[#fcfbf7] p-2.5 shadow-glow ring-1 ring-gold/55 ${
                stage === "opening" ? "animate-seal-unlock" : "animate-crest-in"
              }`}
            >
              <img
                src={logo}
                alt="MSGI crest"
                className="h-16 w-16 object-contain md:h-20 md:w-20"
              />
            </div>

            <div
              className={`flex flex-col items-center transition-all duration-500 ease-out ${
                stage === "opening" ? "pointer-events-none -translate-y-5 opacity-0" : "opacity-100"
              }`}
            >
              <div className="overflow-hidden">
                <h1
                  className="animate-text-mask-up text-center text-5xl font-semibold tracking-tight md:text-7xl"
                  style={{ animationDelay: "0.22s" }}
                >
                  Welcome <span className="text-gold-gradient italic">home</span>
                </h1>
              </div>

              <p
                className="animate-rise mt-3 text-center text-xs uppercase tracking-[0.34em] text-ivory/80"
                style={{ animationDelay: "0.45s" }}
              >
                Step inside the MSGI campus
              </p>

              <button
                onClick={openGate}
                className="btn-shimmer group animate-rise mt-8 inline-flex items-center gap-3 rounded-full bg-gold-gradient px-9 py-4 text-xs font-bold uppercase tracking-[0.28em] text-navy-deep shadow-glow transition duration-300 hover:scale-[1.03] active:scale-[0.98]"
                style={{ animationDelay: "0.65s" }}
              >
                Enter MSGI
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Stage 4: "I ♥ MSGI" Monument & Campus Selector */}
      {showLove && (
        <section className="absolute inset-0 z-10">
          <img
            src={love}
            alt="I love MSGI sign on campus"
            className="animate-rack-focus absolute inset-0 h-full w-full object-cover object-[center_42%] will-change-transform"
          />
          <Petals />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, oklch(0.16 0.06 265 / 0.08) 0%, oklch(0.16 0.06 265 / 0.25) 45%, oklch(0.14 0.06 265 / 0.94) 100%)",
            }}
          />

          <div className="relative z-10 flex h-full flex-col items-center justify-end px-5 pb-10 md:pb-12">
            <div className="overflow-hidden">
              <h2
                className="animate-text-mask-up text-center text-4xl font-semibold md:text-6xl"
                style={{ animationDelay: "0.35s" }}
              >
                I <span className="animate-heart inline-block text-rose">♥</span> MSGI
              </h2>
            </div>

            <div className="mt-2 mb-7 flex items-center gap-3">
              <span
                className="animate-line-expand h-px w-8 origin-right bg-gold/60"
                style={{ animationDelay: "0.55s" }}
              />
              <p
                className="animate-rise text-xs uppercase tracking-[0.32em] text-gold-soft"
                style={{ animationDelay: "0.55s" }}
              >
                Choose your campus
              </p>
              <span
                className="animate-line-expand h-px w-8 origin-left bg-gold/60"
                style={{ animationDelay: "0.55s" }}
              />
            </div>

            <div className="grid w-full max-w-3xl gap-4 md:grid-cols-2">
              {(
                [
                  ["MSEC", "Meenakshi Sundararajan Engineering College", campus],
                  ["MCW", "Meenakshi College for Women", women],
                ] as const
              ).map(([id, name, img], i) => (
                <button
                  key={id}
                  onClick={() => pickCampus(id)}
                  className="btn-shimmer animate-card-rise group relative h-44 overflow-hidden rounded-2xl border border-gold/40 text-left shadow-glow transition duration-500 hover:-translate-y-1 hover:border-gold/80 md:h-48"
                  style={{ animationDelay: `${0.75 + i * 0.16}s` }}
                >
                  <img
                    src={img}
                    alt={name}
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-108"
                  />
                  <div
                    className="absolute inset-0 transition-opacity duration-500 group-hover:opacity-85"
                    style={{
                      background:
                        "linear-gradient(180deg, oklch(0.16 0.06 265 / 0.08) 0%, oklch(0.14 0.06 265 / 0.88) 100%)",
                    }}
                  />
                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
                    <div>
                      <p className="font-display text-3xl font-bold text-gold-gradient">{id}</p>
                      <p className="text-sm text-ivory/90">{name}</p>
                    </div>
                    <ArrowRight className="mb-1 h-5 w-5 shrink-0 text-gold-soft transition-transform duration-300 group-hover:translate-x-1.5" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Stage 5: Frosted Campus Role Selection */}
      {stage === "role" && (
        <section className="absolute inset-0 z-20">
          <img
            src={choice === "MSEC" ? campus : women}
            alt=""
            className="animate-kenburns absolute inset-0 h-full w-full object-cover will-change-transform"
          />
          <div className="absolute inset-0 bg-navy-deep/72 backdrop-blur-sm" />

          <div className="relative z-10 flex h-full items-center justify-center px-5">
            <div className="animate-card-rise w-full max-w-md rounded-3xl border border-gold/40 bg-white/95 p-8 text-center text-navy-deep shadow-[0_25px_70px_oklch(0.14_0.06_265/0.45)] backdrop-blur-xl">
              <div className="animate-crest-in mx-auto flex justify-center">
                <img src={logo} alt="MSGI crest" className="h-24 w-24 object-contain" />
              </div>

              <h2
                className="animate-rise mt-4 text-4xl font-semibold text-navy-deep"
                style={{ animationDelay: "0.12s" }}
              >
                Join{" "}
                <span className="bg-[linear-gradient(135deg,oklch(0.66_0.14_78),oklch(0.52_0.13_72))] bg-clip-text text-transparent">
                  {choice}
                </span>
              </h2>
              <p
                className="animate-rise mt-1 text-sm text-navy/70"
                style={{ animationDelay: "0.2s" }}
              >
                Who are you in the MSGI family?
              </p>

              <div className="mt-6 grid gap-3">
                {(
                  [
                    ["student", "Current Student"],
                    ["alumni", "Alumni"],
                    ["faculty", "Faculty Member"],
                  ] as const
                ).map(([role, label], i) => (
                  <Link
                    key={role}
                    to="/auth"
                    search={{ college: choice, role, mode: "join" }}
                    className="btn-shimmer animate-rise group flex items-center justify-between rounded-xl border border-navy/15 bg-ivory/80 px-5 py-3.5 text-sm font-semibold text-navy-deep transition duration-300 hover:border-gold hover:bg-gold-gradient hover:text-navy-deep hover:shadow-md"
                    style={{ animationDelay: `${0.28 + i * 0.1}s` }}
                  >
                    <span>{label}</span>
                    <ArrowRight className="h-4 w-4 text-navy/55 transition-all duration-300 group-hover:translate-x-1 group-hover:text-navy-deep" />
                  </Link>
                ))}
              </div>

              <button
                onClick={() => setStage("love")}
                className="animate-rise mt-6 text-xs font-semibold uppercase tracking-[0.25em] text-[oklch(0.52_0.13_72)] transition hover:text-navy-deep hover:underline"
                style={{ animationDelay: "0.55s" }}
              >
                ← Change campus
              </button>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
