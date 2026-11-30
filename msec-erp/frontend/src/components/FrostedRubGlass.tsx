import React, { useEffect, useRef } from 'react';

interface WipePoint {
  x: number;
  y: number;
  bornAt: number;
}

interface FrostedRubGlassProps {
  /** Fade out the entire frost pane cleanly if needed */
  cleared?: boolean;
}

const REBUILD_DURATION_MS = 7000;
const BRUSH_RADIUS_PX = 185;
const MIN_POINT_SPACING_PX = 64;
const REFRESH_POINT_DISTANCE_PX = 52;
const MAX_TRAIL_POINTS = 76;

/** Ken Perlin smootherstep: ultra-velvet 0 -> 1 curve with zero harsh edges */
function smootherstep(t: number): number {
  const x = t < 0 ? 0 : t > 1 ? 1 : t;
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export const FrostedRubGlass: React.FC<FrostedRubGlassProps> = ({ cleared = false }) => {
  const layerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const trail: WipePoint[] = [];
    let cursor: { x: number; y: number } | null = null;
    let rafId: number | null = null;

    const applyMaskToElement = (now: number) => {
      const el = layerRef.current;
      if (!el) return;

      const gradients: string[] = [];

      if (cursor) {
        gradients.push(
          `radial-gradient(circle ${BRUSH_RADIUS_PX}px at ${Math.round(cursor.x)}px ${Math.round(cursor.y)}px, rgba(0,0,0,0) 0%, rgba(0,0,0,0.06) 54%, rgba(0,0,0,1) 100%)`
        );
      }

      for (const pt of trail) {
        const elapsed = Math.max(0, now - pt.bornAt);
        const ease = smootherstep(elapsed / REBUILD_DURATION_MS);

        // Keep wide velvet footprint while frost slowly & smoothly rebuilds across 7s
        const radius = Math.round(BRUSH_RADIUS_PX * (1 - ease * 0.24));
        const innerAlpha = ease.toFixed(3);
        const midAlpha = Math.min(1, ease + (1 - ease) * 0.14).toFixed(3);
        gradients.push(
          `radial-gradient(circle ${radius}px at ${Math.round(pt.x)}px ${Math.round(pt.y)}px, rgba(0,0,0,${innerAlpha}) 0%, rgba(0,0,0,${midAlpha}) 56%, rgba(0,0,0,1) 100%)`
        );
      }

      if (gradients.length === 0) {
        el.style.maskImage = '';
        el.style.webkitMaskImage = '';
        el.style.maskComposite = '';
        el.style.webkitMaskComposite = '';
      } else {
        const maskValue = gradients.join(', ');
        el.style.maskImage = maskValue;
        el.style.webkitMaskImage = maskValue;
        el.style.maskComposite = 'intersect';
        el.style.webkitMaskComposite = 'source-in';
      }
    };

    const tickLoop = () => {
      const now = performance.now();
      for (let i = trail.length - 1; i >= 0; i--) {
        if (now - trail[i].bornAt >= REBUILD_DURATION_MS) {
          trail.splice(i, 1);
        }
      }
      applyMaskToElement(now);

      if (trail.length > 0 || cursor !== null) {
        rafId = window.requestAnimationFrame(tickLoop);
      } else {
        rafId = null;
      }
    };

    const ensureLoop = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tickLoop);
      }
    };

    const addOrRefreshPoint = (x: number, y: number, now: number) => {
      // Refresh nearest existing circle instead of pushing duplicate overlapping stops
      for (let i = trail.length - 1; i >= 0; i--) {
        const d = Math.hypot(x - trail[i].x, y - trail[i].y);
        if (d < REFRESH_POINT_DISTANCE_PX) {
          trail[i].bornAt = now;
          return;
        }
      }

      const last = trail[trail.length - 1];
      const dist = last ? Math.hypot(x - last.x, y - last.y) : Infinity;
      if (dist >= MIN_POINT_SPACING_PX || !last) {
        trail.push({ x, y, bornAt: now });
        if (trail.length > MAX_TRAIL_POINTS) {
          let oldestIdx = 0;
          for (let i = 1; i < trail.length - 1; i++) {
            if (trail[i].bornAt < trail[oldestIdx].bornAt) {
              oldestIdx = i;
            }
          }
          trail.splice(oldestIdx, 1);
        }
      }
    };

    const pushWipePoint = (clientX: number, clientY: number) => {
      const el = layerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      if (x < -80 || y < -80 || x > rect.width + 80 || y > rect.height + 80) {
        cursor = null;
        return;
      }

      const prevCursor = cursor;
      cursor = { x, y };
      const now = performance.now();

      if (prevCursor) {
        const sweepDist = Math.hypot(x - prevCursor.x, y - prevCursor.y);
        const steps = Math.max(1, Math.min(12, Math.ceil(sweepDist / MIN_POINT_SPACING_PX)));
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          addOrRefreshPoint(
            prevCursor.x + (x - prevCursor.x) * t,
            prevCursor.y + (y - prevCursor.y) * t,
            now
          );
        }
      } else {
        addOrRefreshPoint(x, y, now);
      }

      applyMaskToElement(now);
      ensureLoop();
    };

    const handlePointerMove = (e: PointerEvent) => {
      pushWipePoint(e.clientX, e.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        pushWipePoint(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const handlePointerLeave = () => {
      cursor = null;
      ensureLoop();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('touchend', handlePointerLeave, { passive: true });
    window.addEventListener('blur', handlePointerLeave);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('touchend', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-[12] transition-opacity duration-700 ease-out ${
        cleared ? 'opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'linear-gradient(135deg, rgba(255, 255, 255, 0.16) 0%, rgba(252, 231, 243, 0.11) 50%, rgba(255, 245, 250, 0.14) 100%)',
        backdropFilter: 'blur(6.5px) saturate(125%) brightness(1.02)',
        WebkitBackdropFilter: 'blur(6.5px) saturate(125%) brightness(1.02)',
        boxShadow: 'inset 0 0 80px rgba(255, 255, 255, 0.14)',
      }}
    />
  );
};

export default FrostedRubGlass;
