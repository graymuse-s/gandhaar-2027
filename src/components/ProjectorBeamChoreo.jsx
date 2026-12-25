import React, { useEffect, useRef, useState } from 'react';
import { useCinemaControls } from '../pages/CinemaControlsContext';

export const LENS_RATIO_X = 0.78;
export const LENS_RATIO_Y = 0.56;
export const SHOW_LENS_RETICLE = false;

export const SPIN_SPEED_MULTIPLIER = 2.1;
export const CONVERGE_END_ALPHA_SCALE = 0.28;
export const RESTING_BEAM_ALPHA_SCALE = 0.18;
export const UNIFORM_SPIN = true;
export const LOCK_HOLD_AT_END = true;
export const PLAY_FLOURISH_ONCE_PER_TRIGGER = true;

const CONES = [
    { baseDeg: -45, dir: 1, spinDeg: 360, spreadDeg: 18, alpha: 0.42 },
    { baseDeg: 25, dir: -1, spinDeg: 360, spreadDeg: 16, alpha: 0.36 },
    { baseDeg: -95, dir: 1, spinDeg: 360, spreadDeg: 15, alpha: 0.32 },
    { baseDeg: 68, dir: -1, spinDeg: 360, spreadDeg: 17, alpha: 0.34 },
    { baseDeg: 5, dir: 1, spinDeg: 360, spreadDeg: 20, alpha: 0.38 },
];

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smoothstep = (e0, e1, x) => {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
};
const shortestAngleDiff = (fromDeg, toDeg) => ((toDeg - fromDeg + 540) % 360) - 180;

export default function ProjectorBeamChoreo({
    active = true,
    isLoading = false,
    triggerKey = 0,
    lensAngleDeg = -9,
    lensRatioX = LENS_RATIO_X,
    lensRatioY = LENS_RATIO_Y,
    originOffsetY = 165,
    cycleDurationMs = 5400,
    showReticle = SHOW_LENS_RETICLE,
    spinSpeedMultiplier = SPIN_SPEED_MULTIPLIER,
    convergeEndAlphaScale = CONVERGE_END_ALPHA_SCALE,
    restingAlphaScale = RESTING_BEAM_ALPHA_SCALE,
    uniformSpin = UNIFORM_SPIN,
    lockHoldAtEnd = LOCK_HOLD_AT_END,
    flourishOncePerTrigger = PLAY_FLOURISH_ONCE_PER_TRIGGER,
    onConvergence,
}) {
    const canvasRef = useRef(null);
    const runStartRef = useRef(null);
    const isSettledRef = useRef(false);
    const lastPlayedTriggerRef = useRef(0);
    const [eventBeamsEnabled, setEventBeamsEnabled] = useState(() =>
        window.__GANDHAAR_BEAMS_ENABLED__ !== false
    );

    useEffect(() => {
        const onBeamsToggle = (e) => {
            if (typeof e.detail?.enabled === 'boolean') {
                setEventBeamsEnabled(e.detail.enabled);
            }
        };
        window.addEventListener('gandhaar:beams-toggle', onBeamsToggle);
        return () => window.removeEventListener('gandhaar:beams-toggle', onBeamsToggle);
    }, []);

    const beamsActive = Boolean(active && eventBeamsEnabled);

    useEffect(() => {
        if (triggerKey > 0) {
            runStartRef.current = performance.now();
            isSettledRef.current = false;
            if (!flourishOncePerTrigger) {
                lastPlayedTriggerRef.current = 0;
            }
        }
    }, [triggerKey, flourishOncePerTrigger]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return undefined;
        const ctx = canvas.getContext('2d');
        if (!ctx) return undefined;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let rafId = 0;

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const w = window.innerWidth;
            const h = window.innerHeight;
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
            canvas.style.width = `${w}px`;
            canvas.style.height = `${h}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        resize();
        window.addEventListener('resize', resize);

        const drawCone = (originX, originY, length, angleDeg, halfSpreadDeg, alpha) => {
            const rad = (angleDeg * Math.PI) / 180;
            const s1 = ((angleDeg - halfSpreadDeg) * Math.PI) / 180;
            const s2 = ((angleDeg + halfSpreadDeg) * Math.PI) / 180;

            const x1 = originX + Math.cos(s1) * length;
            const y1 = originY + Math.sin(s1) * length;
            const x2 = originX + Math.cos(s2) * length;
            const y2 = originY + Math.sin(s2) * length;
            const endX = originX + Math.cos(rad) * length;
            const endY = originY + Math.sin(rad) * length;

            const grad = ctx.createLinearGradient(originX, originY, endX, endY);
            grad.addColorStop(0, `rgba(255, 224, 148, ${Math.min(1, alpha)})`);
            grad.addColorStop(0.5, `rgba(255, 190, 85, ${alpha * 0.45})`);
            grad.addColorStop(1, 'rgba(255, 190, 85, 0)');

            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(originX, originY);
            ctx.lineTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        };

        const drawReticle = (x, y) => {
            ctx.save();
            ctx.strokeStyle = 'rgba(255, 224, 148, 0.92)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(x, y, 9, 0, Math.PI * 2);
            ctx.moveTo(x - 15, y);
            ctx.lineTo(x + 15, y);
            ctx.moveTo(x, y - 15);
            ctx.lineTo(x, y + 15);
            ctx.stroke();
            ctx.restore();
        };

        const getOrigin = (w, h) => {
            const lensEl = document.querySelector('.gandhaar-projector-lens');
            if (lensEl) {
                const rect = lensEl.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0) {
                    return {
                        originX: rect.left + rect.width * lensRatioX,
                        originY: rect.top + rect.height * lensRatioY,
                    };
                }
            }

            const sidebarEl = document.querySelector('.gandhaar-sidebar');
            const sidebarRight = sidebarEl ? sidebarEl.getBoundingClientRect().right : 200;
            return {
                originX: Math.max(0, sidebarRight - 14),
                originY: Math.min(h * 0.36, Math.max(96, originOffsetY)),
            };
        };

        const render = (now) => {
            const w = window.innerWidth;
            const h = window.innerHeight;
            ctx.clearRect(0, 0, w, h);

            if (!beamsActive) {
                rafId = requestAnimationFrame(render);
                return;
            }

            const { originX, originY } = getOrigin(w, h);
            if (showReticle) {
                drawReticle(originX, originY);
            }

            if (runStartRef.current === null) {
                rafId = requestAnimationFrame(render);
                return;
            }

            const speed = (isLoading ? 1.35 : 1) * spinSpeedMultiplier;
            const elapsed = (now - runStartRef.current) * speed;

            let phase;
            let settled = isSettledRef.current;

            if (reducedMotion) {
                phase = 1;
                settled = true;
            } else if (!isLoading && elapsed >= cycleDurationMs) {
                if (lockHoldAtEnd) {
                    phase = 1;
                    settled = true;
                    isSettledRef.current = true;
                } else {
                    runStartRef.current = null;
                    rafId = requestAnimationFrame(render);
                    return;
                }
            } else {
                phase = (elapsed % cycleDurationMs) / cycleDurationMs;
            }

            const spinEnd = 0.72;
            const rawSpin = clamp01(phase / spinEnd);
            const spinProgress = uniformSpin ? rawSpin : smoothstep(0, 1, rawSpin);
            const lockBlend = smoothstep(0.72, 0.9, phase);

            if (phase >= 0.72 && triggerKey > 0 && lastPlayedTriggerRef.current !== triggerKey) {
                lastPlayedTriggerRef.current = triggerKey;
                onConvergence?.();
            }

            const length = Math.max(w, h) * 1.45;
            const convergeDim = 1 - (1 - convergeEndAlphaScale) * lockBlend;
            const brightnessScale = settled ? restingAlphaScale : convergeDim;

            CONES.forEach((cone) => {
                const sweptDeg = cone.baseDeg + cone.dir * cone.spinDeg * spinProgress;
                const delta = shortestAngleDiff(sweptDeg, lensAngleDeg);
                const angleDeg = sweptDeg + delta * lockBlend;
                const spreadDeg = cone.spreadDeg * (1.18 - 0.25 * lockBlend);
                const alpha = cone.alpha * (0.72 + 0.42 * lockBlend) * brightnessScale;

                drawCone(originX, originY, length, angleDeg, spreadDeg, alpha);
            });

            rafId = requestAnimationFrame(render);
        };

        rafId = requestAnimationFrame(render);
        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resize);
        };
    }, [
        beamsActive,
        isLoading,
        triggerKey,
        lensAngleDeg,
        lensRatioX,
        lensRatioY,
        originOffsetY,
        cycleDurationMs,
        showReticle,
        spinSpeedMultiplier,
        convergeEndAlphaScale,
        restingAlphaScale,
        uniformSpin,
        lockHoldAtEnd,
        onConvergence,
    ]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{
                position: 'fixed',
                inset: 0,
                pointerEvents: 'none',
                filter: 'blur(5px)',
                zIndex: 60,
                opacity: beamsActive ? 1 : 0,
                transition: 'opacity 0.2s ease',
            }}
        />
    );
}

export function CinemaHudControls(props) {
    const ctx = useCinemaControls();

    const isAudioMuted = props.isAudioMuted ?? ctx.isAudioMuted;
    const beamsEnabled = props.beamsEnabled ?? ctx.beamsEnabled;
    const onToggleAudio = props.onToggleAudio ?? ctx.toggleAudio;
    const onToggleBeams = props.onToggleBeams ?? ctx.toggleBeams;

    return (
        <div className="cinema-hud-controls" role="group" aria-label="Projector controls">
            <button
                type="button"
                onClick={onToggleAudio}
                className="cinema-hud-btn"
                aria-pressed={isAudioMuted}
                title={isAudioMuted ? 'Unmute Projector Audio' : 'Mute Projector Audio'}
            >
                <span className="cinema-hud-icon" aria-hidden="true">
                    {isAudioMuted ? '🔇' : '🔊'}
                </span>
                <span className="cinema-hud-label">
                    {isAudioMuted ? 'Audio Off' : 'Audio On'}
                </span>
            </button>
            <button
                type="button"
                onClick={onToggleBeams}
                className="cinema-hud-btn"
                aria-pressed={!beamsEnabled}
                title={beamsEnabled ? 'Turn Off Projector Beams' : 'Turn On Projector Beams'}
            >
                <span className="cinema-hud-icon" aria-hidden="true">📽️</span>
                <span className="cinema-hud-label">
                    {beamsEnabled ? 'Beams On' : 'Beams Off'}
                </span>
            </button>
        </div>
    );
}