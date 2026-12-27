import { CLUE_CATALOG } from './chapters.js';

// Photorealistic physical prop clues integrated into the projection film gate,
// 35mm film contact strip, and chapter posters.
// Zero emojis, zero Unicode icons, zero flat vector drawings.
export default function ClueSequence({
  clueId,
  clues = [],
  discoveredClues = [],
  accent = '#2ee58a',
  variant = 'projection',
  speed = 0,
  progress = 0,
}) {
  if (variant === 'poster') {
    return (
      <div className="cp2-poster-clues" aria-label="Chapter prop clues">
        {clues.map((id) => {
          const item = CLUE_CATALOG[id];
          if (!item) return null;
          return (
            <figure
              key={id}
              className="cp2-prop-plate"
              style={{ '--cp2-prop-accent': accent }}
            >
              <img
                src={item.src}
                alt={item.alt}
                className="cp2-prop-plate-img"
                draggable="false"
              />
              <span className="cp2-prop-plate-sheen" aria-hidden="true" />
            </figure>
          );
        })}
      </div>
    );
  }

  if (variant === 'strip') {
    const discoveredSet = new Set(discoveredClues);
    return (
      <div className="cp2-clue-strip" role="list" aria-label="Discovered reel clues">
        {clues.map((id, index) => {
          const item = CLUE_CATALOG[id];
          if (!item) return null;
          const isUnlocked = discoveredSet.has(id);
          const isActive = clueId === id;
          return (
            <div
              key={id}
              role="listitem"
              data-clue-id={id}
              data-clue-revealed={isUnlocked ? 'true' : 'false'}
              className={`cp2-strip-frame${isUnlocked ? ' is-revealed' : ''}${isActive ? ' is-active' : ''}`}
              style={{ '--cp2-prop-accent': accent }}
            >
              <span className="cp2-strip-index">0{index + 1}</span>
              {isUnlocked ? (
                <img
                  src={item.src}
                  alt={item.alt}
                  className="cp2-strip-img"
                  draggable="false"
                />
              ) : (
                <span className="cp2-strip-unexposed" aria-hidden="true" />
              )}
              <span className="cp2-strip-label">
                {isUnlocked ? item.label : 'UNEXPOSED'}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  const active = clueId ? CLUE_CATALOG[clueId] : null;
  if (!active) return null;

  return (
    <div
      key={active.id}
      className="cp2-clue-projection"
      data-projected-clue={active.id}
      style={{
        '--cp2-prop-accent': accent,
        '--cp2-clue-energy': Math.min(1, 0.35 + progress * 0.45 + speed * 0.35),
      }}
    >
      <img
        src={active.src}
        alt={active.alt}
        className="cp2-clue-projection-img"
        draggable="false"
      />
      <span className="cp2-clue-tint" aria-hidden="true" />
      <span className="cp2-clue-vignette" aria-hidden="true" />
    </div>
  );
}
