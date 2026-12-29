import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cinemaProjectorAudio } from './audio.js';

const BURN_DURATION_MS = 3200;
const STEPS = 112;

function organicRadius(angle, baseR, tSec) {
  const f1 = Math.sin(angle * 2.0 + 0.6) * 0.17;
  const f2 = Math.sin(angle * 5.0 - 1.4 + tSec * 0.7) * 0.12;
  const f3 = Math.cos(angle * 9.0 + 2.2 - tSec * 1.4) * 0.075;
  const f4 = Math.sin(angle * 17.0 + tSec * 2.8) * 0.042;
  const f5 = Math.cos(angle * 31.0 - tSec * 3.8) * 0.022;
  return baseR * Math.max(0.52, 1 + f1 + f2 + f3 + f4 + f5);
}

function buildContour(cx, cy, baseR, tSec) {
  const pts = [];
  for (let i = 0; i < STEPS; i += 1) {
    const a = (i / STEPS) * Math.PI * 2;
    const r = organicRadius(a, baseR, tSec);
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return pts;
}

function trace(ctx, pts) {
  if (!pts.length) return;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}

function measureSidebarRightEdge() {
  if (typeof window === 'undefined') return 0;
  if (window.innerWidth <= 768) return 0;
  const sidebar = document.querySelector('aside.gandhaar-sidebar');
  if (!sidebar) return 0;
  const rect = sidebar.getBoundingClientRect();
  if (rect.width < 40 || rect.right <= 0) return 0;
  return Math.max(0, Math.round(rect.right));
}

// Dramatic full-content-area burning-film transition that reveals the actual poster
// strictly through animated organic flames, rising smoke, flying embers & flashes.
// Never covers the desktop left navigation sidebar.
export default function FireReveal({ chapter, onRevealComplete, children }) {
  const canvasRef = useRef(null);
  const clipRef = useRef(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onRevealComplete);
  const [sidebarLeft, setSidebarLeft] = useState(() => measureSidebarRightEdge());
  const [done, setDone] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
  });

  useEffect(() => {
    onCompleteRef.current = onRevealComplete;
  }, [onRevealComplete]);

  useEffect(() => {
    const syncBounds = () => setSidebarLeft(measureSidebarRightEdge());
    syncBounds();
    window.addEventListener('resize', syncBounds);
    return () => window.removeEventListener('resize', syncBounds);
  }, []);

  useEffect(() => {
    if (done) {
      if (clipRef.current) clipRef.current.style.clipPath = 'none';
      if (!completedRef.current) {
        completedRef.current = true;
        cinemaProjectorAudio.playPosterImpact();
        onCompleteRef.current?.();
      }
      return undefined;
    }

    const canvas = canvasRef.current;
    const clipEl = clipRef.current;
    if (!canvas || !clipEl) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      clipEl.style.clipPath = 'none';
      setDone(true);
      return undefined;
    }

    let width = Math.max(1, window.innerWidth - measureSidebarRightEdge());
    let height = Math.max(1, window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const sl = measureSidebarRightEdge();
      setSidebarLeft(sl);
      width = Math.max(1, window.innerWidth - sl);
      height = Math.max(1, window.innerHeight);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    cinemaProjectorAudio.playFireIgnition();

    // Ignite right where the projector beam strikes the screen
    const cx = width * (window.innerWidth > 768 ? 0.42 : 0.5);
    const cy = height * 0.46;
    const maxDist = Math.max(
      Math.hypot(cx, cy),
      Math.hypot(width - cx, cy),
      Math.hypot(cx, height - cy),
      Math.hypot(width - cx, height - cy)
    );
    const maxR = maxDist * 1.42;

    const fire = chapter.fire;
    const flames = [];
    const embers = [];
    const smokes = [];
    const ashes = [];

    const start = performance.now();
    let impactPlayed = false;
    let rafId = 0;

    const draw = (now) => {
      const elapsed = now - start;
      const p = Math.min(1, elapsed / BURN_DURATION_MS);
      const tSec = elapsed / 1000;

      // Blister ignition -> roaring rapid burn -> final explosive burst
      const eased =
        p < 0.16
          ? Math.pow(p / 0.16, 2.0) * 0.13
          : p < 0.88
            ? 0.13 + Math.pow((p - 0.16) / 0.72, 1.45) * 0.78
            : 0.91 + ((p - 0.88) / 0.12) * 0.09;
      const baseR = Math.max(12, maxR * eased);

      const pts = buildContour(cx, cy, baseR, tSec);
      const poly = pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(', ');
      clipEl.style.clipPath = `polygon(${poly})`;

      ctx.clearRect(0, 0, width, height);
      const fadeOut = p > 0.86 ? Math.max(0, 1 - (p - 0.86) / 0.14) : 1;

      // Bright cinematic flash burst on ignition & final reveal
      if (p < 0.12) {
        const flashAlpha = (1 - p / 0.12) * 0.55;
        ctx.fillStyle = fire.highlight;
        ctx.globalAlpha = flashAlpha;
        ctx.fillRect(0, 0, width, height);
        ctx.globalAlpha = 1;
      } else if (p > 0.84 && p < 0.96) {
        const burstAlpha = Math.sin(((p - 0.84) / 0.12) * Math.PI) * 0.36;
        ctx.fillStyle = fire.core;
        ctx.globalAlpha = burstAlpha;
        ctx.fillRect(0, 0, width, height);
        ctx.globalAlpha = 1;
      }

      ctx.save();
      ctx.globalAlpha = fadeOut;

      // 1. Heat blister shadow crawling ahead of fire onto screen
      const heatPts = buildContour(cx, cy, baseR * 1.13, tSec);
      trace(ctx, heatPts);
      ctx.lineWidth = Math.max(38, 92 * (1 - p * 0.2));
      ctx.strokeStyle = 'rgba(10, 5, 3, 0.6)';
      ctx.stroke();

      // 2. Dark curled charred cellulose rim
      const charPts = buildContour(cx, cy, baseR * 1.038, tSec);
      trace(ctx, charPts);
      ctx.lineWidth = Math.max(22, 48 * (1 - p * 0.28));
      ctx.strokeStyle = fire.char;
      ctx.stroke();

      // 3. Outer glowing secondary flame edge (orange/gold warmth)
      const secPts = buildContour(cx, cy, baseR * 1.022, tSec * 1.25);
      trace(ctx, secPts);
      ctx.shadowColor = fire.secondary;
      ctx.shadowBlur = 46;
      ctx.lineWidth = Math.max(16, 32 * (1 - p * 0.22));
      ctx.strokeStyle = fire.secondary;
      ctx.stroke();

      // 4. Primary theme fire front (eerie green / hot orange / royal gold)
      trace(ctx, pts);
      ctx.shadowColor = fire.primary;
      ctx.shadowBlur = 34;
      ctx.lineWidth = Math.max(10, 19 * (1 - p * 0.2));
      ctx.strokeStyle = fire.primary;
      ctx.stroke();

      // 5. Incandescent yellow-white inner burn core
      trace(ctx, pts);
      ctx.shadowColor = fire.core;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = fire.core;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 6. Cast inner shadow curling over revealed poster edge
      const inPts = buildContour(cx, cy, baseR * 0.96, tSec);
      trace(ctx, inPts);
      ctx.lineWidth = 24;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.stroke();

      ctx.restore();

      // Spawn animated flame tongues, sparks, rising smoke & floating ash along the burning edge
      if (p < 0.88) {
        for (let i = 0; i < (p > 0.14 ? 7 : 3); i += 1) {
          const [fx, fy] = pts[Math.floor(Math.random() * pts.length)];
          flames.push({
            x: fx,
            y: fy,
            vx: (Math.random() - 0.5) * 1.2,
            vy: -2.2 - Math.random() * 2.8,
            r: 14 + Math.random() * 26,
            life: 1,
            color: i % 3 === 0 ? fire.highlight : i % 2 === 0 ? fire.secondary : fire.primary,
          });
        }
        for (let i = 0; i < (p > 0.14 ? 10 : 4); i += 1) {
          const [sx, sy] = pts[Math.floor(Math.random() * pts.length)];
          const a = Math.atan2(sy - cy, sx - cx);
          embers.push({
            x: sx,
            y: sy,
            vx: Math.cos(a) * (1.5 + Math.random() * 3.6) + (Math.random() - 0.5) * 1.6,
            vy: Math.sin(a) * (1.5 + Math.random() * 3.6) - 2.2 - Math.random() * 2.4,
            size: 1.6 + Math.random() * 3.8,
            life: 1,
          });
        }
        if (Math.random() < 0.92) {
          const [mx, my] = pts[Math.floor(Math.random() * pts.length)];
          smokes.push({
            x: mx,
            y: my,
            vx: (Math.random() - 0.5) * 1.1,
            vy: -1.1 - Math.random() * 1.7,
            r: 24 + Math.random() * 38,
            life: 1,
          });
        }
        if (Math.random() < 0.5) {
          const [ax, ay] = pts[Math.floor(Math.random() * pts.length)];
          ashes.push({
            x: ax,
            y: ay,
            vx: (Math.random() - 0.5) * 2.4,
            vy: -0.5 - Math.random() * 2.0,
            rot: Math.random() * Math.PI,
            vr: (Math.random() - 0.5) * 0.18,
            w: 5 + Math.random() * 9,
            h: 3 + Math.random() * 5,
            life: 1,
          });
        }
      }

      // Render billowing smoke
      for (let i = smokes.length - 1; i >= 0; i -= 1) {
        const s = smokes[i];
        s.x += s.vx;
        s.y += s.vy;
        s.r += 0.6;
        s.life -= 0.02;
        if (s.life <= 0) {
          smokes.splice(i, 1);
          continue;
        }
        ctx.fillStyle = fire.smoke;
        ctx.globalAlpha = Math.max(0, s.life * fadeOut);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Render animated flame tongues
      ctx.globalCompositeOperation = 'lighter';
      for (let i = flames.length - 1; i >= 0; i -= 1) {
        const fl = flames[i];
        fl.x += fl.vx;
        fl.y += fl.vy;
        fl.r *= 0.96;
        fl.life -= 0.042;
        if (fl.life <= 0 || fl.r < 2) {
          flames.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, fl.life * 0.45 * fadeOut);
        ctx.fillStyle = fl.color;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';

      // Render charred ash flakes
      for (let i = ashes.length - 1; i >= 0; i -= 1) {
        const a = ashes[i];
        a.x += a.vx;
        a.y += a.vy;
        a.rot += a.vr;
        a.life -= 0.018;
        if (a.life <= 0) {
          ashes.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, a.life * 0.88 * fadeOut);
        ctx.translate(a.x, a.y);
        ctx.rotate(a.rot);
        ctx.fillStyle = '#18110c';
        ctx.fillRect(-a.w * 0.5, -a.h * 0.5, a.w, a.h);
        ctx.restore();
      }

      // Render flying glowing sparks & embers
      for (let i = embers.length - 1; i >= 0; i -= 1) {
        const e = embers[i];
        e.x += e.vx;
        e.y += e.vy;
        e.vy -= 0.028;
        e.life -= 0.028;
        if (e.life <= 0) {
          embers.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, e.life * fadeOut);
        ctx.fillStyle = e.life > 0.6 ? fire.core : e.life > 0.3 ? fire.secondary : fire.primary;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!impactPlayed && p >= 0.72) {
        impactPlayed = true;
        cinemaProjectorAudio.playPosterImpact();
      }

      if (p < 1) {
        rafId = window.requestAnimationFrame(draw);
      } else {
        clipEl.style.clipPath = 'none';
        cinemaProjectorAudio.stopBurnLoop();
        setDone(true);
      }
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      cinemaProjectorAudio.stopBurnLoop();
    };
  }, [chapter, done]);

  const layer = (
    <div
      className="cp2-fire-layer"
      data-fire-chapter={chapter.id}
      data-fire-done={done ? 'true' : 'false'}
      data-sidebar-left={sidebarLeft}
      style={{
        left: `${sidebarLeft}px`,
        top: 0,
        right: 0,
        bottom: 0,
      }}
    >
      <div
        ref={clipRef}
        className="cp2-fire-clip"
        style={{ clipPath: done ? 'none' : 'circle(0px at 42% 46%)' }}
      >
        {children}
      </div>
      {!done && <canvas ref={canvasRef} className="cp2-fire-canvas" aria-hidden="true" />}
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(layer, document.body);
  }
  return layer;
}
