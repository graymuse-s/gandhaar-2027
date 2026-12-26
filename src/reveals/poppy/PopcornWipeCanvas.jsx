import { useCallback, useEffect, useRef, useState } from 'react';
import { WIPE_COMPLETE_PCT } from './config';

function drawPopcornPiece(ctx, x, y, r, rot, seed) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  // Subtle shadow
  ctx.fillStyle = 'rgba(54, 18, 22, 0.28)';
  ctx.beginPath();
  ctx.ellipse(2, r * 0.24, r * 1.15, r * 0.92, 0, 0, Math.PI * 2);
  ctx.fill();

  // Multi-lobe fluffy popcorn cloud
  const cream = seed % 3 === 0 ? '#fff6db' : seed % 3 === 1 ? '#ffeab5' : '#fffdf0';
  ctx.fillStyle = cream;
  ctx.strokeStyle = '#5a221c';
  ctx.lineWidth = Math.max(1.5, r * 0.08);

  const lobes = [
    [-0.45, -0.25, 0.56],
    [0.42, -0.2, 0.54],
    [0, -0.42, 0.58],
    [-0.38, 0.34, 0.5],
    [0.36, 0.32, 0.52],
    [0, 0.14, 0.62],
  ];
  ctx.beginPath();
  lobes.forEach(([lx, ly, lr]) => {
    ctx.moveTo((lx + lr) * r, ly * r);
    ctx.arc(lx * r, ly * r, lr * r, 0, Math.PI * 2);
  });
  ctx.fill();

  // Outline ring feel
  ctx.beginPath();
  ctx.arc(0, -0.04 * r, r * 0.92, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(92, 34, 24, 0.26)';
  ctx.stroke();

  // Warm buttery highlight + golden kernel crevice
  ctx.fillStyle = '#ffd561';
  ctx.beginPath();
  ctx.arc(0.08 * r, 0.08 * r, r * 0.28, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#d48a20';
  ctx.beginPath();
  ctx.arc(-0.08 * r, 0.14 * r, r * 0.14, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Interactive DPR-aware HTML5 canvas covered in fluffy popcorn & butter smudges.
 * Swiping pointer/touch physically erases the overlay to reveal the star behind it.
 */
export default function PopcornWipeCanvas({ active = true, onProgress, onComplete, onWipeTick, reducedMotion = false }) {
  const canvasRef = useRef(null);
  const wipingRef = useRef(false);
  const lastPtRef = useRef(null);
  const lastCalcRef = useRef(0);
  const lastTickRef = useRef(0);
  const doneRef = useRef(false);
  const [pct, setPct] = useState(0);

  const paintOverlay = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    // Seeded PRNG for natural, organic popcorn scatter (no diagonal rows!)
    let seed = 20270519;
    const rand = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    // Opaque buttery glass coat so the star reveal stays a true surprise until wiped!
    const bgGrad = ctx.createRadialGradient(
      rect.width * 0.5,
      rect.height * 0.45,
      20,
      rect.width * 0.5,
      rect.height * 0.5,
      Math.max(rect.width, rect.height) * 0.72
    );
    bgGrad.addColorStop(0, '#fff2c2');
    bgGrad.addColorStop(0.65, '#f6d07b');
    bgGrad.addColorStop(1, '#dd973c');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Glossy butter smudges
    for (let i = 0; i < 20; i += 1) {
      const sx = rand() * rect.width;
      const sy = rand() * rect.height;
      const sr = 34 + rand() * 58;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 212, 72, 0.52)' : 'rgba(255, 250, 224, 0.48)';
      ctx.beginPath();
      ctx.ellipse(sx, sy, sr * 1.45, sr * 0.82, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dense organic carpet of fluffy individual popcorn pieces
    const count = Math.min(340, Math.max(150, Math.round((rect.width * rect.height) / 1400)));
    for (let i = 0; i < count; i += 1) {
      const px = rand() * rect.width;
      const py = rand() * rect.height;
      const radius = 15 + rand() * 20;
      const rot = rand() * Math.PI * 2;
      drawPopcornPiece(ctx, px, py, radius, rot, i);
    }

    // Subtle film-salt sparkles
    for (let i = 0; i < 48; i += 1) {
      const fx = rand() * rect.width;
      const fy = rand() * rect.height;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.fillRect(fx, fy, 3, 3);
    }

    doneRef.current = false;
    setPct(0);
    onProgress?.(0);
  }, [onProgress]);

  useEffect(() => {
    paintOverlay();
    const onResize = () => {
      if (!doneRef.current && pct < 15) paintOverlay();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paintOverlay]);

  const measureCleared = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || doneRef.current) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    // Sample a sparse grid inside the central 86% area (leaves cute stubborn corner pieces!)
    const w = canvas.width;
    const h = canvas.height;
    const startX = Math.floor(w * 0.07);
    const startY = Math.floor(h * 0.07);
    const sampleW = Math.max(1, Math.floor(w * 0.86));
    const sampleH = Math.max(1, Math.floor(h * 0.86));
    const img = ctx.getImageData(startX, startY, sampleW, sampleH).data;
    const step = 24;
    let total = 0;
    let cleared = 0;
    for (let y = 0; y < sampleH; y += step) {
      for (let x = 0; x < sampleW; x += step) {
        const idx = (y * sampleW + x) * 4 + 3;
        total += 1;
        if (img[idx] < 60) cleared += 1;
      }
    }
    const nextPct = total ? Math.min(100, Math.round((cleared / total) * 100)) : 0;
    setPct(nextPct);
    onProgress?.(nextPct);
    if (nextPct >= WIPE_COMPLETE_PCT && !doneRef.current) {
      doneRef.current = true;
      onComplete?.();
    }
  }, [onComplete, onProgress]);

  const eraseAt = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas || !active || doneRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = canvas.width / Math.max(1, rect.width);
    const x = (clientX - rect.left) * dpr;
    const y = (clientY - rect.top) * dpr;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const brushR = Math.max(38, Math.min(68, rect.width * 0.095)) * dpr;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = brushR * 2;
    ctx.beginPath();
    if (lastPtRef.current) {
      ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.arc(x, y, brushR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    lastPtRef.current = { x, y };

    const now = performance.now();
    if (now - lastTickRef.current > 110) {
      lastTickRef.current = now;
      onWipeTick?.();
    }
    if (now - lastCalcRef.current > 120) {
      lastCalcRef.current = now;
      measureCleared();
    }
  };

  const handlePointerDown = (e) => {
    if (!active) return;
    wipingRef.current = true;
    lastPtRef.current = null;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    eraseAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (!wipingRef.current && e.pointerType !== 'mouse') return;
    if (e.pointerType === 'mouse' && e.buttons === 0 && !wipingRef.current) return;
    eraseAt(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    wipingRef.current = false;
    lastPtRef.current = null;
    measureCleared();
  };

  // Keyboard accessible wipe burst
  const handleQuickWipe = () => {
    const canvas = canvasRef.current;
    if (!canvas || doneRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const stepX = rect.width * 0.25;
    const startY = rect.height * (0.28 + Math.random() * 0.44);
    lastPtRef.current = null;
    eraseAt(rect.left + stepX, rect.top + startY);
    eraseAt(rect.left + rect.width - stepX, rect.top + startY);
    lastPtRef.current = null;
    onWipeTick?.();
    measureCleared();
  };

  return (
    <div className="pp-wipe-wrap">
      <canvas
        ref={canvasRef}
        className="pp-wipe-canvas"
        aria-label="Popcorn-covered screen — swipe across to reveal the star"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />

      <div className="pp-wipe-hud" aria-live="polite">
        <div className="pp-wipe-banner">
          <strong>{pct === 0 ? 'OH NO! POPCORN EVERYWHERE!' : 'WIPE THE SCREEN TO FIND YOUR STAR!'}</strong>
          <span>CLEANING THE BIG SCREEN: {pct}%</span>
        </div>
        <div className="pp-wipe-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <div style={{ width: `${Math.min(100, Math.round((pct / WIPE_COMPLETE_PCT) * 100))}%` }} />
        </div>
        {reducedMotion ? (
          <button type="button" className="pp-btn pp-btn-gold pp-btn-sm" onClick={() => onComplete?.()}>
            Reveal star
          </button>
        ) : (
          <button type="button" className="pp-wipe-kbd-btn" onClick={handleQuickWipe}>
            Tap or swipe to wipe
          </button>
        )}
      </div>
    </div>
  );
}
