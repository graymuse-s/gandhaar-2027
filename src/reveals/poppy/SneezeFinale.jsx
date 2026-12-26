import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import PoppyCharacter from './PoppyCharacter';
import PopcornWipeCanvas from './PopcornWipeCanvas';
import { SNEEZE_HOLD_MS } from './config';

/** Glowing mystery centerpiece used ONLY when no star photo URL is provided yet. */
function MysteryStarFrame() {
  return (
    <div className="pp-mystery-star" aria-label="Mystery star silhouette awaiting official announcement">
      <svg viewBox="0 0 320 340">
        <defs>
          <radialGradient id="ppStarHalo" cx="50%" cy="42%" r="55%">
            <stop offset="0%" stopColor="rgba(255,222,110,0.45)" />
            <stop offset="100%" stopColor="rgba(255,222,110,0)" />
          </radialGradient>
        </defs>
        <circle cx="160" cy="170" r="145" fill="url(#ppStarHalo)" />
        <circle cx="160" cy="170" r="118" fill="none" stroke="#ffd152" strokeWidth="2.5" strokeDasharray="8 8" opacity="0.65" />
        <circle cx="160" cy="126" r="38" fill="#14040c" stroke="#ffd152" strokeWidth="4.5" />
        <path d="M90 298 C96 220, 126 178, 160 178 C194 178, 224 220, 230 298 Z" fill="#14040c" stroke="#ffd152" strokeWidth="4.5" />
        <text x="160" y="142" textAnchor="middle" fontSize="50" fontFamily="Rozha One, serif" fill="#ffe694">?</text>
      </svg>
    </div>
  );
}

/**
 * Finale experience:
 * buildup -> hold (interactive hold-to-sneeze!) -> blast (curtains fly away!) ->
 * wipe (physical popcorn canvas wipe!) -> reveal (real star!) -> pose (Poppy tiara wink!)
 */
export default function SneezeFinale({
  star,
  sound,
  reducedMotion = false,
  onReplay,
  onClose,
  onComplete,
}) {
  const [phase, setPhase] = useState(reducedMotion ? 'wipe' : 'buildup');
  const [buildupText, setBuildupText] = useState('Uh oh...');
  const [charge, setCharge] = useState(0); // 0..1
  const [holding, setHolding] = useState(false);
  const [failedSneeze, setFailedSneeze] = useState(false);
  const [curtainsBlown, setCurtainsBlown] = useState(reducedMotion);
  const [flash, setFlash] = useState(false);
  const [wipePct, setWipePct] = useState(0);

  const chargeRef = useRef(0);
  const holdingRef = useRef(false);
  const rafRef = useRef(0);
  const firedRef = useRef(false);

  const blastPieces = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => ({
        id: i,
        angle: (i / 30) * Math.PI * 2,
        dist: 120 + (i % 5) * 65,
        size: 16 + (i % 4) * 9,
        delay: (i % 6) * 0.04,
      })),
    []
  );

  const confetti = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        left: `${(i * 27 + 5) % 100}%`,
        delay: `${(i % 10) * 0.24}s`,
        dur: `${2.2 + (i % 5) * 0.45}s`,
        color: i % 4 === 0 ? '#fff5d4' : ['#ffd152', '#ff4f93', '#ff8c24'][i % 3],
      })),
    []
  );

  // Silent dramatic buildup before hold-to-sneeze unlocks
  useEffect(() => {
    if (reducedMotion || phase !== 'buildup') return undefined;
    const t1 = window.setTimeout(() => setBuildupText('Aa...'), 750);
    const t2 = window.setTimeout(() => setBuildupText('AAA...'), 1450);
    const t3 = window.setTimeout(() => setPhase('hold'), 2100);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [phase, reducedMotion]);

  const fireMegaSneeze = useCallback(() => {
    if (firedRef.current) return;
    firedRef.current = true;
    holdingRef.current = false;
    setHolding(false);
    setPhase('blast');
    setCurtainsBlown(true);
    sound?.sneezeBlast();
    window.setTimeout(() => sound?.popcornSplat(), 380);
    window.setTimeout(() => setPhase('wipe'), 1450);
  }, [sound]);

  // Smooth charge loop while player holds
  useEffect(() => {
    if (phase !== 'hold') return undefined;
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (holdingRef.current) {
        chargeRef.current = Math.min(1, chargeRef.current + (dt * 1000) / SNEEZE_HOLD_MS);
        sound?.updateSneezeBuild(chargeRef.current);
        setCharge(chargeRef.current);
      } else if (chargeRef.current > 0 && chargeRef.current < 1) {
        chargeRef.current = Math.max(0, chargeRef.current - dt * 1.15);
        setCharge(chargeRef.current);
      }
      rafRef.current = window.requestAnimationFrame(loop);
    };
    rafRef.current = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafRef.current);
  }, [phase, sound]);

  const beginHold = useCallback(() => {
    if (phase !== 'hold' || firedRef.current) return;
    sound?.unlock();
    setFailedSneeze(false);
    holdingRef.current = true;
    setHolding(true);
    sound?.startSneezeBuild();
  }, [phase, sound]);

  const endHold = useCallback(() => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    setHolding(false);
    if (chargeRef.current >= 0.94) {
      fireMegaSneeze();
    } else if (chargeRef.current > 0.14) {
      sound?.sneezeFail();
      setFailedSneeze(true);
      chargeRef.current = 0;
      setCharge(0);
    } else {
      sound?.stopSneezeBuild();
    }
  }, [fireMegaSneeze, sound]);

  // Keyboard hold support (Space / Enter)
  useEffect(() => {
    if (phase !== 'hold') return undefined;
    const onDown = (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
        e.preventDefault();
        beginHold();
      }
    };
    const onUp = (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        endHold();
      }
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [beginHold, endHold, phase]);

  // Reveal -> Pose beat with final camera flash
  const handleWipeComplete = useCallback(() => {
    setPhase('reveal');
    sound?.revealFanfare();
    window.setTimeout(() => {
      setPhase('pose');
      setFlash(true);
      sound?.cameraFlash();
      window.setTimeout(() => setFlash(false), 320);
      onComplete?.();
    }, reducedMotion ? 100 : 1850);
  }, [onComplete, reducedMotion, sound]);

  const ringRadius = 56;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - charge);
  const starName = star?.name || 'STAR REVEAL';
  const starRole = star?.role || 'Gandhaar 2027 · Special Screening';
  const isRevealed = phase === 'reveal' || phase === 'pose' || phase === 'wipe';

  return (
    <div className={`pp-finale phase-${phase}${holding ? ' is-charging' : ''}${curtainsBlown ? ' is-blown' : ''}`}>
      {/* Camera flash on Poppy's proud tiara pose */}
      {flash && <div className="pp-camera-flash" aria-hidden="true" />}

      {/* Golden stage spotlights sweeping in behind the reveal */}
      <div className={`pp-spotlights${isRevealed ? ' is-on' : ''}`} aria-hidden="true">
        <div className="pp-spot pp-spot-l" />
        <div className="pp-spot pp-spot-r" />
      </div>

      {/* Actual star sits underneath the popcorn-covered canvas so wiping physically uncovers it! */}
      {isRevealed && (
        <div className={`pp-star-layer${phase === 'reveal' || phase === 'pose' ? ' is-front' : ''}`}>
          <div className="pp-star-frame">
            {star?.photo ? (
              <img className="pp-star-photo" src={star.photo} alt={starName} />
            ) : (
              <MysteryStarFrame />
            )}
          </div>

          <div className="pp-marquee-card">
            <h2 className="pp-marquee-name">{starName}</h2>
            {starRole && <p className="pp-star-role">{starRole}</p>}
          </div>

          {(phase === 'reveal' || phase === 'pose') && !reducedMotion && (
            <div className="pp-confetti-layer" aria-hidden="true">
              {confetti.map((c) => (
                <i
                  key={c.id}
                  style={{
                    left: c.left,
                    background: c.color,
                    animationDelay: c.delay,
                    animationDuration: c.dur,
                  }}
                />
              ))}
            </div>
          )}

          {/* Poppy's proud empty-tub final pose beside the star! */}
          {phase === 'pose' && (
            <div className="pp-final-pose">
              <div className="pp-final-poppy">
                <svg viewBox="0 0 280 300" overflow="visible">
                  <PoppyCharacter fillRatio={0} mood="proud" tiara />
                </svg>
              </div>
              <div className="pp-final-caption">
                <p className="pp-did-it">&ldquo;I DID IT! I MADE A STAR!&rdquo;</p>
                <span className="pp-final-star-name">{starName}</span>
                <div className="pp-final-actions">
                  <button type="button" className="pp-btn pp-btn-gold" onClick={onReplay}>
                    <RotateCcw size={15} />
                    <span>Play Again</span>
                  </button>
                  {onClose && (
                    <button type="button" className="pp-btn pp-btn-cream" onClick={onClose}>
                      <X size={15} />
                      <span>Close</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Velvet curtains that physically blow away on AAA-CHOOOOOO! */}
      <div className={`pp-finale-curtains${curtainsBlown ? ' is-blown-away' : ''}`} aria-hidden="true">
        <div className="pp-curtain pp-curtain-l" />
        <div className="pp-curtain pp-curtain-r" />
      </div>

      {/* Phase A & B: Dramatic buildup & interactive Hold-to-Sneeze */}
      {(phase === 'buildup' || phase === 'hold') && (
        <div className="pp-sneeze-stage">
          <div className="pp-sneeze-bubble" role="status" aria-live="polite">
            {phase === 'buildup' && buildupText}
            {phase === 'hold' && (
              charge >= 0.94
                ? 'LET IT GOOOO!'
                : failedSneeze
                ? 'Hup! Almost! Hold a little longer!'
                : 'HOLD TO BUILD THE BIGGEST SNEEZE!'
            )}
          </div>

          <div
            className={`pp-sneeze-poppy${holding ? ' is-vibrating' : ''}`}
            style={{ transform: `scale(${1 + charge * 0.14})` }}
          >
            <svg viewBox="0 0 280 300" overflow="visible">
              <PoppyCharacter
                fillRatio={1}
                mood={failedSneeze ? 'embarrassed' : 'sneezeCharge'}
                sneezeCharge={charge}
                rimBabies={9}
              />
            </svg>
          </div>

          {phase === 'hold' && (
            <button
              type="button"
              className={`pp-hold-btn${charge >= 0.94 ? ' is-ready' : ''}`}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture?.(e.pointerId);
                beginHold();
              }}
              onPointerUp={endHold}
              onPointerCancel={endHold}
              onPointerLeave={endHold}
              aria-label="Hold to charge Poppy's giant sneeze"
            >
              <svg viewBox="0 0 132 132" className="pp-hold-ring" aria-hidden="true">
                <circle cx="66" cy="66" r={ringRadius} fill="none" stroke="rgba(255,243,210,0.22)" strokeWidth="10" />
                <circle
                  cx="66"
                  cy="66"
                  r={ringRadius}
                  fill="none"
                  stroke={charge >= 0.94 ? '#fff4b0' : '#ffc43d'}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                  transform="rotate(-90 66 66)"
                />
              </svg>
              <span>{charge >= 0.94 ? 'RELEASE!' : 'HOLD!'}</span>
            </button>
          )}
        </div>
      )}

      {/* Phase C: AAA-CHOOOOOO explosion! */}
      {phase === 'blast' && (
        <div className="pp-blast-layer" role="status" aria-live="polite">
          <div className="pp-blast-word">AAA-CHOOOOOO!</div>
          <div className="pp-blast-poppy">
            <svg viewBox="0 0 280 300" overflow="visible">
              <PoppyCharacter fillRatio={0.2} mood="sneezeBlast" />
            </svg>
          </div>
          {!reducedMotion && (
            <div className="pp-blast-popcorn" aria-hidden="true">
              {blastPieces.map((b) => (
                <span
                  key={b.id}
                  style={{
                    width: `${b.size}px`,
                    height: `${b.size}px`,
                    '--tx': `${Math.cos(b.angle) * b.dist}px`,
                    '--ty': `${Math.sin(b.angle) * b.dist}px`,
                    animationDelay: `${b.delay}s`,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Phase D: Physical swipe-to-wipe popcorn overlay! */}
      {phase === 'wipe' && (
        <PopcornWipeCanvas
          active
          reducedMotion={reducedMotion}
          onProgress={setWipePct}
          onWipeTick={() => sound?.wipeTick()}
          onComplete={handleWipeComplete}
        />
      )}

      {/* Subtle screen-reader confirmation */}
      <span className="pp-sr-only" aria-live="polite">
        {phase === 'wipe' ? `Wiping screen ${wipePct} percent` : ''}
      </span>
    </div>
  );
}
