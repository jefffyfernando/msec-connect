import React, { useEffect, useRef } from 'react';
import gateCleanImg from '../assets/gate-skyclean.jpg';
import './AnimatedCampusGate.css';

interface AnimatedCampusGateProps {
  alt?: string;
  imageClassName?: string;
  imageStyle?: React.CSSProperties;
}

interface BirdAgent {
  x: number;
  y: number;
  baseY: number;
  vx: number;
  scale: number;
  wingPhase: number;
  wingFreq: number;
  soarTimer: number;
  isSoaring: boolean;
  glideAmp: number;
  glideFreq: number;
  direction: 1 | -1;
  waitDelay: number;
}

interface RainDrop {
  xFrac: number; // 0..0.44 on the shaded left side
  y: number;
  len: number;
  speed: number;
  alpha: number;
  width: number;
}

interface RainRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface DriftingPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  swayPhase: number;
  color: string;
  alpha: number;
}

export const AnimatedCampusGate: React.FC<AnimatedCampusGateProps> = ({
  alt = 'Meenakshi Sundararajan Engineering College Campus Gate',
  imageClassName = '',
  imageStyle,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let lastTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(320, rect.width);
      height = Math.max(240, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const makeBird = (initialDelay = 0, prefillX?: number): BirdAgent => {
      const dir: 1 | -1 = Math.random() < 0.78 ? 1 : -1;
      const scale = 0.58 + Math.random() * 0.55;
      const baseY = 0.1 + Math.random() * 0.21;
      return {
        x:
          prefillX !== undefined
            ? prefillX
            : dir === 1
            ? -0.06 - Math.random() * 0.14
            : 1.06 + Math.random() * 0.14,
        y: baseY,
        baseY,
        vx: (0.015 + Math.random() * 0.014) * dir * (0.75 + scale * 0.35),
        scale,
        wingPhase: Math.random() * Math.PI * 2,
        wingFreq: 5.2 + Math.random() * 2.4,
        soarTimer: 1.4 + Math.random() * 2.4,
        isSoaring: Math.random() < 0.35,
        glideAmp: 0.008 + Math.random() * 0.014,
        glideFreq: 0.4 + Math.random() * 0.45,
        direction: dir,
        waitDelay: initialDelay,
      };
    };

    // Start with 4 peaceful birds already gracefully spaced across the sky, plus 1 staggered entering
    const birds: BirdAgent[] = [
      makeBird(0, 0.41),
      makeBird(0, 0.47),
      makeBird(0, 0.56),
      makeBird(0, 0.34),
      makeBird(3.5),
    ];

    // Gentle peaceful rain confined cleanly to the shaded left side (0%..42%)
    const dropsCount = 92;
    const drops: RainDrop[] = Array.from({ length: dropsCount }, () => ({
      xFrac: Math.pow(Math.random(), 1.35) * 0.44, // denser on far left, fading out toward center
      y: Math.random() * height,
      len: 12 + Math.random() * 15,
      speed: 265 + Math.random() * 210,
      alpha: 0.22 + Math.random() * 0.28,
      width: 0.95 + Math.random() * 0.85,
    }));

    const ripples: RainRipple[] = [];

    // Occasional floating bougainvillea petals & leaves from the left/right edges
    const petalColors = ['#F472B6', '#FB7185', '#FBBF24', '#A3E635'];
    const makePetal = (randomY = false): DriftingPetal => {
      const fromRight = Math.random() < 0.25;
      return {
        x: fromRight ? width * (0.85 + Math.random() * 0.14) : width * (0.01 + Math.random() * 0.22),
        y: randomY ? Math.random() * height * 0.7 : height * (0.12 + Math.random() * 0.36),
        vx: (fromRight ? -1 : 1) * (10 + Math.random() * 16),
        vy: 14 + Math.random() * 16,
        size: 2.3 + Math.random() * 2.3,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 1.8,
        swayPhase: Math.random() * Math.PI * 2,
        color: petalColors[Math.floor(Math.random() * petalColors.length)],
        alpha: 0.45 + Math.random() * 0.35,
      };
    };

    const petals: DriftingPetal[] = Array.from({ length: 12 }, () => makePetal(true));

    const drawBird = (b: BirdAgent) => {
      const px = b.x * width;
      const py = b.y * height;
      // Soft atmospheric fade when entering near tree edges so birds never pop sharply from pixels
      const edgeFade = Math.min(
        1,
        Math.max(0, (b.x - 0.2) / 0.1),
        Math.max(0, (0.78 - b.x) / 0.1)
      );
      if (edgeFade <= 0.02) return;

      const flap = b.isSoaring ? -0.18 : Math.sin(b.wingPhase);
      const wingSpan = 10.5 * b.scale;
      const wingLift = flap * 5.2 * b.scale;
      const tipLift = flap * 3.8 * b.scale;

      ctx.save();
      ctx.translate(px, py);
      ctx.scale(b.direction, 1);
      ctx.globalAlpha = 0.72 * edgeFade;
      ctx.strokeStyle = '#2A3447';
      ctx.fillStyle = '#2A3447';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(1.2, 1.8 * b.scale);

      // Left & right articulating wing arcs (seagull/swallow M silhouette)
      ctx.beginPath();
      ctx.moveTo(-wingSpan, -tipLift);
      ctx.quadraticCurveTo(-wingSpan * 0.48, -wingLift - 2.4 * b.scale, 0, 0);
      ctx.quadraticCurveTo(wingSpan * 0.48, -wingLift - 2.4 * b.scale, wingSpan, -tipLift);
      ctx.stroke();

      // Tiny sleek body dot
      ctx.beginPath();
      ctx.ellipse(0, 0.5 * b.scale, 2.2 * b.scale, 1.0 * b.scale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);

        // 1. Peaceful side rain streaks on shaded left canopy/road
        const windDx = -0.16; // gentle diagonal breeze slope
        for (const d of drops) {
          d.y += d.speed * dt;
          d.xFrac += (windDx * d.speed * dt) / width;

          if (d.y > height * (0.76 + Math.random() * 0.22)) {
            // Spawn gentle road ripple when droplet lands on shaded left asphalt
            if (d.xFrac > 0.03 && d.xFrac < 0.36 && ripples.length < 24 && Math.random() < 0.35) {
              ripples.push({
                x: d.xFrac * width,
                y: height * (0.8 + Math.random() * 0.14),
                radius: 1,
                maxRadius: 6 + Math.random() * 7,
                alpha: 0.32,
              });
            }
            d.y = -20 - Math.random() * 40;
            d.xFrac = Math.pow(Math.random(), 1.35) * 0.44;
          }
          if (d.xFrac < -0.02) {
            d.xFrac = 0.02 + Math.random() * 0.38;
          }

          // Smooth horizontal envelope so rain gently dissolves before center
          const horizFade = Math.max(0, 1 - d.xFrac / 0.44);
          const x = d.xFrac * width;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(226, 240, 255, ${(d.alpha * horizFade).toFixed(3)})`;
          ctx.lineWidth = d.width;
          ctx.moveTo(x, d.y);
          ctx.lineTo(x + windDx * d.len, d.y + d.len);
          ctx.stroke();
        }

        // 2. Soft raindrop road shimmer ripples on shaded asphalt
        for (let i = ripples.length - 1; i >= 0; i--) {
          const r = ripples[i];
          r.radius += 20 * dt;
          r.alpha -= 0.45 * dt;
          if (r.alpha <= 0 || r.radius >= r.maxRadius) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.32, 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(219, 234, 254, ${r.alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // 3. Drifting bougainvillea petals & sunlit leaves
        for (let i = 0; i < petals.length; i++) {
          const p = petals[i];
          p.swayPhase += 1.6 * dt;
          p.x += (p.vx + Math.sin(p.swayPhase) * 14) * dt;
          p.y += p.vy * dt;
          p.rot += p.vRot * dt;

          if (p.y > height * 0.94 || p.x < -20 || p.x > width + 20) {
            petals[i] = makePetal(false);
            continue;
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // 4. Birds flying & soaring seamlessly across upper open sky
        const tSec = now / 1000;
        for (let i = 0; i < birds.length; i++) {
          const b = birds[i];
          if (b.waitDelay > 0) {
            b.waitDelay -= dt;
            continue;
          }
          b.x += b.vx * dt;
          b.y = b.baseY + Math.sin(tSec * b.glideFreq + i * 2.1) * b.glideAmp;

          b.soarTimer -= dt;
          if (b.soarTimer <= 0) {
            b.isSoaring = !b.isSoaring;
            b.soarTimer = b.isSoaring ? 1.3 + Math.random() * 2.2 : 1.1 + Math.random() * 1.9;
          }
          if (!b.isSoaring) {
            b.wingPhase += b.wingFreq * dt;
          }

          drawBird(b);

          if ((b.direction === 1 && b.x > 0.88) || (b.direction === -1 && b.x < 0.14)) {
            birds[i] = makeBird(2 + Math.random() * 7);
          }
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      className={`msgi-gate-scene ${imageClassName}`.trim()}
      style={imageStyle}
    >
      {/* Crisp rock-steady base gate image */}
      <img
        src={gateCleanImg}
        alt={alt}
        className="msgi-gate-base"
        loading="eager"
      />

      {/* Synchronized wind-swaying feathered foliage masks (pillar & carved text stay razor sharp) */}
      <img
        src={gateCleanImg}
        alt=""
        aria-hidden="true"
        className="msgi-gate-foliage msgi-gate-foliage-left"
      />
      <img
        src={gateCleanImg}
        alt=""
        aria-hidden="true"
        className="msgi-gate-foliage msgi-gate-foliage-top"
      />
      <img
        src={gateCleanImg}
        alt=""
        aria-hidden="true"
        className="msgi-gate-foliage msgi-gate-foliage-right-palm"
      />
      <img
        src={gateCleanImg}
        alt=""
        aria-hidden="true"
        className="msgi-gate-foliage msgi-gate-foliage-right-shrub"
      />

      {/* Atmospheric sunlit shimmer & left drizzle mist */}
      <div className="msgi-gate-sunbeams" aria-hidden="true" />
      <div className="msgi-gate-rain-mist" aria-hidden="true" />

      {/* Organic non-repeating 60fps Canvas: flying birds, side drizzle + puddles, drifting petals */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  );
};

export default AnimatedCampusGate;
