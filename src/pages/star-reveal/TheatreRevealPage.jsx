import { useCallback, useEffect, useRef, useState } from "react";
import { Flashlight, Hammer, Play, RotateCcw, SkipForward, Sparkles, TriangleAlert } from "lucide-react";
import { useCinemaControls } from "../CinemaControlsContext";
import MalfunctionStage3D from "./MalfunctionStage3D";
import "./TheatreRevealPage.css";

const DEFAULT_REVEAL_SRC =
  "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1200&auto=format&fit=crop";

const CHAOS_TOASTS = [
  { id: "c1", text: "PROJECTOR HAS LEFT THE CHAT.", x: 8, y: 18, rot: -5, delay: 120 },
  { id: "c2", text: "PLEASE DO NOT PANIC.", x: 58, y: 20, rot: 4, delay: 540 },
  { id: "c3", text: "WHO IS RUNNING THIS CINEMA?", x: 14, y: 66, rot: 3, delay: 980 },
  { id: "c4", text: "ERROR 404: POPCORN NOT FOUND.", x: 52, y: 64, rot: -4, delay: 1450 },
];

const WHACK_LINES = [
  "BONK! …OH, IT ALMOST TURNED ON!",
  "HARDER! TRY ONE MORE TIME, BOSS!",
  "BOOM! STAR POWER RESTORED!",
];

/** Synthesized malfunction, electrical sparks, flashlight click, metallic whack & premiere fanfare (Audio On only). */
function createMalfunctionAudio() {
  let ctx = null;
  let noiseBuffer = null;

  const ensureCtx = () => {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!ctx) {
      ctx = new Ctx();
      const len = Math.floor(ctx.sampleRate * 1.2);
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  };

  const freezeBeep = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(980, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.055, now + 0.02);
    g.gain.setValueAtTime(0.055, now + 0.36);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.5);
  };

  const chaosGlitch = () => {
    const c = ensureCtx();
    if (!c || !noiseBuffer) return;
    const now = c.currentTime;
    // Electrical crackle + descending comical pitch drop
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.72);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1400;
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    osc.connect(lp);
    lp.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.78);

    const ns = c.createBufferSource();
    ns.buffer = noiseBuffer;
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2200, now);
    bp.Q.value = 1.4;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.075, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    ns.connect(bp);
    bp.connect(ng);
    ng.connect(c.destination);
    ns.start(now, 0, 0.4);
  };

  const powerDown = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.55);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.62);
  };

  const clickSwitch = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(1100, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  };

  const whackBonk = (step = 1) => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(190 + step * 55, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.16);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.2);

    if (noiseBuffer) {
      const ns = c.createBufferSource();
      ns.buffer = noiseBuffer;
      const hp = c.createBiquadFilter();
      hp.type = "bandpass";
      hp.frequency.value = 1800 + step * 500;
      const ng = c.createGain();
      ng.gain.setValueAtTime(0.11, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      ns.connect(hp);
      hp.connect(ng);
      ng.connect(c.destination);
      ns.start(now, 0.1, 0.16);
    }
  };

  const revealFanfare = () => {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    // Flash whoosh
    if (noiseBuffer) {
      const ns = c.createBufferSource();
      ns.buffer = noiseBuffer;
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(420, now);
      lp.frequency.exponentialRampToValueAtTime(3400, now + 0.35);
      lp.frequency.exponentialRampToValueAtTime(600, now + 1.0);
      const ng = c.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.13, now + 0.2);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
      ns.connect(lp);
      lp.connect(ng);
      ng.connect(c.destination);
      ns.start(now, 0, 1.1);
    }
    // Warm cinematic brass-like chord swell
    [261.63, 329.63, 392.0, 523.25, 659.25].forEach((freq, i) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = "triangle";
      const t = now + 0.14 + i * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.085, t + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.85);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t);
      osc.stop(t + 1.9);
    });
  };

  const close = () => {
    if (ctx) {
      ctx.close().catch(() => {});
      ctx = null;
      noiseBuffer = null;
    }
  };

  return { freezeBeep, chaosGlitch, powerDown, clickSwitch, whackBonk, revealFanfare, close };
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
    audioRef.current = createMalfunctionAudio();
    return () => {
      audioRef.current?.close();
      audioRef.current = null;
    };
  }, []);

  // ready | frozen | chaos | dark | repair | flash | reveal
  const [phase, setPhase] = useState("ready");
  const [stillThere, setStillThere] = useState(false);
  const [visibleToasts, setVisibleToasts] = useState([]);
  const [swattedToasts, setSwattedToasts] = useState({});
  const [whackCount, setWhackCount] = useState(0);
  const [whackPulse, setWhackPulse] = useState(0);
  const [whackLine, setWhackLine] = useState("FOUND SOMEONE! HELP FIX THE PROJECTOR!");
  const [webglFailed, setWebglFailed] = useState(false);

  const timersRef = useRef([]);
  const phaseRef = useRef(phase);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn, ms) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  // Safely wobble website navigation & banner only during chaos, always restoring cleanly!
  useEffect(() => {
    const active = phase === "chaos";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (active && !reduced) {
      document.body.classList.add("gt-cinema-malfunction");
    } else {
      document.body.classList.remove("gt-cinema-malfunction");
    }
    return () => {
      document.body.classList.remove("gt-cinema-malfunction");
    };
  }, [phase]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const enterDarkBooth = useCallback(() => {
    clearTimers();
    setVisibleToasts([]);
    setPhase("dark");
    if (!audioMutedRef.current) audioRef.current?.powerDown();
  }, [clearTimers]);

  const triggerChaos = useCallback(() => {
    clearTimers();
    setPhase("chaos");
    setVisibleToasts([]);
    setSwattedToasts({});
    if (!audioMutedRef.current) audioRef.current?.chaosGlitch();

    CHAOS_TOASTS.forEach((toast) => {
      schedule(() => {
        setVisibleToasts((prev) => (prev.some((t) => t.id === toast.id) ? prev : [...prev, toast]));
      }, toast.delay);
    });

    // Keep malfunction tight & punchy (~3.1s), then drop lights for interactive flashlight search!
    schedule(() => {
      enterDarkBooth();
    }, 3150);
  }, [clearTimers, enterDarkBooth, schedule]);

  const handleStartReveal = useCallback(() => {
    clearTimers();
    setStillThere(false);
    setVisibleToasts([]);
    setSwattedToasts({});
    setWhackCount(0);
    setWhackLine("FOUND SOMEONE! HELP FIX THE PROJECTOR!");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPhase("reveal");
      return;
    }

    setPhase("frozen");
    if (!audioMutedRef.current) audioRef.current?.freezeBeep();

    // Deadpan fake-out stays short (~2.6s) so nobody thinks the site actually broke!
    schedule(() => {
      setStillThere(true);
    }, 1350);

    schedule(() => {
      triggerChaos();
    }, 2650);
  }, [clearTimers, schedule, triggerChaos]);

  const handleFindSilhouette = useCallback(() => {
    if (phaseRef.current !== "dark") return;
    clearTimers();
    if (!audioMutedRef.current) audioRef.current?.clickSwitch();
    setWhackLine("WHO IS THAT?! HIT THE PROJECTOR TO FIX IT!");
    setPhase("repair");
  }, [clearTimers]);

  const handleWhackProjector = useCallback(() => {
    if (phaseRef.current !== "repair") return;
    setWhackCount((prev) => {
      const next = Math.min(3, prev + 1);
      setWhackPulse((p) => p + 1);
      setWhackLine(WHACK_LINES[next - 1] || WHACK_LINES[0]);

      if (!audioMutedRef.current) audioRef.current?.whackBonk(next);

      if (next >= 3) {
        clearTimers();
        schedule(() => {
          setPhase("flash");
          if (!audioMutedRef.current) audioRef.current?.revealFanfare();
        }, 320);
        schedule(() => {
          setPhase("reveal");
        }, 900);
      }
      return next;
    });
  }, [clearTimers, schedule]);

  const handleSwatToast = (id) => {
    setSwattedToasts((prev) => ({ ...prev, [id]: true }));
    if (!audioMutedRef.current) audioRef.current?.clickSwitch();
  };

  const handleSkip = useCallback(() => {
    clearTimers();
    setVisibleToasts([]);
    setWhackCount(3);
    setPhase("reveal");
  }, [clearTimers]);

  const handleReplay = useCallback(() => {
    clearTimers();
    setStillThere(false);
    setVisibleToasts([]);
    setSwattedToasts({});
    setWhackCount(0);
    setWhackPulse(0);
    setPhase("ready");
  }, [clearTimers]);

  const handleFallback = useCallback(() => {
    setWebglFailed(true);
  }, []);

  return (
    <div className={`theatre-reveal-page td-stage phase-${phase}`}>
      {/* Live 3D Three.js Projection Booth & Cinema Stage */}
      {!webglFailed ? (
        <MalfunctionStage3D
          phase={phase === "flash" ? "reveal" : phase}
          whackCount={whackCount}
          whackPulse={whackPulse}
          revealSrc={revealSrc}
          starName={starName}
          onFindSilhouette={handleFindSilhouette}
          onWhackProjector={handleWhackProjector}
          onFallback={handleFallback}
        />
      ) : (
        <div className="td-webgl-fallback" aria-hidden="true" />
      )}

      {/* Atmospheric vignette + CRT scanlines during malfunction phases */}
      {(phase === "frozen" || phase === "chaos") && (
        <div className="td-scanlines" aria-hidden="true" />
      )}

      {/* Blinding theatrical projector flash transition! */}
      {phase === "flash" && <div className="td-flash-burst" aria-hidden="true" />}

      {/* Top-right Skip / Replay */}
      <div className="td-top-controls">
        {phase === "ready" ? null : phase !== "reveal" ? (
          <button type="button" className="td-chip-btn" onClick={handleSkip}>
            <SkipForward size={14} aria-hidden="true" />
            Skip Intro
          </button>
        ) : (
          <button type="button" className="td-chip-btn td-chip-gold" onClick={handleReplay}>
            <RotateCcw size={14} aria-hidden="true" />
            Replay
          </button>
        )}
      </div>

      {/* ---------- PHASE 0: READY / EXISTING REVEAL TRIGGER ---------- */}
      {phase === "ready" && (
        <div className="td-center-overlay td-ready-overlay">
          <span className="td-kicker">GANDHAAR TALKIES • SPECIAL SCREENING</span>
          <h3 className="td-hero-title">THE FEATURE STAR REVEAL</h3>
          <p className="td-hero-sub">
            Seats taken. Projector warmed up. Ready when you are.
          </p>
          <button type="button" className="td-primary-btn" onClick={handleStartReveal}>
            <Play size={18} aria-hidden="true" />
            REVEAL THE STAR
          </button>
        </div>
      )}

      {/* ---------- SCENE 1: FAKE TECHNICAL DIFFICULTIES ---------- */}
      {phase === "frozen" && (
        <div className="td-tech-card" role="status" aria-live="polite">
          <div className="td-tech-bars" aria-hidden="true">
            <span /><span /><span /><span /><span /><span /><span />
          </div>
          <p className="td-tech-code">ERR_PROJ_01927 // REEL STALLED</p>
          <h3 className="td-tech-title">
            {stillThere ? "STILL THERE? GOOD." : "TECHNICAL DIFFICULTIES"}
          </h3>
          <p className="td-tech-sub">
            {stillThere
              ? "Brace yourself… something just snapped in the booth."
              : "PLEASE WAIT WHILE WE FIX THE PROJECTOR."}
          </p>
          <div className="td-tech-loader" aria-hidden="true">
            <i />
            <i />
            <i />
            <span>BUFFERING 99%</span>
          </div>
        </div>
      )}

      {/* ---------- SCENE 2: CHAOS & FALLING ERROR POPUPS ---------- */}
      {phase === "chaos" && (
        <div className="td-chaos-layer">
          {visibleToasts.map((toast) => (
            <button
              key={toast.id}
              type="button"
              className={`td-glitch-toast${swattedToasts[toast.id] ? " is-swatted" : ""}`}
              style={{
                left: `${toast.x}%`,
                top: `${toast.y}%`,
                "--toast-rot": `${toast.rot}deg`,
              }}
              onClick={() => handleSwatToast(toast.id)}
              title="Click to swat!"
            >
              <TriangleAlert size={14} aria-hidden="true" />
              <span>{toast.text}</span>
            </button>
          ))}

          <div className="td-bottom-hud">
            <button type="button" className="td-panic-btn" onClick={enterDarkBooth}>
              <Flashlight size={16} aria-hidden="true" />
              LIGHTS OUT — CHECK THE BOOTH!
            </button>
          </div>
        </div>
      )}

      {/* ---------- SCENE 3A: INTERACTIVE DARK FLASHLIGHT SEARCH ---------- */}
      {phase === "dark" && (
        <div className="td-bottom-hud">
          <div className="td-hud-pill" role="status">
            <Flashlight size={16} aria-hidden="true" />
            <span>MOVE YOUR LIGHT TO FIND WHO&apos;S FIXING THE PROJECTOR!</span>
          </div>
          <button type="button" className="td-action-btn" onClick={handleFindSilhouette}>
            Shine Spotlight on Booth
          </button>
        </div>
      )}

      {/* ---------- SCENE 3B: INTERACTIVE 3-WHACK PROJECTOR FIX ---------- */}
      {phase === "repair" && (
        <div className="td-bottom-hud">
          <div className="td-hud-pill td-hud-amber" role="status" aria-live="polite">
            <Sparkles size={15} aria-hidden="true" />
            <span>{whackLine}</span>
          </div>
          <div className="td-whack-row">
            <button type="button" className="td-whack-btn" onClick={handleWhackProjector}>
              <Hammer size={18} aria-hidden="true" />
              SMACK PROJECTOR! ({whackCount}/3)
            </button>
            <div className="td-whack-dots" aria-hidden="true">
              {[1, 2, 3].map((n) => (
                <span key={n} className={whackCount >= n ? "is-lit" : ""} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ---------- SCENE 4: GRAND STAR REVEAL ---------- */}
      {phase === "reveal" && (
        <div className="td-reveal-wrap">
          <div className="td-reveal-card">
            <div className="td-reveal-kicker-row">
              <span className="td-status-pill">● SIGNAL RESTORED</span>
              <span className="td-brand-tag">GANDHAAR TALKIES</span>
            </div>

            <div className="td-reveal-body">
              <div className="td-reveal-photo-frame">
                <img src={revealSrc} alt={starName} className="td-reveal-photo" />
                <div className="td-marquee-rim" aria-hidden="true" />
              </div>

              <div className="td-reveal-copy">
                <p className="td-punchline">
                  TECHNICAL DIFFICULTIES RESOLVED. STAR POWER RESTORED.
                </p>
                <h3 className="td-star-name">{starName}</h3>
                {starRole && <p className="td-star-role">{starRole}</p>}
                <p className="td-funny-tag">
                  &ldquo;Who needs a projector when we have this star?&rdquo;
                </p>
                <div className="td-reveal-actions">
                  <button type="button" className="td-action-btn" onClick={handleReplay}>
                    <RotateCcw size={15} aria-hidden="true" />
                    Replay Meltdown
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
