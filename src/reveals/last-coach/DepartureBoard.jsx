import { useEffect, useState } from 'react';

const FLIP_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ';

/**
 * Vintage Indian railway mechanical split-flap departure board.
 * Flips character-by-character to reveal: NEXT STOP: [ACTUAL STAR NAME]
 */
export default function DepartureBoard({ text = 'STAR REVEAL', sound, reducedMotion = false }) {
  const target = String(text || 'STAR REVEAL').toUpperCase();
  const [display, setDisplay] = useState(
    reducedMotion ? target : target.replace(/[^ ]/g, '·')
  );

  useEffect(() => {
    if (reducedMotion) return undefined;
    let tick = 0;
    const settled = target.split('').map(() => false);
    const iv = window.setInterval(() => {
      tick += 1;
      let done = true;
      const next = target
        .split('')
        .map((ch, i) => {
          if (ch === ' ') return ' ';
          if (settled[i]) return ch;
          if (tick >= 4 + i * 2) {
            settled[i] = true;
            return ch;
          }
          done = false;
          return FLIP_CHARS[(tick * 3 + i * 7) % FLIP_CHARS.length];
        })
        .join('');
      setDisplay(next);
      if (tick % 2 === 1) sound?.flipTick();
      if (done) window.clearInterval(iv);
    }, 55);
    return () => window.clearInterval(iv);
  }, [reducedMotion, sound, target]);

  return (
    <div className="lc-board" aria-label={`Next stop: ${target}`}>
      <div className="lc-board-kicker">NEXT STOP · PLATFORM 3</div>
      <div className="lc-board-flaps" aria-hidden="true">
        {display.split('').map((ch, i) => (
          <span key={i} className={`lc-flap${ch === ' ' ? ' is-space' : ''}`}>
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        ))}
      </div>
    </div>
  );
}
