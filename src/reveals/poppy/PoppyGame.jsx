import { useCallback, useEffect, useMemo, useState } from 'react';
import { SkipForward, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useCinemaControls } from '../../pages/CinemaControlsContext';
import PoppyIntro from './PoppyIntro';
import CatchStage from './CatchStage';
import SneezeFinale from './SneezeFinale';
import { createPoppySound } from './sound';
import { DEFAULT_STAR, POPPY_STORAGE_KEY } from './config';
import './poppy.css';

/**
 * POPPY'S GREAT POPCORN SNEEZE
 * Drop-in replacement Star Reveal mini-game.
 * Accepts either `star: { name, role, photo }` or legacy props (`revealSrc`, `starName`, `starRole`).
 */
export default function PoppyGame({
  star: starProp,
  revealSrc,
  starName,
  starRole,
  inline = false,
  onComplete,
  onClose,
}) {
  const { isAudioMuted, toggleAudio } = useCinemaControls();
  const [sound] = useState(() => (typeof window !== 'undefined' ? createPoppySound() : null));
  const [mode, setMode] = useState('intro'); // intro | catch | finale
  const [runKey, setRunKey] = useState(0);
  const [calmerMotion, setCalmerMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );

  const star = useMemo(
    () => ({
      name: starProp?.name || starName || DEFAULT_STAR.name,
      role: starProp?.role || starProp?.tagline || starRole || DEFAULT_STAR.role,
      photo: starProp?.photo || revealSrc || DEFAULT_STAR.photo,
    }),
    [revealSrc, starName, starProp, starRole]
  );

  useEffect(() => {
    sound?.setMuted(isAudioMuted);
  }, [isAudioMuted, sound]);

  useEffect(() => () => sound?.close(), [sound]);

  const handleStartCatch = useCallback(() => {
    sound?.unlock();
    setMode('catch');
  }, [sound]);

  const handleAllCaught = useCallback(() => {
    setMode('finale');
  }, []);

  const handleFinaleComplete = useCallback(() => {
    try {
      window.localStorage.setItem(POPPY_STORAGE_KEY, '1');
    } catch {
      // ignore storage failure
    }
    onComplete?.();
  }, [onComplete]);

  const handleReplay = useCallback(() => {
    sound?.unlock();
    sound?.button();
    setRunKey((k) => k + 1);
    setMode('intro');
  }, [sound]);

  const handleSkip = () => {
    sound?.unlock();
    sound?.button();
    if (mode === 'intro') setMode('catch');
    else if (mode === 'catch') setMode('finale');
  };

  return (
    <div className={`pp-root${inline ? ' is-inline' : ''}${calmerMotion ? ' is-calm' : ''}`}>
      {/* Subtle vintage film grain & vignette */}
      <div className="pp-grain" aria-hidden="true" />
      <div className="pp-dust" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <span
            key={i}
            style={{
              left: `${(i * 19 + 8) % 96}%`,
              top: `${(i * 29 + 11) % 88}%`,
              animationDelay: `${i * 0.4}s`,
            }}
          />
        ))}
      </div>

      {/* Compact cinema HUD controls (reusing site's Audio On/Off state!) */}
      <div className="pp-top-bar">
        <button
          type="button"
          className="pp-top-btn"
          onClick={toggleAudio}
          aria-label={isAudioMuted ? 'Turn audio on' : 'Turn audio off'}
        >
          {isAudioMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          <span>{isAudioMuted ? 'Off' : 'On'}</span>
        </button>

        <button
          type="button"
          className="pp-top-btn"
          onClick={() => setCalmerMotion((c) => !c)}
          title="Toggle reduced animation mode"
        >
          <Sparkles size={14} />
          <span>{calmerMotion ? 'Calm' : 'Full'}</span>
        </button>

        {mode !== 'finale' && (
          <button type="button" className="pp-top-btn pp-top-gold" onClick={handleSkip}>
            <SkipForward size={14} />
            <span>{mode === 'intro' ? 'Play' : 'Sneeze'}</span>
          </button>
        )}
      </div>

      {mode === 'intro' && (
        <PoppyIntro
          key={`intro-${runKey}`}
          sound={sound}
          reducedMotion={calmerMotion}
          onStart={handleStartCatch}
        />
      )}

      {mode === 'catch' && (
        <CatchStage
          key={`catch-${runKey}`}
          sound={sound}
          reducedMotion={calmerMotion}
          onAllCaught={handleAllCaught}
        />
      )}

      {mode === 'finale' && (
        <SneezeFinale
          key={`finale-${runKey}`}
          star={star}
          sound={sound}
          reducedMotion={calmerMotion}
          onReplay={handleReplay}
          onClose={onClose}
          onComplete={handleFinaleComplete}
        />
      )}
    </div>
  );
}
