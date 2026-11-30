import React, { useEffect, useRef } from 'react';
import loveImg from '../assets/i-love-msgi.jpg';

interface FloatingPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  phase: number;
  color: string;
  alpha: number;
}

interface GoldenMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  alpha: number;
}

interface DistantBird {
  x: number;
  y: number;
  baseY: number;
  vx: number;
  scale: number;
  wingPhase: number;
  dir: 1 | -1;
}

export const AnimatedCourtyardScene: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(320, rect.width);
      height = Math.max(240, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const petalColors = ['#F472B6', '#FB7185', '#FDA4AF', '#FBBF24'];
    const makePetal = (randomY = false): FloatingPetal => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -20 - Math.random() * 60,
      vx: -6 + Math.random() * 14,
      vy: 16 + Math.random() * 20,
      size: 2.6 + Math.random() * 2.8,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 1.9,
      phase: Math.random() * Math.PI * 2,
      color: petalColors[Math.floor(Math.random() * petalColors.length)],
      alpha: 0.48 + Math.random() * 0.36,
    });

    const petals: FloatingPetal[] = Array.from({ length: 14 }, () => makePetal(true));

    const makeMote = (): GoldenMote => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 6,
      vy: -(4 + Math.random() * 8),
      r: 1.2 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.2 + Math.random() * 0.32,
    });

    const motes: GoldenMote[] = Array.from({ length: 22 }, makeMote);

    const birds: DistantBird[] = [
      { x: 0.34, y: 0.13, baseY: 0.13, vx: 0.011, scale: 0.65, wingPhase: 0.4, dir: 1 },
      { x: 0.64, y: 0.11, baseY: 0.11, vx: 0.009, scale: 0.52, wingPhase: 2.1, dir: 1 },
    ];

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);
        const t = now / 1000;

        // 1. Floating sunlit golden dust/firefly motes
        for (const m of motes) {
          m.phase += 1.8 * dt;
          m.x += (m.vx + Math.sin(m.phase) * 5) * dt;
          m.y += m.vy * dt;

          if (m.y < -15 || m.x < -15 || m.x > width + 15) {
            m.x = Math.random() * width;
            m.y = height + 10;
          }

          const twinkle = 0.55 + 0.45 * Math.sin(m.phase * 1.4);
          const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3.2);
          grad.addColorStop(0, `rgba(254, 240, 138, ${(m.alpha * twinkle).toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(251, 191, 36, ${(m.alpha * twinkle * 0.45).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // 2. Drifting pink bougainvillea petals from canopy trees
        for (let i = 0; i < petals.length; i++) {
          const p = petals[i];
          p.phase += 1.5 * dt;
          p.x += (p.vx + Math.sin(p.phase) * 16) * dt;
          p.y += p.vy * dt;
          p.rot += p.vRot * dt;

          if (p.y > height + 20 || p.x < -30 || p.x > width + 30) {
            petals[i] = makePetal(false);
            continue;
          }

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.54, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // 3. Peaceful high-sky birds gliding across sunlit sky
        for (let i = 0; i < birds.length; i++) {
          const b = birds[i];
          b.x += b.vx * dt;
          b.wingPhase += 4.8 * dt;
          b.y = b.baseY + Math.sin(t * 0.6 + i * 2) * 0.01;
          if (b.dir === 1 && b.x > 1.08) b.x = -0.08;
          if (b.dir === -1 && b.x < -0.08) b.x = 1.08;

          const bx = b.x * width;
          const by = b.y * height;
          const wing = Math.sin(b.wingPhase) * 6 * b.scale;
          const span = 12 * b.scale;

          ctx.save();
          ctx.translate(bx, by);
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.58)';
          ctx.lineWidth = Math.max(1.2, 1.8 * b.scale);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(-span * 0.5, -wing * 1.15 - 2, -span, -wing * 0.65);
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(span * 0.5, -wing * 1.15 - 2, span, -wing * 0.65);
          ctx.stroke();
          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Gentle breathing courtyard photo */}
      <img
        src={loveImg}
        alt="I love MSGI campus courtyard"
        className="w-full h-full object-cover object-[center_42%] msec-anim-courtyard-breathe"
      />

      {/* Warm breathing lantern glow around the left streetlamp + right sunlit canopy rays */}
      <div
        className="absolute inset-0 msec-anim-sunrays"
        style={{
          background:
            'radial-gradient(circle 160px at 11.5% 12%, rgba(254, 240, 138, 0.42) 0%, rgba(251, 191, 36, 0.14) 55%, transparent 100%), radial-gradient(ellipse 52% 45% at 62% 16%, rgba(255, 235, 180, 0.22) 0%, transparent 72%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* 60fps floating sunlit motes, drifting pink blossoms & distant birds */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />

      {/* Rich readability vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(11, 21, 48, 0.24) 0%, rgba(11, 21, 48, 0.48) 52%, rgba(11, 21, 48, 0.86) 100%)',
        }}
      />
    </div>
  );
};

export default AnimatedCourtyardScene;
