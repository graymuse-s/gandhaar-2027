import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  BatteryLow,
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
import { DEFAULT_STAR, STAGES, STORAGE_KEY } from './config';
import { downloadPoster, sharePoster } from './posterGenerator';
import './lastCoach.css';

/**
 * LAST COACH TO GANDHAAR — Colourful 3D Indian railway runner & Star Reveal.
 * Fast, exciting single-swipe-up train grab finale!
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

  const star = useMemo(
    () => ({
      name: starProp?.name || starName || DEFAULT_STAR.name,
      role: starProp?.role || starProp?.tagline || starRole || DEFAULT_STAR.role,
      photo: starProp?.photo || revealSrc || DEFAULT_STAR.photo,
    }),
    [revealSrc, starName, starProp, starRole]
  );

  // intro | running | grab | reveal | poster
  const [phase, setPhase] = useState('intro');
  const [introBeat, setIntroBeat] = useState(0);
  const [quality, setQuality] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 520 ? 'low' : 'high'
  );
  const [webglFallback, setWebglFallback] = useState(false);

  const [progress, setProgress] = useState(0);
  const [distanceM, setDistanceM] = useState(672);
  const [speedLines, setSpeedLines] = useState(false);
  const [collected, setCollected] = useState(0);
  const [stage, setStage] = useState(STAGES[0]);
  const [toast, setToast] = useState(null);
  const [powerupBanner, setPowerupBanner] = useState(null);
  const [hasShield, setHasShield] = useState(false);
  const [storyBeat, setStoryBeat] = useState(null);
  const [batteryLow, setBatteryLow] = useState(false);
  const [showSwipeHint, setShowSwipeHint] = useState(true);

  // Quick swipe-up finale state
  const [grabbed, setGrabbed] = useState(false);
  const [flash, setFlash] = useState(false);
  const [shareStatus, setShareStatus] = useState('');

  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const touchStartRef = useRef(null);
  const grabbedRef = useRef(false);
  const beatTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const autoGrabTimerRef = useRef(null);

  const showToast = useCallback((text, color = '#ffe066') => {
    setToast({ id: Date.now(), text, color });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 1400);
  }, []);

  const showStoryBeat = useCallback((beatId, ms = 3800) => {
    setStoryBeat(beatId);
    if (beatId === 'battery_dori') setBatteryLow(true);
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
      if (autoGrabTimerRef.current) window.clearTimeout(autoGrabTimerRef.current);
      sound?.close();
    },
    [sound]
  );

  useEffect(() => {
    if (phase !== 'intro') return undefined;
    const t1 = window.setTimeout(() => setIntroBeat(1), 1200);
    const t2 = window.setTimeout(() => setIntroBeat(2), 2350);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [phase]);

  // Mount Three.js station scene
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
          window.setTimeout(() => setPowerupBanner(null), Math.min(2400, info.duration * 750));
        },
        onShieldChange: (val) => setHasShield(val),
        onToast: (txt, color) => showToast(txt, color),
        onStoryBeat: (id) => showStoryBeat(id),
        onReachFinale: () => {
          setStoryBeat(null);
          setSpeedLines(false);
          grabbedRef.current = false;
          setGrabbed(false);
          setPhase('grab');
        },
        onWebGLFallback: () => setWebglFallback(true),
      },
      quality
    );
    engineRef.current = engine;

    const onResize = () => engine.resize();
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      engine.dispose();
      engineRef.current = null;
    };
  }, [quality, showStoryBeat, showToast, sound]);

  const dismissHint = () => {
    if (showSwipeHint) setShowSwipeHint(false);
  };

  const handleStartRun = () => {
    sound?.unlock();
    sound?.button();
    setStoryBeat(null);
    setBatteryLow(false);
    setHasShield(false);
    setCollected(0);
    setProgress(0);
    setDistanceM(672);
    setSpeedLines(false);
    setStage(STAGES[0]);
    setShowSwipeHint(true);
    setPhase('running');
    engineRef.current?.setMode('running');
  };

  const handleSkipToGrab = () => {
    sound?.unlock();
    sound?.button();
    setStoryBeat(null);
    setSpeedLines(false);
    grabbedRef.current = false;
    setGrabbed(false);
    setPhase('grab');
    engineRef.current?.setMode('finale');
  };

  const handleReplay = () => {
    sound?.unlock();
    sound?.button();
    if (autoGrabTimerRef.current) window.clearTimeout(autoGrabTimerRef.current);
    grabbedRef.current = false;
    setGrabbed(false);
    setShareStatus('');
    setIntroBeat(0);
    setPhase('intro');
    engineRef.current?.setMode('intro');
  };

  // Instant, thrilling SINGLE SWIPE UP train grab -> physical pull-in -> Superstar 3D reveal!
  const triggerQuickGrab = useCallback(() => {
    if (grabbedRef.current) return;
    grabbedRef.current = true;
    if (autoGrabTimerRef.current) window.clearTimeout(autoGrabTimerRef.current);
    sound?.unlock();
    setGrabbed(true);
    engineRef.current?.setMode('pull');

    // Scene 3 (physical pull-in ~1.25s) -> Scene 4 (3D Superstar turns & Meher shock) -> Poster!
    window.setTimeout(() => {
      engineRef.current?.setMode('revealed');
      setPhase('reveal');
      window.setTimeout(() => {
        setFlash(true);
        sound?.cameraFlash();
        window.setTimeout(() => setFlash(false), 300);
        engineRef.current?.setMode('poster');
        setPhase('poster');
        try {
          window.localStorage.setItem(STORAGE_KEY, '1');
        } catch {
          // ignore
        }
        onComplete?.();
      }, 3200);
    }, 1250);
  }, [onComplete, sound]);

  // Automatic gentle grab fallback after ~3s so no one ever gets stuck!
  useEffect(() => {
    if (phase !== 'grab' || grabbed) return undefined;
    autoGrabTimerRef.current = window.setTimeout(() => {
      triggerQuickGrab();
    }, 3100);
    return () => {
      if (autoGrabTimerRef.current) window.clearTimeout(autoGrabTimerRef.current);
    };
  }, [grabbed, phase, triggerQuickGrab]);

  // Keyboard controls (both running AND finale quick swipe!)
  useEffect(() => {
    const onKey = (e) => {
      const k = e.key.toLowerCase();
      if (phase === 'grab' && !grabbedRef.current) {
        if (k === 'arrowup' || k === 'w' || k === ' ' || k === 'enter') {
          e.preventDefault();
          triggerQuickGrab();
        }
        return;
      }
      if (phase !== 'running') return;
      if (k === 'arrowleft' || k === 'a') {
        e.preventDefault();
        dismissHint();
        engineRef.current?.moveLeft();
      } else if (k === 'arrowright' || k === 'd') {
        e.preventDefault();
        dismissHint();
        engineRef.current?.moveRight();
      } else if (k === 'arrowup' || k === 'w' || k === ' ') {
        e.preventDefault();
        dismissHint();
        engineRef.current?.jump();
      } else if (k === 'arrowdown' || k === 's') {
        e.preventDefault();
        dismissHint();
        engineRef.current?.slide();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Responsive touch/pointer swipe detection
  const onPointerDown = (e) => {
    if (phase !== 'running' && phase !== 'grab') return;
    sound?.unlock();
    touchStartRef.current = { x: e.clientX, y: e.clientY, done: false };
  };
  const onPointerMove = (e) => {
    if (!touchStartRef.current || touchStartRef.current.done) return;
    const dx = e.clientX - touchStartRef.current.x;
    const dy = e.clientY - touchStartRef.current.y;
    if (Math.hypot(dx, dy) < 26) return;
    touchStartRef.current.done = true;

    if (phase === 'grab') {
      if (dy < -18) triggerQuickGrab();
      return;
    }
    if (phase !== 'running') return;
    dismissHint();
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

      {/* Energetic anime/game speed lines during Cutting Chai boost */}
      {speedLines && phase === 'running' && <div className="lc-speed-lines" aria-hidden="true" />}

      {flash && <div className="lc-flash" aria-hidden="true" />}

      {/* Compact colourful game controls (reuses Gandhaar Audio toggle!) */}
      <div className="lc-top-controls">
        <button
          type="button"
          className="lc-chip-btn"
          onClick={toggleAudio}
          aria-label={isAudioMuted ? 'Turn audio on' : 'Turn audio off'}
        >
          {isAudioMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          <span>{isAudioMuted ? 'Off' : 'On'}</span>
        </button>
        <button
          type="button"
          className="lc-chip-btn"
          onClick={() => setQuality((q) => (q === 'high' ? 'low' : 'high'))}
          title="Toggle graphics quality"
        >
          <SlidersHorizontal size={14} />
          <span>{quality === 'high' ? 'HD' : 'Eco'}</span>
        </button>
        {(phase === 'intro' || phase === 'running') && (
          <button
            type="button"
            className="lc-chip-btn is-gold"
            onClick={phase === 'intro' ? handleStartRun : handleSkipToGrab}
          >
            <SkipForward size={14} />
            <span>{phase === 'intro' ? 'Run' : 'Finale'}</span>
          </button>
        )}
      </div>

      {/* ---------- INTRO ---------- */}
      {phase === 'intro' && (
        <div className="lc-intro-overlay">
          <div className="lc-platform-tag">PLATFORM 3 · 05:55 PM</div>
          <h1 className="lc-title">
            LAST COACH
            <span>TO GANDHAAR</span>
          </h1>
          <p className="lc-subtitle">One girl. One train. Zero time management.</p>
          <div className="lc-intro-quote" aria-live="polite">
            {introBeat === 0 && '“Bas five minutes aur sone wali thi...”'}
            {introBeat === 1 && 'One jhumka missing & white sneakers under lehenga!'}
            {introBeat >= 2 && '“OH NO. PLATFORM 3! THE TRAIN IS LEAVING!”'}
          </div>
          <button type="button" className="lc-btn lc-btn-gold lc-btn-hero" onClick={handleStartRun}>
            RUN, MEHER, RUN!
          </button>
        </div>
      )}

      {/* ---------- COLOURFUL GAME HUD ---------- */}
      {phase === 'running' && (
        <>
          <div className="lc-run-hud">
            <div className="lc-stage-pill">{stage.badge}</div>
            <div className="lc-dist-pill">{distanceM}m</div>
            <div className="lc-progress-bar" role="progressbar" aria-label="Distance to last coach" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
              <div style={{ width: `${Math.round(progress * 100)}%` }} />
            </div>
            <div className="lc-score-pill" title="Power-ups collected">
              <Sparkles size={12} />
              <span>{collected}</span>
            </div>
            {hasShield && (
              <div className="lc-shield-badge" title="Safety Pin shield active">
                <Shield size={13} />
              </div>
            )}
            {batteryLow && (
              <div className="lc-battery-badge">
                <BatteryLow size={14} />
                <span>1%</span>
              </div>
            )}
          </div>

          {showSwipeHint && (
            <div className="lc-swipe-hint">
              SWIPE TO SURVIVE THE PLATFORM!
              <span>← / → Lane · ↑ Jump · ↓ Slide</span>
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

          {storyBeat === 'mom_call' && (
            <button type="button" className="lc-call-card" onClick={() => setStoryBeat(null)}>
              <PhoneCall size={18} />
              <div>
                <strong>MOM CALLING ❤️</strong>
                <span>&ldquo;Khana khaya?&rdquo; · Tap to decline</span>
              </div>
            </button>
          )}

          {storyBeat === 'group_chat' && (
            <div className="lc-chat-toast" role="status">
              <strong>GANDHAAR GANG 💃</strong>
              <span>WHERE ARE YOUUUUU 😭 · TRAIN JA RAHI HAI!!!</span>
            </div>
          )}

          {storyBeat === 'aunty_marks' && (
            <div className="lc-aunty-bubble" role="status">
              <strong>&ldquo;Arey beta! Ruko zara! Marks kitne aaye?&rdquo;</strong>
              <span>&ldquo;Internship lagi kya?&rdquo;</span>
            </div>
          )}

          {storyBeat === 'battery_dori' && (
            <div className="lc-dori-alert" role="status">
              <strong>BATTERY: 1% · LEHENGA DORI LOOSE!</strong>
              <span>Grab a safety pin &amp; catch the last coach!</span>
            </div>
          )}
        </>
      )}

      {/* ---------- QUICK, EXCITING SINGLE SWIPE-UP FINALE ---------- */}
      {phase === 'grab' && (
        <div className="lc-grab-overlay">
          {grabbed && (
            <div className="lc-marigold-burst" aria-hidden="true">
              {Array.from({ length: 22 }, (_, i) => (
                <span
                  key={i}
                  style={{
                    left: `${(i * 19 + 6) % 96}%`,
                    top: `${28 + (i % 5) * 12}%`,
                    background: i % 2 === 0 ? '#ff9f1c' : '#ffd84d',
                    animationDelay: `${(i % 6) * 0.04}s`,
                  }}
                />
              ))}
            </div>
          )}

          <div className="lc-grab-heading">
            <strong>{grabbed ? 'HANDS LOCKED! 🚂' : 'QUICK! GRAB THEIR HAND!'}</strong>
            <span>
              {grabbed
                ? 'Pulling Meher into the last coach...'
                : 'Swipe UP once to grab the reaching hand!'}
            </span>
          </div>

          {!grabbed && (
            <button
              type="button"
              className="lc-swipe-up-btn"
              onClick={triggerQuickGrab}
              aria-label="Swipe up or tap to grab the reaching hand"
            >
              <ArrowUp size={26} />
              <span>SWIPE UP!</span>
            </button>
          )}
        </div>
      )}

      {/* ---------- IMMEDIATE STAR REVEAL (MECHANICAL DEPARTURE BOARD) ---------- */}
      {phase === 'reveal' && (
        <div className="lc-reveal-overlay">
          <div className="lc-marigold-rain" aria-hidden="true">
            {Array.from({ length: 26 }, (_, i) => (
              <span
                key={i}
                style={{
                  left: `${(i * 23 + 4) % 98}%`,
                  animationDelay: `${(i % 8) * 0.22}s`,
                  background: i % 3 === 0 ? '#ff5fa2' : i % 2 === 0 ? '#ff9f1c' : '#ffd84d',
                }}
              />
            ))}
          </div>

          <div className="lc-star-card">
            {star.photo ? (
              <img src={star.photo} alt={star.name} className="lc-star-photo" />
            ) : (
              <div className="lc-star-emblem" aria-label="Mystery star silhouette">
                <span>★</span>
              </div>
            )}
          </div>

          <DepartureBoard text={star.name} sound={sound} />
          <p className="lc-star-quote">&ldquo;WAIT... YOU&apos;RE THE STAR?!&rdquo;</p>
          <p className="lc-star-role">{star.role}</p>
        </div>
      )}

      {/* ---------- COLOURFUL FINAL SELFIE & POSTER ---------- */}
      {phase === 'poster' && (
        <div className="lc-poster-overlay">
          <div className="lc-poster-card">
            <div className="lc-poster-top">PLATFORM 3 · GANDHAAR EXPRESS</div>
            <div className="lc-poster-visual">
              {star.photo ? (
                <img src={star.photo} alt={star.name} />
              ) : (
                <div className="lc-poster-star-placeholder">★</div>
              )}
              <div className="lc-poster-meher-tag">Meher · 1 jhumka · white sneakers</div>
            </div>
            <h2 className="lc-poster-title">MEHER MADE IT.</h2>
            <p className="lc-poster-att">ATTENDANCE: STILL 62%.</p>
            <p className="lc-poster-star">{star.name}</p>

            <div className="lc-poster-actions">
              <button type="button" className="lc-btn lc-btn-gold" onClick={handleSharePoster}>
                <Share2 size={15} />
                <span>{shareStatus || 'SHARE POSTER'}</span>
              </button>
              <button type="button" className="lc-btn lc-btn-cream" onClick={handleDownloadPoster}>
                <Download size={15} />
                <span>DOWNLOAD</span>
              </button>
              <button type="button" className="lc-btn lc-btn-dark" onClick={handleReplay}>
                <RotateCcw size={15} />
                <span>PLAY AGAIN</span>
              </button>
              {onClose && (
                <button type="button" className="lc-btn lc-btn-dark" onClick={onClose}>
                  <X size={15} />
                  <span>CLOSE</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
