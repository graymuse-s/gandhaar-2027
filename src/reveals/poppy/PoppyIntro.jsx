import { useEffect, useState } from 'react';
import PoppyCharacter from './PoppyCharacter';
import { KernelSprite } from './KernelArt';

/**
 * Short, charming cinema intro:
 * push1 -> boing -> blink -> babyDrop -> title (ready for LET'S GET POPPIN'!)
 */
export default function PoppyIntro({ sound, reducedMotion, onStart }) {
  const [beat, setBeat] = useState(reducedMotion ? 'title' : 'push1');

  useEffect(() => {
    if (reducedMotion) return undefined;
    const timers = [];
    const later = (fn, ms) => timers.push(window.setTimeout(fn, ms));

    later(() => {
      setBeat('push2');
    }, 850);
    later(() => {
      setBeat('boing');
      sound?.curtainBoing();
    }, 1550);
    later(() => {
      setBeat('blink');
    }, 2250);
    later(() => {
      setBeat('babyDrop');
      sound?.babyWheee();
    }, 2950);
    later(() => {
      setBeat('title');
      sound?.giggle();
    }, 4550);

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [reducedMotion, sound]);

  const poppyMood =
    beat === 'boing'
      ? 'shocked'
      : beat === 'blink'
      ? 'embarrassed'
      : beat === 'babyDrop'
      ? 'excited'
      : beat === 'title'
      ? 'puffy'
      : 'idle';

  const handlePlay = () => {
    sound?.unlock();
    sound?.button();
    onStart?.();
  };

  return (
    <div className={`pp-intro beat-${beat}`}>
      {/* Jammed burgundy velvet curtains behind Poppy */}
      <div className="pp-intro-curtains" aria-hidden="true">
        <div className="pp-curtain pp-curtain-l" />
        <div className="pp-curtain pp-curtain-r" />
      </div>

      {/* Warm golden projector beam + floating dust motes */}
      <div className="pp-intro-beam" aria-hidden="true" />

      <div className="pp-intro-stage">
        {/* Title reveal */}
        {(beat === 'title' || reducedMotion) && (
          <div className="pp-intro-title-wrap">
            <h1 className="pp-title">
              POPPY&apos;S GREAT
              <span>POPCORN SNEEZE!</span>
            </h1>
            <p className="pp-subtitle">20 little kernels. One VERY big sneeze.</p>
          </div>
        )}

        {/* Parachuting baby messenger */}
        {(beat === 'babyDrop' || beat === 'title') && (
          <div className={`pp-intro-baby${beat === 'title' ? ' is-landed' : ''}`}>
            <KernelSprite kind="normal" mood="happy" />
            <div className="pp-intro-speech">
              &ldquo;If all 20 of us sneeze together...&rdquo;
            </div>
          </div>
        )}

        {/* Action hint during brief gag */}
        {beat === 'push1' && <span className="pp-intro-caption">Hnnn... push!</span>}
        {beat === 'push2' && <span className="pp-intro-caption">Come on, curtain!</span>}
        {beat === 'boing' && <span className="pp-intro-caption pp-boing-text">BOING!</span>}

        {/* Poppy trying to budge the jammed curtain */}
        <div className={`pp-intro-poppy-wrap beat-${beat}`}>
          <svg viewBox="0 0 280 300" overflow="visible" aria-label="Poppy pushing the jammed cinema curtain">
            <PoppyCharacter
              fillRatio={beat === 'title' ? 0.14 : 0}
              mood={poppyMood}
              eyeOffset={beat === 'babyDrop' ? { x: 0, y: -4 } : { x: 0, y: 0 }}
              blinking={beat === 'blink'}
              rimBabies={beat === 'title' ? 1 : 0}
            />
          </svg>
        </div>

        <div className="pp-intro-cta">
          <button
            type="button"
            className={`pp-btn pp-btn-gold pp-btn-hero${beat === 'title' ? ' is-ready' : ''}`}
            onClick={handlePlay}
          >
            LET&apos;S GET POPPIN&apos;!
          </button>
        </div>
      </div>
    </div>
  );
}
