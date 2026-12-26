import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BatteryLow,
  Download,
  PhoneCall,
  RotateCcw,
  Share2,
  Shield,
  SkipForward,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useCinemaControls } from '../../pages/CinemaControlsContext';
import { LastCoachEngine } from './LastCoachEngine';
import DepartureBoard from './DepartureBoard';
import { createLastCoachSound } from './sound';
import { DEFAULT_STAR, GRAB_HOLD_MS, STAGES, STORAGE_KEY } from './config';
import { downloadPoster, sharePoster } from './posterGenerator';
import './lastCoach.css';

/**
 * LAST COACH TO GANDHAAR — 3D Bollywood railway-platform runner & Star Reveal.
 * Accepts `star: { name, role, photo }` or legacy props (`revealSrc`, `starName`, `starRole`).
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
  const [stage, setStage] = useState(STAGES[0]);
  const [toast, setToast] = useState(null);
  const [powerupBanner, setPowerupBanner] = useState(null);
  const [hasShield, setHasShield] = useState(false);
  const [storyBeat, setStoryBeat] = useState(null); // mom_call | group_chat | aunty_marks | battery_dori
  const [batteryLow, setBatteryLow] = useState(false);
  const [showSwipeHint, setShowSwipeHint] = useState(true);

  // Hand-grab finale state
  const [grabPct, setGrabPct] = useState(0);
  const [holding, setHolding] = useState(false);
  const [grabSlipMsg, setGrabSlipMsg] = useState('');
  const [handsLocked, setHandsLocked] = useState(false);
  const [flash, setFlash] = useState(false);
  const [shareStatus, setShareStatus] = useState('');

  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const touchStartRef = useRef(null);
  const holdingRef = useRef(false);
  const grabRef = useRef(0);
  const grabRafRef = useRef(0);
  const lockedRef = useRef(false);
  const beatTimerRef = useRef(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((text, color = '#ffd152') => {
    setToast({ id: Date.now(), text, color });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 1500);
  }, []);

  const showStoryBeat = useCallback((beatId, ms = 4200) => {
    setStoryBeat(beatId);
    if (beatId === 'battery_dori') setBatteryLow(true);
    if (beatTimerRef.current) window.clearTimeout(beatTimerRef.current);
    beatTimerRef.current = window.setTimeout(() => setStoryBeat(null), ms);
  }, []);

  // Sync mute state with global Gandhaar Audio toggle
  useEffect(() => {
    sound?.setMuted(isAudioMuted);
  }, [isAudioMuted, sound]);

  // Dispose sound & timers on unmount
  useEffect(
    () => () => {
      if (beatTimerRef.current) window.clearTimeout(beatTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      sound?.close();
    },
    [sound]
  );

  // Brief intro line sequence
  useEffect(() => {
    if (phase !== 'intro') return undefined;
    const t1 = window.setTimeout(() => setIntroBeat(1), 1250);
    const t2 = window.setTimeout(() => setIntroBeat(2), 2450);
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
        onProgress: (p) => setProgress(p),
        onStageChange: (st) => {
          setStage(st);
          showToast(st.name, '#ffe285');
        },
        onPowerup: (kind, info) => {
          setPowerupBanner({ kind, label: info.label, color: info.color });
          window.setTimeout(() => setPowerupBanner(null), Math.min(2600, info.duration * 750));
        },
        onShieldChange: (val) => setHasShield(val),
        onToast: (txt, color) => showToast(txt, color),
        onStoryBeat: (id) => showStoryBeat(id),
        onReachFinale: () => {
          setStoryBeat(null);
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

  // Hide swipe tutorial once user starts moving
  const dismissHint = () => {
    if (showSwipeHint) setShowSwipeHint(false);
  };

  const handleStartRun = () => {
    sound?.unlock();
    sound?.button();
    setStoryBeat(null);
    setBatteryLow(false);
    setHasShield(false);
    setProgress(0);
    setStage(STAGES[0]);
    setShowSwipeHint(true);
    setPhase('running');
    engineRef.current?.setMode('running');
  };

  const handleSkipToGrab = () => {
    sound?.unlock();
    sound?.button();
    setStoryBeat(null);
    setGrabPct(0);
    grabRef.current = 0;
    lockedRef.current = false;
    setHandsLocked(false);
    setGrabSlipMsg('');
    setPhase('grab');
    engineRef.current?.setMode('finale');
  };

  const handleReplay = () => {
    sound?.unlock();
    sound?.button();
    setGrabPct(0);
    grabRef.current = 0;
    lockedRef.current = false;
    setHandsLocked(false);
    setGrabSlipMsg('');
    setShareStatus('');
    setIntroBeat(0);
    setPhase('intro');
    engineRef.current?.setMode('intro');
  };

  // Keyboard controls for accessibility & desktop
  useEffect(() => {
    if (phase !== 'running') return undefined;
    const onKey = (e) => {
      const k = e.key.toLowerCase();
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
    if (phase !== 'running') return;
    sound?.unlock();
    touchStartRef.current = { x: e.clientX, y: e.clientY, done: false };
  };
  const onPointerMove = (e) => {
    if (phase !== 'running' || !touchStartRef.current || touchStartRef.current.done) return;
    const dx = e.clientX - touchStartRef.current.x;
    const dy = e.clientY - touchStartRef.current.y;
    if (Math.hypot(dx, dy) < 28) return;
    touchStartRef.current.done = true;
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

  // Interactive Hold-to-Grab Train Finale loop
  const completeHandLock = useCallback(() => {
    if (lockedRef.current) return;
    lockedRef.current = true;
    holdingRef.current = false;
    setHolding(false);
    setHandsLocked(true);
    setGrabPct(100);
    sound?.handsLock();
    engineRef.current?.setMode('revealed');

    window.setTimeout(() => {
      setPhase('reveal');
      window.setTimeout(() => {
        setFlash(true);
        sound?.cameraFlash();
        window.setTimeout(() => setFlash(false), 320);
        setPhase('poster');
        try {
          window.localStorage.setItem(STORAGE_KEY, '1');
        } catch {
          // ignore
        }
        onComplete?.();
      }, 3400);
    }, 1100);
  }, [onComplete, sound]);

  useEffect(() => {
    if (phase !== 'grab') return undefined;
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (lockedRef.current) return;
      if (holdingRef.current) {
        // Dramatic micro-slip sensation right around 35–42%!
        const rate = grabRef.current > 0.34 && grabRef.current < 0.43 ? 0.65 : 1.0;
        grabRef.current = Math.min(1, grabRef.current + ((dt * 1000) / GRAB_HOLD_MS) * rate);
        sound?.updateTension(grabRef.current);
        engineRef.current?.setGrabProgress(grabRef.current);
        setGrabPct(Math.round(grabRef.current * 100));
        if (grabRef.current >= 1) {
          completeHandLock();
          return;
        }
      } else if (grabRef.current > 0) {
        grabRef.current = Math.max(0, grabRef.current - dt * 0.45);
        engineRef.current?.setGrabProgress(grabRef.current);
        setGrabPct(Math.round(grabRef.current * 100));
      }
      grabRafRef.current = window.requestAnimationFrame(loop);
    };
    grabRafRef.current = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(grabRafRef.current);
  }, [completeHandLock, phase, sound]);

  const startGrabHold = () => {
    if (lockedRef.current) return;
    sound?.unlock();
    setGrabSlipMsg('');
    holdingRef.current = true;
    setHolding(true);
    sound?.startTension();
  };
  const endGrabHold = () => {
    if (!holdingRef.current || lockedRef.current) return;
    holdingRef.current = false;
    setHolding(false);
    sound?.handSlip();
    setGrabSlipMsg('Almost! Fingers slipped — keep holding!');
  };

  // Space / Enter hold during grab finale
  useEffect(() => {
    if (phase !== 'grab') return undefined;
    const dn = (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
        e.preventDefault();
        startGrabHold();
      }
    };
    const up = (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        endGrabHold();
      }
    };
    window.addEventListener('keydown', dn);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', dn);
      window.removeEventListener('keyup', up);
    };
  });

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

  const gapPx = Math.max(0, 118 - grabPct * 1.18); // hands physically close together!

  return (
    <div
      className={`lc-root${inline ? ' is-inline' : ''} phase-${phase}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {/* Live 3D Indian railway station canvas */}
      <canvas ref={canvasRef} className={`lc-canvas${webglFallback ? ' is-hidden' : ''}`} />
      {webglFallback && (
        <div className="lc-fallback-bg" aria-hidden="true">
          <div className="lc-fallback-train">GANDHAAR EXPRESS · PLATFORM 3</div>
        </div>
      )}

      {/* Golden film vignette & camera flash */}
      <div className="lc-vignette" aria-hidden="true" />
      {flash && <div className="lc-flash" aria-hidden="true" />}

      {/* Compact cinema controls (reuses Gandhaar Audio toggle!) */}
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
            {introBeat === 1 && 'Wait — one jhumka missing & sneakers under lehenga?!'}
            {introBeat >= 2 && '“OH NO. PLATFORM 3! THE TRAIN IS LEAVING!”'}
          </div>
          <button type="button" className="lc-btn lc-btn-gold lc-btn-hero" onClick={handleStartRun}>
            RUN, MEHER, RUN!
          </button>
        </div>
      )}

      {/* ---------- RUNNING HUD & STORY BEATS ---------- */}
      {phase === 'running' && (
        <>
          <div className="lc-run-hud">
            <div className="lc-stage-pill">{stage.badge}</div>
            <div className="lc-progress-bar" role="progressbar" aria-label="Distance to last coach" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
              <div style={{ width: `${Math.round(progress * 100)}%` }} />
            </div>
            {hasShield && (
              <div className="lc-shield-badge" title="Safety Pin wardrobe protection active">
                <Shield size={13} />
                <span>Pin</span>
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

          {/* Story Interruption: Mom Calling */}
          {storyBeat === 'mom_call' && (
            <button
              type="button"
              className="lc-call-card"
              onClick={() => setStoryBeat(null)}
              aria-label="Swipe or tap to dismiss Mom calling"
            >
              <PhoneCall size={18} />
              <div>
                <strong>MOM CALLING ❤️</strong>
                <span>&ldquo;Khana khaya?&rdquo; · Tap to decline</span>
              </div>
            </button>
          )}

          {/* Story Interruption: Group Chat (original non-WhatsApp style) */}
          {storyBeat === 'group_chat' && (
            <div className="lc-chat-toast" role="status">
              <strong>GANDHAAR GANG 💃</strong>
              <span>WHERE ARE YOUUUUU 😭 · TRAIN JA RAHI HAI!!!</span>
            </div>
          )}

          {/* Story Interruption: Aunty Marks Question */}
          {storyBeat === 'aunty_marks' && (
            <div className="lc-aunty-bubble" role="status">
              <strong>&ldquo;Arey beta! Ruko zara! Marks kitne aaye?&rdquo;</strong>
              <span>&ldquo;Internship lagi kya?&rdquo;</span>
            </div>
          )}

          {/* Story Interruption: 1% Battery + Lehenga Dori */}
          {storyBeat === 'battery_dori' && (
            <div className="lc-dori-alert" role="status">
              <strong>BATTERY: 1% · LEHENGA DORI LOOSE!</strong>
              <span>Grab a safety pin &amp; catch the train!</span>
            </div>
          )}
        </>
      )}

      {/* ---------- INTERACTIVE HOLD-TO-GRAB FINALE ---------- */}
      {phase === 'grab' && (
        <div className="lc-grab-overlay">
          <div className="lc-grab-heading">
            <strong>{handsLocked ? 'CAUGHT IT!!' : 'HOLD TO REACH THE LAST COACH!'}</strong>
            <span>{grabSlipMsg || 'Stretch closer — don’t let go!'}</span>
          </div>

          {/* Visual hand-connection silhouette closing dynamically as you hold */}
          <div className={`lc-hands-scene${handsLocked ? ' is-locked' : ''}`} aria-hidden="true">
            <div className="lc-hand lc-hand-star" style={{ transform: `translateX(${-gapPx * 0.48}px)` }}>
              <span>TRAIN HAND</span>
            </div>
            <div className="lc-hand lc-hand-meher" style={{ transform: `translateX(${gapPx * 0.48}px)` }}>
              <span>MEHER</span>
            </div>
            {handsLocked && <div className="lc-hand-spark">✦</div>}
          </div>

          <button
            type="button"
            className={`lc-hold-btn${holding ? ' is-active' : ''}`}
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.setPointerCapture?.(e.pointerId);
              startGrabHold();
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              endGrabHold();
            }}
            onPointerCancel={endGrabHold}
            onPointerLeave={endGrabHold}
          >
            <div className="lc-hold-fill" style={{ width: `${grabPct}%` }} />
            <span>{handsLocked ? 'LOCKED!' : `HOLD · ${grabPct}%`}</span>
          </button>
        </div>
      )}

      {/* ---------- STAR REVEAL (MECHANICAL DEPARTURE BOARD) ---------- */}
      {phase === 'reveal' && (
        <div className="lc-reveal-overlay">
          <div className="lc-marigold-rain" aria-hidden="true">
            {Array.from({ length: 24 }, (_, i) => (
              <span
                key={i}
                style={{
                  left: `${(i * 23 + 4) % 98}%`,
                  animationDelay: `${(i % 8) * 0.25}s`,
                  background: i % 2 === 0 ? '#ff9f1c' : '#ffd152',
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
          <p className="lc-star-role">{star.role}</p>
        </div>
      )}

      {/* ---------- FINAL SELFIE & SHAREABLE POSTER ---------- */}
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
