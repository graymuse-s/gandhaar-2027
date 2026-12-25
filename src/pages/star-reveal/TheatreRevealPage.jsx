import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Flame, Play, RotateCcw, SkipForward, X } from "lucide-react";
import { useCinemaControls } from "../CinemaControlsContext";
import ProjectorScene3D from "./ProjectorScene3D";
import "./TheatreRevealPage.css";

const DEFAULT_REVEAL_SRC =
    "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1200&auto=format&fit=crop";

// ~3.0 full turns on the crank unleashes the overheat sequence.
const CRANK_TARGET_RAD = Math.PI * 2 * 3.0;
const BUTTON_CRANK_BOOST = 0.058;

const STATUS_MESSAGES = [
    { until: 0.25, text: "GETTING THE REELS READY..." },
    { until: 0.55, text: "STAR POWER LOADING..." },
    { until: 0.82, text: "ALMOST THERE..." },
    { until: 1.01, text: "PLEASE DO NOT STOP NOW!" },
];

function getStatusMessage(progress, phase) {
    if (phase === "overheating") return "OVERHEATING! TOO MUCH STAR POWER!";
    if (phase === "jammed") return "FILM JAMMED! IGNITING...";
    if (phase === "waiting") return "CRANK TO REVEAL";
    const found = STATUS_MESSAGES.find((m) => progress < m.until);
    return found ? found.text : STATUS_MESSAGES[STATUS_MESSAGES.length - 1].text;
}

/** Synthesized Web Audio booth effects — strictly respects global Audio On/Off. */
function createProjectorAudio() {
    let ctx = null;
    let noiseBuffer = null;

    const ensureCtx = () => {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        if (!ctx) {
            ctx = new Ctx();
            const len = Math.floor(ctx.sampleRate * 1.2);
            noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
            const data = noiseBuffer.getChannelData(0);
            for (let i = 0; i < len; i++) {
                data[i] = Math.random() * 2 - 1;
            }
        }
        if (ctx.state === "suspended") {
            ctx.resume().catch(() => {});
        }
        return ctx;
    };

    const tick = (intensity = 0.5) => {
        const c = ensureCtx();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(160 + intensity * 190, now);
        osc.frequency.exponentialRampToValueAtTime(58, now + 0.032);
        g.gain.setValueAtTime(0.055 + intensity * 0.045, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.04);

        if (noiseBuffer) {
            const src = c.createBufferSource();
            src.buffer = noiseBuffer;
            const bp = c.createBiquadFilter();
            bp.type = "bandpass";
            bp.frequency.setValueAtTime(2200 + intensity * 1200, now);
            bp.Q.value = 2.6;
            const ng = c.createGain();
            ng.gain.setValueAtTime(0.025 + intensity * 0.02, now);
            ng.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
            src.connect(bp);
            bp.connect(ng);
            ng.connect(c.destination);
            src.start(now, Math.random() * 0.5, 0.025);
        }
    };

    const overheat = () => {
        const c = ensureCtx();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(125, now);
        osc.frequency.exponentialRampToValueAtTime(560, now + 1.05);
        const lp = c.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(420, now);
        lp.frequency.exponentialRampToValueAtTime(2400, now + 1.05);
        g.gain.setValueAtTime(0.015, now);
        g.gain.linearRampToValueAtTime(0.09, now + 0.9);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.18);
        osc.connect(lp);
        lp.connect(g);
        g.connect(c.destination);
        osc.start(now);
        osc.stop(now + 1.2);
    };

    const jamClank = () => {
        const c = ensureCtx();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.22);
        g.gain.setValueAtTime(0.14, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.26);
    };

    const burnCrackle = () => {
        const c = ensureCtx();
        if (!c || !noiseBuffer) return;
        const now = c.currentTime;
        const src = c.createBufferSource();
        src.buffer = noiseBuffer;
        src.loop = true;
        const bp = c.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(1600, now);
        bp.frequency.exponentialRampToValueAtTime(4200, now + 0.9);
        bp.Q.value = 1.4;
        const g = c.createGain();
        g.gain.setValueAtTime(0.01, now);
        g.gain.linearRampToValueAtTime(0.11, now + 0.22);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
        src.connect(bp);
        bp.connect(g);
        g.connect(c.destination);
        src.start(now);
        src.stop(now + 1.3);

        // Random sharp acetate pops
        for (let i = 0; i < 8; i++) {
            const t = now + 0.08 + i * 0.12 + Math.random() * 0.06;
            const pop = c.createBufferSource();
            pop.buffer = noiseBuffer;
            const pg = c.createGain();
            pg.gain.setValueAtTime(0.075 * (0.6 + Math.random() * 0.5), t);
            pg.gain.exponentialRampToValueAtTime(0.001, t + 0.025);
            pop.connect(pg);
            pg.connect(c.destination);
            pop.start(t, Math.random() * 0.5, 0.03);
        }
    };

    const revealBoom = () => {
        const c = ensureCtx();
        if (!c) return;
        const now = c.currentTime;
        // Deep cinema sub impact
        const sub = c.createOscillator();
        const sg = c.createGain();
        sub.type = "sine";
        sub.frequency.setValueAtTime(128, now);
        sub.frequency.exponentialRampToValueAtTime(34, now + 0.9);
        sg.gain.setValueAtTime(0.26, now);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
        sub.connect(sg);
        sg.connect(c.destination);
        sub.start(now);
        sub.stop(now + 1.05);

        // Warm theatrical shimmer chord
        [261.63, 329.63, 392.0, 523.25, 659.25].forEach((freq, idx) => {
            const osc = c.createOscillator();
            const g = c.createGain();
            osc.type = "triangle";
            const t = now + 0.04 + idx * 0.045;
            osc.frequency.setValueAtTime(freq, t);
            g.gain.setValueAtTime(0.001, t);
            g.gain.linearRampToValueAtTime(0.085, t + 0.06);
            g.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
            osc.connect(g);
            g.connect(c.destination);
            osc.start(t);
            osc.stop(t + 1.65);
        });
    };

    const close = () => {
        if (ctx) {
            ctx.close().catch(() => {});
            ctx = null;
            noiseBuffer = null;
        }
    };

    return { tick, overheat, jamClank, burnCrackle, revealBoom, close };
}

/** Multi-harmonic organic radius noise so the film burn looks like real melted celluloid. */
function organicRadius(baseR, theta, seed) {
    const wobble =
        Math.sin(theta * 5 + seed * 1.9) * 0.085 +
        Math.cos(theta * 9 - seed * 3.1) * 0.055 +
        Math.sin(theta * 14 + seed * 5.2) * 0.032 +
        Math.cos(theta * 21 - seed * 2.4) * 0.018;
    return baseR * (1 + wobble);
}

/** Full-viewport canvas film burn portal that consumes the entire website UI. */
function FilmBurnRevealOverlay({
    revealSrc,
    starName,
    starRole,
    isAudioMuted,
    audioRef,
    onClose,
    onReplay,
    onBurnDone,
}) {
    const canvasRef = useRef(null);
    const [burnComplete, setBurnComplete] = useState(false);

    useEffect(() => {
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = prevOverflow;
        };
    }, []);

    useEffect(() => {
        const onKey = (ev) => {
            if (ev.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return undefined;

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduced) {
            onBurnDone?.();
            const raf = window.requestAnimationFrame(() => setBurnComplete(true));
            return () => window.cancelAnimationFrame(raf);
        }

        const ctx = canvas.getContext("2d");
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        let width = window.innerWidth;
        let height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const maxDist = Math.hypot(width, height) * 0.68;
        const durationMs = 1380;
        const startTime = performance.now();
        let rafId = null;
        let revealPlayed = false;

        if (!isAudioMuted) {
            audioRef.current?.burnCrackle();
        }

        const sparks = Array.from({ length: 42 }, () => ({
            angle: Math.random() * Math.PI * 2,
            speed: 0.4 + Math.random() * 1.15,
            size: 1.5 + Math.random() * 3.2,
            offset: (Math.random() - 0.5) * 18,
            life: 0.35 + Math.random() * 0.65,
        }));

        const buildContour = (baseR, seed) => {
            const steps = 96;
            ctx.beginPath();
            for (let i = 0; i <= steps; i++) {
                const theta = (i / steps) * Math.PI * 2;
                const r = Math.max(0, organicRadius(baseR, theta, seed));
                const x = width / 2 + Math.cos(theta) * r;
                const y = height / 2 + Math.sin(theta) * r;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
        };

        const render = (now) => {
            const rawT = Math.min(1, (now - startTime) / durationMs);
            // Slow ember ignition -> rapid tearing spread -> full consumption
            const eased = rawT < 0.25 ? rawT * rawT * 1.4 : 0.0875 + Math.pow((rawT - 0.25) / 0.75, 2.05) * 0.9125;
            const radius = 14 + eased * maxDist;
            const seed = 2.4 + rawT * 3.4;

            ctx.globalCompositeOperation = "source-over";
            ctx.clearRect(0, 0, width, height);

            // Unburned vintage dark celluloid layer covering the entire website viewport
            const bgGrad = ctx.createRadialGradient(
                width / 2,
                height / 2,
                radius * 0.4,
                width / 2,
                height / 2,
                Math.max(width, height) * 0.8
            );
            bgGrad.addColorStop(0, "#1c0e0c");
            bgGrad.addColorStop(0.55, "#0f0708");
            bgGrad.addColorStop(1, "#050203");
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, width, height);

            // Subtle film sprocket hints along left & right edges of unburned celluloid
            ctx.fillStyle = "rgba(243, 230, 200, 0.08)";
            for (let y = 16; y < height; y += 54) {
                ctx.fillRect(10, y, 16, 28);
                ctx.fillRect(width - 26, y, 16, 28);
            }

            // Outer blistered soot/char ring
            buildContour(radius + 32, seed + 0.5);
            ctx.fillStyle = "rgba(42, 14, 8, 0.92)";
            ctx.fill();

            // Molten crimson-orange ember rim
            buildContour(radius + 15, seed + 0.2);
            const rimGrad = ctx.createRadialGradient(
                width / 2,
                height / 2,
                Math.max(1, radius - 6),
                width / 2,
                height / 2,
                radius + 26
            );
            rimGrad.addColorStop(0, "#fff8d6");
            rimGrad.addColorStop(0.32, "#ffae24");
            rimGrad.addColorStop(0.68, "#d13212");
            rimGrad.addColorStop(1, "#2b0c06");
            ctx.fillStyle = rimGrad;
            ctx.fill();

            // Punch out the organic melted hole so the star photograph shines behind it
            ctx.globalCompositeOperation = "destination-out";
            buildContour(radius, seed);
            ctx.fillStyle = "#000";
            ctx.fill();

            // Glowing sparks flying off the burning rim
            ctx.globalCompositeOperation = "screen";
            sparks.forEach((sp) => {
                const sr = radius + sp.offset + rawT * 95 * sp.speed;
                const sx = width / 2 + Math.cos(sp.angle + rawT * 0.4) * sr;
                const sy = height / 2 + Math.sin(sp.angle + rawT * 0.4) * sr;
                const alpha = Math.max(0, (1 - rawT * 0.92) * sp.life);
                ctx.fillStyle = `rgba(255, 212, 112, ${alpha.toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(sx, sy, sp.size, 0, Math.PI * 2);
                ctx.fill();
            });

            if (rawT > 0.72 && !revealPlayed) {
                revealPlayed = true;
                if (!isAudioMuted) {
                    audioRef.current?.revealBoom();
                }
            }

            if (rawT < 1) {
                rafId = window.requestAnimationFrame(render);
            } else {
                setBurnComplete(true);
                onBurnDone?.();
            }
        };

        const handleResize = () => {
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        window.addEventListener("resize", handleResize);
        rafId = window.requestAnimationFrame(render);

        return () => {
            if (rafId) window.cancelAnimationFrame(rafId);
            window.removeEventListener("resize", handleResize);
        };
    }, [isAudioMuted, audioRef, onBurnDone]);

    return createPortal(
        <div
            className={`pj-burn-portal${burnComplete ? " is-complete" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-label={`${starName} reveal`}
        >
            {/* Full-viewport star photograph behind the burning film layer */}
            <div className="pj-reveal-backdrop">
                <img className="pj-reveal-photo" src={revealSrc} alt={starName} />
                <div className="pj-reveal-vignette" aria-hidden="true" />
                <div className="pj-reveal-glow" aria-hidden="true" />
                <div className="pj-reveal-embers" aria-hidden="true">
                    {Array.from({ length: 18 }).map((_, i) => (
                        <span
                            key={i}
                            className="pj-ember-dot"
                            style={{
                                left: `${6 + ((i * 17) % 88)}%`,
                                animationDelay: `${(i % 7) * 0.45}s`,
                                animationDuration: `${4.2 + (i % 4) * 1.1}s`,
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* Celebratory film-title reveal typography */}
            <div className={`pj-reveal-content${burnComplete ? " is-visible" : ""}`}>
                <span className="pj-reveal-kicker">★ GANDHAAR 2027 PRESENTS ★</span>
                <h2 className="pj-reveal-name">{starName}</h2>
                {starRole && <p className="pj-reveal-role">{starRole}</p>}
                <div className="pj-reveal-rule" aria-hidden="true" />

                <div className="pj-reveal-actions">
                    <button type="button" className="pj-btn pj-btn-gold" onClick={onReplay}>
                        <RotateCcw size={16} aria-hidden="true" />
                        Replay
                    </button>
                    <button type="button" className="pj-btn pj-btn-ghost" onClick={onClose}>
                        <X size={16} aria-hidden="true" />
                        Return to Site
                    </button>
                </div>
            </div>

            {/* Organic canvas film-burn overlay */}
            {!burnComplete && (
                <canvas ref={canvasRef} className="pj-burn-canvas" aria-hidden="true" />
            )}
        </div>,
        document.body
    );
}

export default function TheatreRevealPage({
    revealSrc = DEFAULT_REVEAL_SRC,
    starName = "THE STAR REVEAL",
    starRole = "Gandhaar 2027 · Special Screening",
}) {
    const { isAudioMuted } = useCinemaControls();
    const audioMutedRef = useRef(isAudioMuted);
    useEffect(() => {
        audioMutedRef.current = isAudioMuted;
    }, [isAudioMuted]);

    const audioRef = useRef(null);
    useEffect(() => {
        audioRef.current = createProjectorAudio();
        return () => {
            audioRef.current?.close();
            audioRef.current = null;
        };
    }, []);

    // waiting | cranking | overheating | jammed | burning | revealed
    const [phase, setPhase] = useState("waiting");
    const [progress, setProgress] = useState(0);
    const [isGrabbing, setIsGrabbing] = useState(false);
    const [portalOpen, setPortalOpen] = useState(false);

    const crankHubRef = useRef(null);

    const simRef = useRef({
        angle: 0,
        vel: 0,
        progress: 0,
        stripOffset: 0,
        lastTickAt: 0,
        lastAnglePointer: null,
        lastLinearX: null,
        pointerId: null,
        buttonHeld: false,
        triggeredOverheat: false,
    });
    const phaseRef = useRef(phase);
    useEffect(() => {
        phaseRef.current = phase;
    }, [phase]);
    const timersRef = useRef([]);

    const clearAllTimers = useCallback(() => {
        timersRef.current.forEach((id) => window.clearTimeout(id));
        timersRef.current = [];
    }, []);

    const schedule = useCallback((fn, ms) => {
        const id = window.setTimeout(fn, ms);
        timersRef.current.push(id);
        return id;
    }, []);

    useEffect(() => {
        return () => {
            clearAllTimers();
        };
    }, [clearAllTimers]);

    const triggerOverheatSequence = useCallback(() => {
        const s = simRef.current;
        if (s.triggeredOverheat) return;
        s.triggeredOverheat = true;
        s.buttonHeld = false;
        s.pointerId = null;
        setIsGrabbing(false);

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setPortalOpen(true);
            setPhase("revealed");
            return;
        }

        setPhase("overheating");
        if (!audioMutedRef.current) {
            audioRef.current?.overheat();
        }

        // Runaway overheat -> abrupt film jam -> ignite full-viewport film burn
        schedule(() => {
            setPhase("jammed");
            s.vel = 0;
            if (!audioMutedRef.current) {
                audioRef.current?.jamClank();
            }
        }, 1250);

        schedule(() => {
            setPhase("burning");
            setPortalOpen(true);
        }, 1950);
    }, [schedule]);

    const addCrankDelta = useCallback(
        (deltaRad) => {
            if (phaseRef.current !== "waiting" && phaseRef.current !== "cranking") return;
            const s = simRef.current;
            const abs = Math.abs(deltaRad);
            if (abs < 0.004) return;

            if (phaseRef.current === "waiting") {
                setPhase("cranking");
            }

            // Reward both clockwise and enthusiastic counter-clockwise cranking.
            s.angle += deltaRad;
            s.vel = Math.min(18, Math.max(s.vel * 0.65, abs * 22));
            s.progress = Math.min(1, s.progress + abs / CRANK_TARGET_RAD);
            s.stripOffset += abs * 18;
            setProgress(s.progress);

            const now = performance.now();
            const minGap = Math.max(48, 170 - s.progress * 110);
            if (!audioMutedRef.current && now - s.lastTickAt > minGap) {
                s.lastTickAt = now;
                audioRef.current?.tick(s.progress);
            }

            if (s.progress >= 1) {
                triggerOverheatSequence();
            }
        },
        [triggerOverheatSequence]
    );

    // Smooth inertia loop for spinning reels, runaway overheat, and hold-to-crank fallback.
    useEffect(() => {
        let rafId = null;
        let last = performance.now();

        const loop = (now) => {
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            const s = simRef.current;
            const p = phaseRef.current;

            if (p === "overheating") {
                s.angle += dt * 24;
                s.stripOffset += dt * 420;
            } else if (p === "cranking" || p === "waiting") {
                if (s.buttonHeld) {
                    addCrankDelta(BUTTON_CRANK_BOOST * dt * 60 * 0.35);
                } else if (s.vel > 0.04) {
                    s.angle += s.vel * dt * 0.45;
                    s.stripOffset += s.vel * dt * 16;
                    s.vel *= Math.pow(0.14, dt);
                } else if (s.vel !== 0) {
                    s.vel = 0;
                }
            }

            rafId = window.requestAnimationFrame(loop);
        };

        rafId = window.requestAnimationFrame(loop);
        return () => {
            if (rafId) window.cancelAnimationFrame(rafId);
        };
    }, [addCrankDelta]);

    const handleCrankPointerDown = (ev) => {
        if (phase !== "waiting" && phase !== "cranking") return;
        if (ev.pointerType === "mouse" && ev.button !== 0) return;
        ev.preventDefault();
        const hub = crankHubRef.current?.getBoundingClientRect();
        if (!hub) return;
        const cx = hub.left + hub.width / 2;
        const cy = hub.top + hub.height / 2;
        simRef.current.pointerId = ev.pointerId;
        simRef.current.lastAnglePointer = Math.atan2(ev.clientY - cy, ev.clientX - cx);
        simRef.current.lastLinearX = ev.clientX;
        setIsGrabbing(true);
        ev.currentTarget.setPointerCapture?.(ev.pointerId);
    };

    const handleCrankPointerMove = (ev) => {
        const s = simRef.current;
        if (s.pointerId !== ev.pointerId) return;
        const hub = crankHubRef.current?.getBoundingClientRect();
        if (!hub) return;
        const cx = hub.left + hub.width / 2;
        const cy = hub.top + hub.height / 2;
        const ang = Math.atan2(ev.clientY - cy, ev.clientX - cx);
        let dAng = ang - s.lastAnglePointer;
        if (dAng > Math.PI) dAng -= Math.PI * 2;
        if (dAng < -Math.PI) dAng += Math.PI * 2;

        // Also support comfortable linear swipes on touchscreens.
        const dist = Math.hypot(ev.clientX - cx, ev.clientY - cy);
        const linearDelta = (ev.clientX - s.lastLinearX) * 0.018;
        s.lastAnglePointer = ang;
        s.lastLinearX = ev.clientX;

        const applied = dist < 24 ? linearDelta : dAng;
        addCrankDelta(applied);
    };

    const handleCrankPointerUp = (ev) => {
        const s = simRef.current;
        if (s.pointerId !== ev.pointerId) return;
        if (ev.currentTarget.hasPointerCapture?.(ev.pointerId)) {
            ev.currentTarget.releasePointerCapture(ev.pointerId);
        }
        s.pointerId = null;
        s.lastAnglePointer = null;
        s.lastLinearX = null;
        setIsGrabbing(false);
    };

    const handleSkip = useCallback(() => {
        clearAllTimers();
        simRef.current.buttonHeld = false;
        setIsGrabbing(false);
        setProgress(1);
        setPhase("revealed");
        setPortalOpen(true);
    }, [clearAllTimers]);

    const handleReplay = useCallback(() => {
        clearAllTimers();
        simRef.current = {
            angle: 0,
            vel: 0,
            progress: 0,
            stripOffset: 0,
            lastTickAt: 0,
            lastAnglePointer: null,
            lastLinearX: null,
            pointerId: null,
            buttonHeld: false,
            triggeredOverheat: false,
        };
        setPortalOpen(false);
        setProgress(0);
        setIsGrabbing(false);
        setPhase("waiting");
    }, [clearAllTimers]);

    const handleClosePortal = useCallback(() => {
        setPortalOpen(false);
        setPhase("revealed");
    }, []);

    const handleBurnDone = useCallback(() => {
        setPhase("revealed");
    }, []);

    const handlePedalDown = () => {
        if (phase !== "waiting" && phase !== "cranking") return;
        simRef.current.buttonHeld = true;
        addCrankDelta(0.28);
    };
    const handlePedalUp = () => {
        simRef.current.buttonHeld = false;
    };

    const statusText = getStatusMessage(progress, phase);
    const pct = Math.round(progress * 100);
    const beamStrength = phase === "overheating" ? 1 : phase === "jammed" ? 0.55 : 0.25 + progress * 0.72;
    const isRevealedInline = phase === "revealed" && !portalOpen;

    return (
        <div
            className={`theatre-reveal-page pj-stage phase-${phase}`}
            style={{
                "--pj-progress": progress.toFixed(3),
                "--pj-beam": beamStrength.toFixed(3),
            }}
        >
            {/* Top-right Skip / Replay controls */}
            <div className="pj-controls-bar">
                {phase !== "revealed" && (
                    <button type="button" className="pj-chip-btn" onClick={handleSkip}>
                        <SkipForward size={14} aria-hidden="true" />
                        Skip Intro
                    </button>
                )}
                {isRevealedInline && (
                    <button type="button" className="pj-chip-btn pj-chip-gold" onClick={handleReplay}>
                        <RotateCcw size={14} aria-hidden="true" />
                        Replay
                    </button>
                )}
            </div>

            {isRevealedInline ? (
                /* Inline revealed showcase after closing the full-viewport burn portal */
                <div className="pj-inline-revealed">
                    <img className="pj-inline-photo" src={revealSrc} alt={starName} />
                    <div className="pj-inline-scrim" aria-hidden="true" />
                    <div className="pj-inline-copy">
                        <span className="pj-reveal-kicker">★ GANDHAAR 2027 PRESENTS ★</span>
                        <h3 className="pj-inline-name">{starName}</h3>
                        {starRole && <p className="pj-inline-role">{starRole}</p>}
                        <div className="pj-inline-actions">
                            <button
                                type="button"
                                className="pj-btn pj-btn-gold"
                                onClick={() => setPortalOpen(true)}
                            >
                                <Play size={15} aria-hidden="true" />
                                View Fullscreen
                            </button>
                            <button
                                type="button"
                                className="pj-btn pj-btn-ghost"
                                onClick={handleReplay}
                            >
                                <RotateCcw size={15} aria-hidden="true" />
                                Replay Reveal
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                /* Interactive 3D Three.js Projector Booth */
                <div className="pj-booth pj-booth-3d">
                    <ProjectorScene3D
                        simRef={simRef}
                        phaseRef={phaseRef}
                        revealSrc={revealSrc}
                        crankHubElRef={crankHubRef}
                    />

                    {/* Dynamic circular hit target synced straight to the 3D crank hub */}
                    <div
                        ref={crankHubRef}
                        className={`pj-crank-hit pj-crank-hit-3d${isGrabbing ? " is-grabbing" : ""}${phase === "waiting" ? " is-inviting" : ""}`}
                        onPointerDown={handleCrankPointerDown}
                        onPointerMove={handleCrankPointerMove}
                        onPointerUp={handleCrankPointerUp}
                        onPointerCancel={handleCrankPointerUp}
                        role="slider"
                        aria-label="Crank the 3D projector handle to reveal the star"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={pct}
                        tabIndex={0}
                        onKeyDown={(ev) => {
                            if (ev.key === " " || ev.key === "Enter" || ev.key === "ArrowRight" || ev.key === "ArrowUp") {
                                ev.preventDefault();
                                addCrankDelta(0.42);
                            }
                        }}
                    />

                    {/* Top Header Typography */}
                    <header className="pj-header">
                        <span className="pj-eyebrow">GANDHAAR TALKIES PRESENTS</span>
                        <h3 className="pj-headline">THE STAR IS ON THE OTHER SIDE.</h3>
                    </header>

                    {/* Bottom Status, Progress Gauge & Accessible Crank Pedal */}
                    <div className="pj-hud">
                        <p className={`pj-status${phase === "overheating" ? " is-alert" : ""}`}>
                            {phase === "overheating" && <Flame size={16} aria-hidden="true" />}
                            {statusText}
                        </p>

                        <div className="pj-gauge" aria-hidden="true">
                            <div
                                className={`pj-gauge-fill${phase === "overheating" || phase === "jammed" ? " is-critical" : ""}`}
                                style={{ width: `${pct}%` }}
                            />
                        </div>

                        <div className="pj-hud-actions">
                            <button
                                type="button"
                                className="pj-btn pj-btn-gold pj-crank-btn"
                                disabled={phase === "overheating" || phase === "jammed" || phase === "burning"}
                                onPointerDown={handlePedalDown}
                                onPointerUp={handlePedalUp}
                                onPointerLeave={handlePedalUp}
                                onPointerCancel={handlePedalUp}
                                onClick={() => addCrankDelta(0.45)}
                            >
                                <RotateCcw size={15} aria-hidden="true" />
                                {phase === "waiting" ? "Drag Crank or Hold Here" : `Keep Cranking (${pct}%)`}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* FULL-VIEWPORT Film Burn + Star Reveal Portal */}
            {portalOpen && (
                <FilmBurnRevealOverlay
                    revealSrc={revealSrc}
                    starName={starName}
                    starRole={starRole}
                    isAudioMuted={isAudioMuted}
                    audioRef={audioRef}
                    onClose={handleClosePortal}
                    onReplay={handleReplay}
                    onBurnDone={handleBurnDone}
                />
            )}
        </div>
    );
}
