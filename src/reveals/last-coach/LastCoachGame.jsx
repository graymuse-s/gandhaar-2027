import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Download,
  PhoneCall,
  RotateCcw,
  Share2,
  Shield,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useCinemaControls } from '../../pages/CinemaControlsContext';
import { LastCoachEngine } from './LastCoachEngine';
import DepartureBoard from './DepartureBoard';
import { createLastCoachSound } from './sound';
import { DEFAULT_STAR, inferStarType, PRACTICE_WINDOW_S, STAGES, STORAGE_KEY } from './config';
import { downloadPoster, sharePoster } from './posterGenerator';
import './lastCoach.css';

/**
 * SIMRAN'S LAST TRAIN TO GANDHAAR
 * DDLJ-inspired, fast-paced 3D Bollywood railway adventure & Star/Crew Reveal.
 * Gender-neutral: adapts seamlessly to solo_male, solo_female, duo, group, or crew!
 */
export default function LastCoachGame({
  star: starProp,
  revealSrc,
  starName,
  starRole,
  inline = false,
  onComplete,
  onClose,
}) {
  const { isAudioMuted, toggleAudio } = useCinemaControls();
  const [sound] = useState(() => (typeof window !== 'undefined' ? createLastCoachSound() : null));

  const star = useMemo(() => {
    const merged = {
      name: starProp?.name || starName || DEFAULT_STAR.name,
      role: starProp?.role || starProp?.tagline || starRole || DEFAULT_STAR.role,
      photo: starProp?.photo || revealSrc || DEFAULT_STAR.photo,
      type: starProp?.type || DEFAULT_STAR.type,
    };
    return { ...merged, type: inferStarType(starProp || merged) };
  }, [revealSrc, starName, starProp, starRole]);

  // intro | running | glimpse | transition | photoReveal | poster
  const [phase, setPhase] = useState('intro');
  const [quality, setQuality] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 520 ? 'low' : 'high'
  );
  const [webglFallback, setWebglFallback] = useState(false);

  const [progress, setProgress] = useState(0);
  const [distanceM, setDistanceM] = useState(616);
  const [inPractice, setInPractice] = useState(true);
  const [speedLines, setSpeedLines] = useState(false);
  const [collected, setCollected] = useState(0);
  const [stage, setStage] = useState(STAGES[0]);
  const [toast, setToast] = useState(null);
  const [powerupBanner, setPowerupBanner] = useState(null);
  const [hasShield, setHasShield] = useState(false);
  const [storyBeat, setStoryBeat] = useState(null);
  const [rescued, setRescued] = useState(false);
  const [flash, setFlash] = useState(false);
  const [shareStatus, setShareStatus] = useState('');

  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const touchStartRef = useRef(null);
  const rescuedRef = useRef(false);
  const beatTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const autoRescueRef = useRef(null);
  const practiceTimerRef = useRef(null);

  const showToast = useCallback((text, color = '#ffe066') => {
    setToast({ id: Date.now(), text, color });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 1350);
  }, []);

  const showStoryBeat = useCallback((beatId, ms = 3400) => {
    setStoryBeat(beatId);
    if (beatTimerRef.current) window.clearTimeout(beatTimerRef.current);
    beatTimerRef.current = window.setTimeout(() => setStoryBeat(null), ms);
  }, []);

  useEffect(() => {
    sound?.setMuted(isAudioMuted);
  }, [isAudioMuted, sound]);

  useEffect(
    () => () => {
      if (beatTimerRef.current) window.clearTimeout(beatTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (autoRescueRef.current) window.clearTimeout(autoRescueRef.current);
      if (practiceTimerRef.current) window.clearTimeout(practiceTimerRef.current);
      sound?.close();
    },
    [sound]
  );

  // Mount Three.js railway scene with gender-neutral Star/Crew ensemble!
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const engine = new LastCoachEngine(
      canvas,
      sound,
      {
        onProgress: (p, remM, boosted) => {
          setProgress(p);
          setDistanceM(remM);
          setSpeedLines(Boolean(boosted));
        },
        onCollect: (n) => setCollected(n),
        onStageChange: (st) => {
          setStage(st);
          showToast(st.name, '#ffe275');
        },
        onPowerup: (kind, info) => {
          setPowerupBanner({ kind, label: info.label, color: info.color });
          window.setTimeout(() => setPowerupBanner(null), Math.min(2200, info.duration * 700));
        },
        onShieldChange: (val) => setHasShield(val),
        onToast: (txt, color) => showToast(txt, color),
        onStoryBeat: (id) => showStoryBeat(id),
        onReachFinale: () => {
          setStoryBeat(null);
          setSpeedLines(false);
          rescuedRef.current = false;
          setRescued(false);
          setPhase('glimpse');
        },
        onWebGLFallback: () => setWebglFallback(true),
      },
      quality,
      star.type
    );
    engineRef.current = engine;

    const onResize = () => engine.resize();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      engine.dispose();
      engineRef.current = null;
    };
  }, [quality, showStoryBeat, showToast, sound, star.type]);

  const handleStartRun = () => {
    sound?.unlock();
    sound?.button();
    setStoryBeat(null);
    setHasShield(false);
    setCollected(0);
    setProgress(0);
    setDistanceM(616);
    setSpeedLines(false);
    setInPractice(true);
    setStage(STAGES[0]);
    setPhase('running');
    engineRef.current?.setMode('running');
    if (practiceTimerRef.current) window.clearTimeout(practiceTimerRef.current);
    practiceTimerRef.current = window.setTimeout(() => setInPractice(false), PRACTICE_WINDOW_S * 1000);
  };

  const handleSkipToFinale = () => {
    sound?.unlock();
    sound?.button();
    if (practiceTimerRef.current) window.clearTimeout(practiceTimerRef.current);
    setStoryBeat(null);
    setSpeedLines(false);
    rescuedRef.current = false;
    setRescued(false);
    setPhase('glimpse');
    engineRef.current?.setMode('glimpse');
  };

  const handleReplay = () => {
    sound?.unlock();
    sound?.button();
    if (autoRescueRef.current) window.clearTimeout(autoRescueRef.current);
    if (practiceTimerRef.current) window.clearTimeout(practiceTimerRef.current);
    rescuedRef.current = false;
    setRescued(false);
    setShareStatus('');
    setPhase('intro');
    engineRef.current?.setMode('intro');
  };

  // DDLJ train rescue -> 0.85s doorway golden-flash transition -> FULL-SCREEN STAR PHOTO REVEAL -> final screen!
  const triggerRescueSequence = useCallback(() => {
    if (rescuedRef.current) return;
    rescuedRef.current = true;
    if (autoRescueRef.current) window.clearTimeout(autoRescueRef.current);
    sound?.unlock();
    setRescued(true);
    engineRef.current?.setMode('chain');

    // Brief cinematic doorway zoom + golden flash transition (~0.85s)
    window.setTimeout(() => {
      engineRef.current?.setMode('revealed');
      setPhase('transition');
      setFlash(true);
      window.setTimeout(() => setFlash(false), 480);

      // Dramatic full-screen STAR PHOTO REVEAL!
      window.setTimeout(() => {
        sound?.dhamakaReveal();
        setPhase('photoReveal');

        // Hold photograph cleanly, then slide in minimal final screen bar!
        window.setTimeout(() => {
          sound?.celebrationPulse();
          setPhase('poster');
          try {
            window.localStorage.setItem(STORAGE_KEY, '1');
          } catch {
            // ignore
          }
          onComplete?.();
        }, 2800);
      }, 850);
    }, 1250);
  }, [onComplete, sound]);

  // Smooth auto-rescue fallback so nobody ever gets stuck on the train platform!
  useEffect(() => {
    if (phase !== 'glimpse' || rescued) return undefined;
    autoRescueRef.current = window.setTimeout(() => triggerRescueSequence(), 2900);
    return () => {
      if (autoRescueRef.current) window.clearTimeout(autoRescueRef.current);
    };
  }, [phase, rescued, triggerRescueSequence]);

  useEffect(() => {
    const onKey = (e) => {
      const k = e.key.toLowerCase();
      if (phase === 'glimpse' && !rescuedRef.current) {
        if (k === 'arrowup' || k === 'w' || k === ' ' || k === 'enter') {
          e.preventDefault();
          triggerRescueSequence();
        }
        return;
      }
      if (phase !== 'running') return;
      if (k === 'arrowleft' || k === 'a') {
        e.preventDefault();
        engineRef.current?.moveLeft();
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault();
        engineRef.current?.moveRight();
      } else if (k === 'arrowup' || k === 'w' || k === ' ') {
        e.preventDefault();
        engineRef.current?.jump();
      } else if (k === 'arrowdown' || k === 's') {
        e.preventDefault();
        engineRef.current?.slide();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const onPointerDown = (e) => {
    if (phase !== 'running' && phase !== 'glimpse') return;
    sound?.unlock();
    touchStartRef.current = { x: e.clientX, y: e.clientY, done: false };
  };
  const onPointerMove = (e) => {
    if (!touchStartRef.current || touchStartRef.current.done) return;
    const dx = e.clientX - touchStartRef.current.x;
    const dy = e.clientY - touchStartRef.current.y;
    if (Math.hypot(dx, dy) < 26) return;
    touchStartRef.current.done = true;

    if (phase === 'glimpse') {
      if (dy < -18) triggerRescueSequence();
      return;
    }
    if (phase !== 'running') return;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) engineRef.current?.moveLeft();
      else engineRef.current?.moveRight();
    } else if (dy < 0) {
      engineRef.current?.jump();
    } else {
      engineRef.current?.slide();
    }
  };
  const onPointerUp = () => {
    touchStartRef.current = null;
  };

  const handleDownloadPoster = async () => {
    sound?.button();
    await downloadPoster({ starName: star.name, starRole: star.role, starPhoto: star.photo });
  };

  const handleSharePoster = async () => {
    sound?.button();
    const res = await sharePoster({ starName: star.name, starRole: star.role, starPhoto: star.photo });
    setShareStatus(res === 'shared' ? 'Shared!' : 'Saved PNG!');
    window.setTimeout(() => setShareStatus(''), 2200);
  };

  return (
    <div
      className={`lc-root${inline ? ' is-inline' : ''} phase-${phase}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <canvas ref={canvasRef} className={`lc-canvas${webglFallback ? ' is-hidden' : ''}`} />
      {webglFallback && (
        <div className="lc-fallback-bg" aria-hidden="true">
          <div className="lc-fallback-train">GANDHAAR EXPRESS · PLATFORM 3</div>
        </div>
      )}

      {speedLines && phase === 'running' && <div className="lc-speed-lines" aria-hidden="true" />}
      {phase === 'transition' && <div className="lc-transition-veil" aria-hidden="true" />}
      {flash && <div className="lc-flash" aria-hidden="true" />}

      <div className="lc-top-controls">
        <button
          type="button"
          className="lc-chip-btn"
          onClick={toggleAudio}
          aria-label={isAudioMuted ? 'Turn audio on' : 'Turn audio off'}
        >
          {isAudioMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          <span>{isAudioMuted ? 'Off' : 'On'}</span>
        </button>
        <button
          type="button"
          className="lc-chip-btn"
          onClick={() => setQuality((q) => (q === 'high' ? 'low' : 'high'))}
          title="Toggle graphics quality"
        >
          <SlidersHorizontal size={16} />
          <span>{quality === 'high' ? 'HD' : 'Eco'}</span>
        </button>
        {(phase === 'intro' || phase === 'running') && (
          <button
            type="button"
            className="lc-chip-btn is-gold"
            onClick={phase === 'intro' ? handleStartRun : handleSkipToFinale}
          >
            <SkipForward size={16} />
            <span>{phase === 'intro' ? 'Start' : 'Finale'}</span>
          </button>
        )}
      </div>

      {/* ---------- RAILWAY TICKET INTRO & CLEAR CONTROL INSTRUCTIONS ---------- */}
      {phase === 'intro' && (
        <div className="lc-intro-overlay">
          <div className="lc-ticket-card">
            <div className="lc-platform-tag">ADMIT ONE · PLATFORM 3 · 05:55 PM</div>
            <h1 className="lc-title">
              SIMRAN&apos;S LAST TRAIN
              <span>TO GANDHAAR</span>
            </h1>
            <p className="lc-subtitle">Overslept. One jhumka. Biggest fest of her life.</p>

            {/* Large crystal-clear animated swipe guide */}
            <div className="lc-controls-grid" aria-label="Game controls">
              <div className="lc-ctrl-item">
                <ArrowLeft size={22} className="lc-anim-l" />
                <strong>SWIPE LEFT</strong>
                <span>Lane left</span>
              </div>
              <div className="lc-ctrl-item">
                <ArrowRight size={22} className="lc-anim-r" />
                <strong>SWIPE RIGHT</strong>
                <span>Lane right</span>
              </div>
              <div className="lc-ctrl-item">
                <ArrowUp size={22} className="lc-anim-u" />
                <strong>SWIPE UP</strong>
                <span>Jump!</span>
              </div>
              <div className="lc-ctrl-item">
                <ArrowDown size={22} className="lc-anim-d" />
                <strong>SWIPE DOWN</strong>
                <span>Slide!</span>
              </div>
            </div>

            <button type="button" className="lc-btn lc-btn-gold lc-btn-hero" onClick={handleStartRun}>
              START RUNNING
            </button>
          </div>
        </div>
      )}

      {/* ---------- FAST-PACED 4-STAGE RUNNING HUD ---------- */}
      {phase === 'running' && (
        <>
          <div className="lc-run-hud">
            <div className="lc-stage-pill">{stage.badge}</div>
            <div className="lc-dist-pill">{distanceM}m</div>
            <div
              className="lc-progress-bar"
              role="progressbar"
              aria-label="Distance to train"
              aria-valuenow={Math.round(progress * 100)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div style={{ width: `${Math.round(progress * 100)}%` }} />
            </div>
            <div className="lc-score-pill">
              <Sparkles size={14} />
              <span>{collected}</span>
            </div>
            {hasShield && (
              <div className="lc-shield-badge" title="Safety Pin active">
                <Shield size={15} />
              </div>
            )}
          </div>

          {inPractice && (
            <div className="lc-practice-pill">
              TRY IT! ← / → Lane · ↑ Jump · ↓ Slide
            </div>
          )}

          {powerupBanner && (
            <div className="lc-powerup-banner" style={{ borderColor: powerupBanner.color }}>
              {powerupBanner.label}
            </div>
          )}

          {toast && (
            <div key={toast.id} className="lc-toast" style={{ color: toast.color }}>
              {toast.text}
            </div>
          )}

          {storyBeat === 'overslept' && (
            <div className="lc-chat-toast" role="status">
              <strong>SIMRAN! YOUR TRAIN!</strong>
              <span>Five more minutes turned into a sprint!</span>
            </div>
          )}

          {storyBeat === 'mom_call' && (
            <button type="button" className="lc-call-card" onClick={() => setStoryBeat(null)}>
              <PhoneCall size={20} />
              <div>
                <strong>MOM CALLING ❤️</strong>
                <span>&ldquo;Khana khaya?&rdquo; · Tap to decline</span>
              </div>
            </button>
          )}

          {storyBeat === 'aunty_marks' && (
            <div className="lc-aunty-bubble" role="status">
              <strong>&ldquo;Beta, marks kitne aaye?&rdquo;</strong>
              <span>Run faster, Simran!</span>
            </div>
          )}

          {storyBeat === 'train_leaving' && (
            <div className="lc-dori-alert" role="status">
              <strong>THE TRAIN IS MOVING!</strong>
              <span>Sprint to the doorway!</span>
            </div>
          )}
        </>
      )}

      {/* ---------- SCENE 1-3: SURPRISE GLIMPSE & COORDINATED RESCUE ---------- */}
      {phase === 'glimpse' && (
        <div className="lc-grab-overlay">
          {rescued && (
            <div className="lc-marigold-burst" aria-hidden="true">
              {Array.from({ length: 24 }, (_, i) => (
                <span
                  key={i}
                  style={{
                    left: `${(i * 19 + 6) % 96}%`,
                    top: `${24 + (i % 5) * 12}%`,
                    background: i % 3 === 0 ? '#ff5fa2' : i % 2 === 0 ? '#ff9f1c' : '#ffd84d',
                    animationDelay: `${(i % 6) * 0.04}s`,
                  }}
                />
              ))}
            </div>
          )}

          <div className="lc-grab-heading">
            <strong>{rescued ? 'SIMRAN! GOTCHA! 🚂' : 'SIMRAN! TAKE THEIR HAND!'}</strong>
            <span>
              {rescued
                ? 'Pulling Simran inside the Gandhaar Express!'
                : 'Swipe UP once to grab the hand!'}
            </span>
          </div>

          {!rescued && (
            <button
              type="button"
              className="lc-swipe-up-btn"
              onClick={triggerRescueSequence}
              aria-label="Swipe up or tap to reach the train doorway"
            >
              <ArrowUp size={30} />
              <span>SWIPE UP!</span>
            </button>
          )}
        </div>
      )}

      {/* ---------- FULL-SCREEN STAR PHOTO REVEAL & CLEAN FINAL SCREEN ---------- */}
      {(phase === 'photoReveal' || phase === 'poster') && (
        <div className={`lc-photo-reveal-stage${phase === 'poster' ? ' is-final' : ''}`}>
          {/* Soft golden backdrop aura + full uncropped photograph! */}
          <div className="lc-photo-backdrop" aria-hidden="true" />
          <div className="lc-marigold-rain" aria-hidden="true">
            {Array.from({ length: 24 }, (_, i) => (
              <span
                key={i}
                style={{
                  left: `${(i * 23 + 4) % 98}%`,
                  animationDelay: `${(i % 8) * 0.25}s`,
                  background: i % 3 === 0 ? '#ff5fa2' : i % 2 === 0 ? '#ff9f1c' : '#ffd84d',
                }}
              />
            ))}
          </div>

          <img
            src={star.photo}
            alt={star.name}
            className="lc-fullscreen-star-photo"
          />

          {/* Compact name strip during dramatic entrance */}
          {phase === 'photoReveal' && (
            <div className="lc-photo-reveal-board">
              <DepartureBoard text={star.name} sound={sound} />
            </div>
          )}

          {/* Clean minimal bottom final bar keeping the FULL photograph unobstructed! */}
          {phase === 'poster' && (
            <div className="lc-final-bar">
              <div className="lc-final-titles">
                <strong>SIMRAN MADE IT!</strong>
                <span>NEXT STOP: GANDHAAR! · {star.name}</span>
              </div>
              <div className="lc-final-btns">
                <button type="button" className="lc-btn lc-btn-gold" onClick={handleSharePoster}>
                  <Share2 size={15} />
                  <span>{shareStatus || 'SHARE'}</span>
                </button>
                <button type="button" className="lc-btn lc-btn-cream" onClick={handleDownloadPoster}>
                  <Download size={15} />
                  <span>DOWNLOAD</span>
                </button>
                <button type="button" className="lc-btn lc-btn-dark" onClick={handleReplay}>
                  <RotateCcw size={15} />
                  <span>REPLAY</span>
                </button>
                {onClose && (
                  <button type="button" className="lc-btn lc-btn-dark" onClick={onClose}>
                    <X size={15} />
                    <span>CLOSE</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
