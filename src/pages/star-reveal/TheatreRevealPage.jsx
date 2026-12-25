import { useCallback, useEffect, useRef, useState } from "react";
import { Bomb, RotateCcw, SkipForward, Sparkles } from "lucide-react";
import { useCinemaControls } from "../CinemaControlsContext";
import HoardingScene3D from "./HoardingScene3D";
import { PAINT_LAYERS } from "./paintLayers";
import "./TheatreRevealPage.css";

const DEFAULT_REVEAL_SRC =
    "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1200&auto=format&fit=crop";

const LAYER_SNAP_PCT = 76;

const LAYER_QUIPS = [
    "NICE SHADOWS, BOSS! NOW IT HAS DRAMA!",
    "CRIMSON POP! PURE BOLLYWOOD!",
    "SAFFRON MAGIC! IT'S TAKING SHAPE!",
    "GOLD HIGHLIGHTS! WAIT… HOLD EVERYTHING!",
];

/** Synthesized brush pops, splash bombs, clatter & celebratory reveal fanfare (Audio On only). */
function createPainterAudio() {
    let ctx = null;
    let noiseBuffer = null;

    const ensureCtx = () => {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        if (!ctx) {
            ctx = new Ctx();
            const len = Math.floor(ctx.sampleRate * 1.1);
            noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
            const d = noiseBuffer.getChannelData(0);
            for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        }
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
        return ctx;
    };

    const splashPop = (pitch = 0.5) => {
        const c = ensureCtx();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(180 + pitch * 260, now);
        osc.frequency.exponentialRampToValueAtTime(75, now + 0.09);
        g.gain.setValueAtTime(0.065, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.12);

        if (noiseBuffer) {
            const s = c.createBufferSource();
            s.buffer = noiseBuffer;
            const bp = c.createBiquadFilter();
            bp.type = "bandpass";
            bp.frequency.setValueAtTime(1500 + pitch * 800, now);
            const ng = c.createGain();
            ng.gain.setValueAtTime(0.03, now);
            ng.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            s.connect(bp);
            bp.connect(ng);
            ng.connect(c.destination);
            s.start(now, Math.random() * 0.4, 0.09);
        }
    };

    const layerDing = (layerIdx) => {
        const c = ensureCtx();
        if (!c) return;
        const now = c.currentTime;
        const notes = [329.63, 392.0, 493.88, 587.33];
        const f = notes[layerIdx % notes.length];
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.09, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.45);
    };

    const oops = () => {
        const c = ensureCtx();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(98, now + 0.16);
        g.gain.setValueAtTime(0.055, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.19);
    };

    const revealFanfare = () => {
        const c = ensureCtx();
        if (!c) return;
        const now = c.currentTime;
        [293.66, 369.99, 440.0, 587.33, 739.99].forEach((f, i) => {
            const osc = c.createOscillator();
            const g = c.createGain();
            osc.type = "triangle";
            const t = now + i * 0.06;
            osc.frequency.setValueAtTime(f, t);
            g.gain.setValueAtTime(0.001, t);
            g.gain.linearRampToValueAtTime(0.085, t + 0.05);
            g.gain.exponentialRampToValueAtTime(0.001, t + 1.5);
            osc.connect(g);
            g.connect(c.destination);
            osc.start(t);
            osc.stop(t + 1.55);
        });
    };

    const close = () => {
        if (ctx) {
            ctx.close().catch(() => {});
            ctx = null;
            noiseBuffer = null;
        }
    };

    return { splashPop, layerDing, oops, revealFanfare, close };
}

/** Charming animated Bollywood hoarding painter SVG character. */
function PainterCharacter({ mood, activeColor }) {
    const isThumbsUp = mood === "proud";
    const isAnnoyed = mood === "annoyed";
    const isCheering = mood === "cheer" || mood === "frantic";
    const isIdle = mood === "idle";

    return (
        <svg className={`hp3-painter mood-${mood}`} viewBox="0 0 110 150" aria-hidden="true">
            <g transform="translate(18, 92)">
                <rect x="0" y="6" width="18" height="20" rx="3" fill="#c9c2b2" stroke="#1b0c09" strokeWidth="2" />
                <ellipse cx="9" cy="6" rx="9" ry="3.5" fill={activeColor} stroke="#1b0c09" strokeWidth="1.5" />
            </g>
            <rect x="37" y="108" width="14" height="30" rx="5" fill="#2c3e50" stroke="#180d0b" strokeWidth="2" />
            <rect x="59" y="108" width="14" height="30" rx="5" fill="#2c3e50" stroke="#180d0b" strokeWidth="2" />
            <ellipse cx="42" cy="140" rx="10" ry="5" fill="#5e3219" stroke="#180d0b" strokeWidth="1.8" />
            <ellipse cx="68" cy="140" rx="10" ry="5" fill="#5e3219" stroke="#180d0b" strokeWidth="1.8" />
            <rect x="32" y="62" width="46" height="50" rx="12" fill="#f6e7c1" stroke="#180d0b" strokeWidth="2.2" />
            <path d="M36 74 L74 74 L76 112 L34 112 Z" fill="#138a82" stroke="#180d0b" strokeWidth="2" />
            <rect x="39" y="63" width="7" height="14" fill="#138a82" stroke="#180d0b" strokeWidth="1.5" />
            <rect x="64" y="63" width="7" height="14" fill="#138a82" stroke="#180d0b" strokeWidth="1.5" />
            <circle cx="42.5" cy="76" r="2.3" fill="#f2b01e" />
            <circle cx="67.5" cy="76" r="2.3" fill="#f2b01e" />
            <rect x="46" y="88" width="18" height="14" rx="3" fill="#0d6962" stroke="#180d0b" strokeWidth="1.5" />

            <g className={`hp3-head${isIdle ? " is-curious" : ""}`}>
                <rect x="48" y="54" width="14" height="10" rx="4" fill="#d99666" stroke="#180d0b" strokeWidth="1.8" />
                <circle cx="32" cy="39" r="5" fill="#d99666" stroke="#180d0b" strokeWidth="1.8" />
                <circle cx="78" cy="39" r="5" fill="#d99666" stroke="#180d0b" strokeWidth="1.8" />
                <circle cx="55" cy="38" r="22" fill="#e5a474" stroke="#180d0b" strokeWidth="2.2" />
                <ellipse cx="42" cy="43" rx="3.8" ry="2.2" fill={activeColor} opacity="0.85" />
                <path d="M31 28 L55 8 L79 28 L75 33 L35 33 Z" fill="#f3e6c8" stroke="#180d0b" strokeWidth="2.2" strokeLinejoin="round" />
                <rect x="33" y="29" width="44" height="5" rx="2" fill="#e6d3a7" stroke="#180d0b" strokeWidth="1.6" />
                <path d={isAnnoyed ? "M42 30 L50 34" : "M42 33 Q46 29 50 32"} stroke="#1f110c" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                <path d={isAnnoyed ? "M68 30 L60 34" : "M60 32 Q64 29 68 33"} stroke="#1f110c" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                <circle cx="46" cy="38" r="2.7" fill="#1b0e0b" />
                <circle cx="64" cy="38" r="2.7" fill="#1b0e0b" />
                <path d="M55 46 C49 43, 41 44, 38 49 C44 48, 49 49, 55 47 C61 49, 66 48, 72 49 C69 44, 61 43, 55 46 Z" fill="#1f110c" />
                {isAnnoyed ? (
                    <path d="M49 54 Q55 49 61 54" stroke="#6b1d14" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                ) : isCheering || isThumbsUp ? (
                    <path d="M47 50 Q55 59 63 50 Z" fill="#fff6e0" stroke="#180d0b" strokeWidth="1.6" />
                ) : (
                    <path d="M50 52 Q55 55 60 52" stroke="#6b1d14" strokeWidth="2" fill="none" strokeLinecap="round" />
                )}
            </g>

            <g>
                <path
                    d={
                        isThumbsUp
                            ? "M34 74 C20 68, 16 54, 22 44"
                            : isAnnoyed
                              ? "M34 74 C16 66, 12 46, 20 34"
                              : "M34 74 C22 82, 20 96, 26 102"
                    }
                    stroke="#f6e7c1"
                    strokeWidth="11"
                    strokeLinecap="round"
                    fill="none"
                />
                <path
                    d={
                        isThumbsUp
                            ? "M34 74 C20 68, 16 54, 22 44"
                            : isAnnoyed
                              ? "M34 74 C16 66, 12 46, 20 34"
                              : "M34 74 C22 82, 20 96, 26 102"
                    }
                    stroke="#180d0b"
                    strokeWidth="2"
                    strokeLinecap="round"
                    fill="none"
                />
                {isThumbsUp ? (
                    <g transform="translate(21, 41)">
                        <circle r="7" fill="#e5a474" stroke="#180d0b" strokeWidth="1.8" />
                        <rect x="-3" y="-15" width="6" height="11" rx="3" fill="#e5a474" stroke="#180d0b" strokeWidth="1.8" />
                    </g>
                ) : (
                    <circle cx={isAnnoyed ? 20 : 26} cy={isAnnoyed ? 34 : 102} r="6.2" fill="#e5a474" stroke="#180d0b" strokeWidth="1.8" />
                )}
            </g>

            <g className={`hp3-arm-right${isIdle ? " is-scratching" : ""}${isCheering ? " is-painting" : ""}`}>
                <path d="M76 74 C92 68, 96 52, 88 38" stroke="#f6e7c1" strokeWidth="11" strokeLinecap="round" fill="none" />
                <path d="M76 74 C92 68, 96 52, 88 38" stroke="#180d0b" strokeWidth="2" strokeLinecap="round" fill="none" />
                <circle cx="88" cy="38" r="6" fill="#e5a474" stroke="#180d0b" strokeWidth="1.8" />
                <g transform="translate(88, 36) rotate(22)">
                    <rect x="-3" y="-26" width="6" height="28" rx="3" fill="#9c5a2a" stroke="#180d0b" strokeWidth="1.6" />
                    <rect x="-6.5" y="-32" width="13" height="7" rx="1.5" fill="#d9d2c5" stroke="#180d0b" strokeWidth="1.5" />
                    <path d="M-8 -32 L8 -32 L10 -46 Q0 -50 -10 -46 Z" fill={activeColor} stroke="#180d0b" strokeWidth="1.6" />
                </g>
            </g>
        </svg>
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
        audioRef.current = createPainterAudio();
        return () => {
            audioRef.current?.close();
            audioRef.current = null;
        };
    }, []);

    // painting | frantic | revealed
    const [phase, setPhase] = useState("painting");
    const [activeLayer, setActiveLayer] = useState(0);
    const [layerPcts, setLayerPcts] = useState([0, 0, 0, 0]);
    const [mood, setMood] = useState("idle");
    const [bubble, setBubble] = useState("PAINT ALL 4 COLOURS ON THE 3D HOARDING!");

    const controllerRef = useRef(null);
    const phaseRef = useRef(phase);
    useEffect(() => {
        phaseRef.current = phase;
    }, [phase]);
    const completedSetRef = useRef(new Set());
    const lastSoundRef = useRef(0);
    const timersRef = useRef([]);

    const clearTimers = useCallback(() => {
        timersRef.current.forEach((id) => window.clearTimeout(id));
        timersRef.current = [];
    }, []);

    const schedule = useCallback((fn, ms) => {
        const id = window.setTimeout(fn, ms);
        timersRef.current.push(id);
        return id;
    }, []);

    useEffect(() => () => clearTimers(), [clearTimers]);

    const say = useCallback(
        (text, nextMood, revertMs = 1700) => {
            setBubble(text);
            setMood(nextMood);
            if (revertMs > 0) {
                schedule(() => {
                    if (phaseRef.current === "painting") setMood("idle");
                }, revertMs);
            }
        },
        [schedule]
    );

    const triggerFinale = useCallback(() => {
        if (phaseRef.current !== "painting") return;
        setPhase("frantic");
        setMood("frantic");
        setBubble("WAIT! FLIPPING THE HOARDING!");
        controllerRef.current?.burstAllColors();
        if (!audioMutedRef.current) audioRef.current?.revealFanfare();

        schedule(() => {
            setPhase("revealed");
            setMood("proud");
            setBubble("BLOCKBUSTER! MY BEST WORK!");
        }, 1250);
    }, [schedule]);

    const handleStrokeProgress = useCallback(
        (pcts) => {
            setLayerPcts(pcts);
            if (phaseRef.current !== "painting") return;

            const now = performance.now();
            if (!audioMutedRef.current && now - lastSoundRef.current > 110) {
                lastSoundRef.current = now;
                audioRef.current?.splashPop(activeLayer / 3);
            }

            // Auto-snap any layer that crosses the threshold -> juicy burst + next colour!
            pcts.forEach((pct, idx) => {
                if (pct >= LAYER_SNAP_PCT && !completedSetRef.current.has(idx)) {
                    completedSetRef.current.add(idx);
                    if (pct < 100) {
                        controllerRef.current?.splashLayer(idx);
                    }
                    if (!audioMutedRef.current) audioRef.current?.layerDing(idx);
                    say(LAYER_QUIPS[idx], "cheer", 1800);

                    const nextUnfinished = [0, 1, 2, 3].find((i) => !completedSetRef.current.has(i));
                    if (nextUnfinished !== undefined) {
                        setActiveLayer(nextUnfinished);
                    } else {
                        triggerFinale();
                    }
                }
            });
        },
        [activeLayer, say, triggerFinale]
    );

    const handleOutsideSplash = useCallback(() => {
        if (!audioMutedRef.current) audioRef.current?.oops();
        say("NOT THERE, BOSS! ON THE BOARD!", "annoyed", 1500);
    }, [say]);

    const handleSplatBomb = () => {
        if (phase !== "painting") return;
        if (!audioMutedRef.current) audioRef.current?.splashPop(0.8);
        controllerRef.current?.splatBomb(activeLayer);
        say("KABOOM! ARTISTIC FREEDOM!", "cheer", 1300);
    };

    const handleSplashActiveLayer = () => {
        if (phase !== "painting") return;
        controllerRef.current?.splashLayer(activeLayer);
    };

    const handleSkip = useCallback(() => {
        clearTimers();
        completedSetRef.current = new Set([0, 1, 2, 3]);
        controllerRef.current?.revealNow();
        setLayerPcts([100, 100, 100, 100]);
        setPhase("revealed");
        setMood("proud");
        setBubble("BLOCKBUSTER! MY BEST WORK!");
    }, [clearTimers]);

    const handleReplay = useCallback(() => {
        clearTimers();
        completedSetRef.current = new Set();
        setPhase("painting");
        setActiveLayer(0);
        setLayerPcts([0, 0, 0, 0]);
        setMood("idle");
        setBubble("PAINT ALL 4 COLOURS ON THE 3D HOARDING!");
        controllerRef.current?.reset();
    }, [clearTimers]);

    const totalPct = Math.round(layerPcts.reduce((a, b) => a + b, 0) / 4);
    const activeObj = PAINT_LAYERS[activeLayer];

    return (
        <div className={`theatre-reveal-page hp3-stage phase-${phase}`}>
            {/* Full-bleed 3D Three.js Indian Cinema Street & Hoarding Diorama */}
            <HoardingScene3D
                revealSrc={revealSrc}
                activeLayer={activeLayer}
                phaseRef={phaseRef}
                controllerRef={controllerRef}
                onStrokeProgress={handleStrokeProgress}
                onOutsideSplash={handleOutsideSplash}
            />

            {/* Top-right Skip Intro / Replay */}
            <div className="hp3-top-controls">
                {phase !== "revealed" ? (
                    <button type="button" className="hp3-chip-btn" onClick={handleSkip}>
                        <SkipForward size={14} aria-hidden="true" />
                        Skip Intro
                    </button>
                ) : (
                    <button type="button" className="hp3-chip-btn hp3-chip-gold" onClick={handleReplay}>
                        <RotateCcw size={14} aria-hidden="true" />
                        Replay
                    </button>
                )}
            </div>

            {/* Scene Headline */}
            <header className="hp3-header">
                <span className="hp3-eyebrow">
                    {phase === "revealed"
                        ? "★ GANDHAAR TALKIES PRESENTS ★"
                        : `3D HOARDING STUDIO · ${totalPct}% PAINTED`}
                </span>
                <h3 className="hp3-headline">
                    {phase === "revealed"
                        ? starName
                        : phase === "frantic"
                          ? "FLIPPING THE BILLBOARD!"
                          : `LAYER ${activeLayer + 1}: PAINT THE ${activeObj.label.toUpperCase()}!`}
                </h3>
                {phase === "revealed" && starRole && (
                    <p className="hp3-subrole">{starRole}</p>
                )}
            </header>

            {/* Charming Animated Painter perched beside the 3D scaffolding */}
            <div className={`hp3-painter-dock${phase === "frantic" ? " is-jumping" : ""}`}>
                <div className="hp3-bubble" role="status">{bubble}</div>
                <PainterCharacter mood={mood} activeColor={activeObj.hex} />
            </div>

            {/* Bottom 4-Colour Layer Palette + Crazy Splat Controls */}
            {phase !== "revealed" ? (
                <div className="hp3-toolbar">
                    <div className="hp3-buckets" role="group" aria-label="Choose poster colour layer">
                        {PAINT_LAYERS.map((layer) => {
                            const selected = layer.id === activeLayer;
                            const pct = layerPcts[layer.id];
                            const done = pct >= 100;
                            return (
                                <button
                                    key={layer.id}
                                    type="button"
                                    className={`hp3-bucket${selected ? " is-selected" : ""}${done ? " is-done" : ""}`}
                                    aria-pressed={selected}
                                    onClick={() => {
                                        setActiveLayer(layer.id);
                                        say(`${layer.id + 1}. ${layer.label.toUpperCase()}!`, "cheer", 1000);
                                    }}
                                >
                                    <span className="hp3-swatch" style={{ background: layer.hex }}>
                                        {layer.id + 1}
                                    </span>
                                    <span className="hp3-bucket-meta">
                                        <b>{layer.label}</b>
                                        <small>{done ? "DONE ✓" : `${pct}%`}</small>
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="hp3-actions">
                        <button
                            type="button"
                            className="hp3-act-btn hp3-act-ghost"
                            disabled={phase !== "painting"}
                            onClick={handleSplatBomb}
                        >
                            <Bomb size={15} aria-hidden="true" />
                            Splat Bomb
                        </button>
                        <button
                            type="button"
                            className="hp3-act-btn hp3-act-gold"
                            disabled={phase !== "painting"}
                            onClick={handleSplashActiveLayer}
                        >
                            <Sparkles size={15} aria-hidden="true" />
                            Fill Layer
                        </button>
                    </div>
                </div>
            ) : (
                <div className="hp3-toolbar hp3-toolbar-done">
                    <button type="button" className="hp3-act-btn hp3-act-gold" onClick={handleReplay}>
                        <RotateCcw size={15} aria-hidden="true" />
                        Paint It Again
                    </button>
                </div>
            )}
        </div>
    );
}
