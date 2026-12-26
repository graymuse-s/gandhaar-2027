const INK = '#3b1020';

/**
 * Original SVG art for Poppy's falling kernel babies, special drops,
 * greedy cinema pigeon, and progressive 4-part star silhouette.
 */
export function KernelSprite({ kind = 'normal', mood = 'wheee', glowing = false, crying = false }) {
  if (kind === 'golden') {
    return (
      <svg viewBox="0 0 68 82" className="pp-sprite pp-sprite-golden" aria-hidden="true">
        <defs>
          <radialGradient id="ppGoldCore" cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#fffbd1" />
            <stop offset="55%" stopColor="#ffd34d" />
            <stop offset="100%" stopColor="#c97b0e" />
          </radialGradient>
        </defs>
        <g className="pp-chute">
          <path d="M12 24 C16 4, 52 4, 56 24 Z" fill="#ffd859" stroke={INK} strokeWidth="2.5" />
          <path d="M24 24 C27 7, 41 7, 44 24" fill="#fff5be" opacity="0.7" />
          <line x1="15" y1="24" x2="27" y2="44" stroke="#fff3c9" strokeWidth="1.6" />
          <line x1="53" y1="24" x2="41" y2="44" stroke="#fff3c9" strokeWidth="1.6" />
        </g>
        <circle cx="34" cy="56" r="22" fill="rgba(255, 224, 96, 0.34)" />
        <g className="pp-kernel-body">
          <path
            d="M21 58 C12 52, 16 39, 27 42 C30 33, 42 33, 45 43 C56 41, 59 54, 49 60 C52 70, 39 76, 33 70 C24 76, 15 68, 21 58 Z"
            fill="url(#ppGoldCore)"
            stroke={INK}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="29" cy="54" r="3" fill={INK} />
          <circle cx="39" cy="54" r="3" fill={INK} />
          <circle cx="30" cy="53" r="1.1" fill="#fff" />
          <circle cx="40" cy="53" r="1.1" fill="#fff" />
          <path d="M30 60 Q34 65 38 60" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <text x="8" y="42" fontSize="12" fill="#fff4a8">✦</text>
          <text x="53" y="38" fontSize="10" fill="#fff4a8">✦</text>
        </g>
      </svg>
    );
  }

  if (kind === 'burnt') {
    return (
      <svg viewBox="0 0 64 78" className="pp-sprite pp-sprite-burnt" aria-hidden="true">
        <g className="pp-smoke-puff" opacity="0.72">
          <circle cx="22" cy="18" r="6" fill="#7c6d71" />
          <circle cx="33" cy="13" r="8" fill="#5b4e52" />
          <circle cx="44" cy="19" r="5" fill="#7c6d71" />
        </g>
        <g className="pp-kernel-body">
          <path
            d="M19 52 C10 46, 14 32, 26 35 C29 26, 41 27, 44 36 C54 34, 57 48, 47 54 C49 65, 36 70, 31 64 C22 70, 13 62, 19 52 Z"
            fill="#4d2c20"
            stroke="#200b0c"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M22 44 L30 48" stroke="#ffb36b" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M42 44 L34 48" stroke="#ffb36b" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="26" cy="51" r="2.6" fill="#ff9f43" />
          <circle cx="38" cy="51" r="2.6" fill="#ff9f43" />
          <path d="M27 59 Q32 54 37 59" fill="none" stroke="#200b0c" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  if (kind === 'butter') {
    return (
      <svg viewBox="0 0 60 68" className="pp-sprite pp-sprite-butter" aria-hidden="true">
        <path
          d="M30 8 C30 8, 50 32, 50 45 C50 56, 41 62, 30 62 C19 62, 10 56, 10 45 C10 32, 30 8, 30 8 Z"
          fill="#ffd94a"
          stroke={INK}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path d="M20 42 C20 35, 25 28, 28 24" fill="none" stroke="#fff7c2" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="24" cy="45" rx="2.4" ry="3" fill={INK} />
        <ellipse cx="36" cy="45" rx="2.4" ry="3" fill={INK} />
        <path d="M25 52 Q30 56 35 52" fill="none" stroke={INK} strokeWidth="2.1" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'chilli') {
    return (
      <svg viewBox="0 0 64 70" className="pp-sprite pp-sprite-chilli" aria-hidden="true">
        <path d="M40 16 C43 9, 49 7, 52 10" fill="none" stroke="#2a8a3e" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M36 16 L45 20" stroke="#2a8a3e" strokeWidth="4" strokeLinecap="round" />
        <path
          d="M42 18 C50 28, 42 54, 14 58 C24 44, 29 30, 35 19 Z"
          fill="#ef233c"
          stroke={INK}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path d="M36 27 C34 38, 28 46, 22 51" fill="none" stroke="#ff8fa3" strokeWidth="3" strokeLinecap="round" />
        <circle cx="34" cy="34" r="2.2" fill="#fff59d" />
        <circle cx="41" cy="36" r="2.2" fill="#fff59d" />
      </svg>
    );
  }

  // Normal adorable popcorn kernel baby with miniature parachute!
  return (
    <svg
      viewBox="0 0 64 80"
      className={`pp-sprite pp-sprite-normal${glowing ? ' is-glowing' : ''}${crying ? ' is-crying' : ''}`}
      aria-hidden="true"
    >
      {glowing && <circle cx="32" cy="54" r="26" fill="rgba(255, 232, 133, 0.32)" />}
      {!crying && (
        <g className="pp-chute">
          <path d="M10 24 C14 5, 50 5, 54 24 Z" fill="#fff3d8" stroke={INK} strokeWidth="2.4" />
          <path d="M23 24 C25 7, 39 7, 41 24 Z" fill="#e1264a" stroke={INK} strokeWidth="1.8" />
          <line x1="13" y1="24" x2="25" y2="43" stroke={glowing ? '#ffe89c' : '#fff3d8'} strokeWidth="1.6" />
          <line x1="51" y1="24" x2="39" y2="43" stroke={glowing ? '#ffe89c' : '#fff3d8'} strokeWidth="1.6" />
          <line x1="32" y1="24" x2="32" y2="41" stroke={glowing ? '#ffe89c' : '#fff3d8'} strokeWidth="1.4" />
        </g>
      )}
      <g className="pp-kernel-body">
        {/* Tiny kicking feet */}
        <path d="M26 67 L24 73 M38 67 L40 73" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
        {/* Fluffy popcorn cloud */}
        <path
          d="M19 56 C10 50, 14 37, 25 40 C28 31, 40 31, 43 41 C53 39, 57 52, 47 58 C50 68, 37 73, 32 67 C23 73, 14 66, 19 56 Z"
          fill={glowing ? '#fff6c2' : '#fff6de'}
          stroke={INK}
          strokeWidth="2.7"
          strokeLinejoin="round"
        />
        {/* Warm butter tint */}
        <ellipse cx="32" cy="60" rx="11" ry="5" fill="#ffd978" opacity="0.55" />
        {/* Tiny waving arms */}
        <path
          d={crying ? 'M16 53 L11 49 M48 53 L53 49' : 'M17 51 L11 44 M47 51 L53 44'}
          stroke={INK}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Face */}
        {crying ? (
          <>
            <path d="M24 51 Q27 48 30 51" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M34 51 Q37 48 40 51" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M26 54 Q23 59 24 63" fill="none" stroke="#64d6ff" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M38 54 Q41 59 40 63" fill="none" stroke="#64d6ff" strokeWidth="2.6" strokeLinecap="round" />
            <ellipse cx="32" cy="60" rx="4" ry="3.2" fill="#c2185b" stroke={INK} strokeWidth="1.6" />
          </>
        ) : (
          <>
            <circle cx="26.5" cy="52" r="2.8" fill={INK} />
            <circle cx="37.5" cy="52" r="2.8" fill={INK} />
            <circle cx="27.4" cy="51" r="1.05" fill="#fff" />
            <circle cx="38.4" cy="51" r="1.05" fill="#fff" />
            <ellipse cx="22.5" cy="56.5" rx="2.7" ry="1.5" fill="#ff84a6" opacity="0.82" />
            <ellipse cx="41.5" cy="56.5" rx="2.7" ry="1.5" fill="#ff84a6" opacity="0.82" />
            {mood === 'wheee' ? (
              <ellipse cx="32" cy="58.5" rx="3.2" ry="3.6" fill="#d7193f" stroke={INK} strokeWidth="1.6" />
            ) : (
              <path d="M28.5 57.5 Q32 61.5 35.5 57.5" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
            )}
          </>
        )}
      </g>
    </svg>
  );
}

/** Funny mischievous cinema pigeon (Stage 3). */
export function PigeonSprite({ offended = false, flapping = true }) {
  return (
    <svg viewBox="0 0 112 86" className={`pp-pigeon-svg${offended ? ' is-offended' : ''}`} aria-hidden="true">
      {/* Tail feathers */}
      <path d="M18 46 L4 36 L8 52 L3 60 L22 56 Z" fill="#5e6d88" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
      {/* Back wing */}
      <g className={flapping ? 'pp-wing-flap' : ''}>
        <path d="M40 34 C30 8, 56 4, 62 28 Z" fill="#7c8da8" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
      </g>
      {/* Plump body */}
      <ellipse cx="52" cy="48" rx="30" ry="22" fill="#8fa0ba" stroke={INK} strokeWidth="3" />
      {/* Iridescent purple-teal neck patch */}
      <path d="M64 30 C76 28, 84 40, 74 52 C66 48, 60 39, 64 30 Z" fill="#6f4fa3" opacity="0.65" />
      {/* Head */}
      <circle cx="78" cy="29" r="14" fill="#9aaac2" stroke={INK} strokeWidth="3" />
      {/* Googly funny eyes */}
      <circle cx="82" cy="26" r="5.5" fill="#fff" stroke={INK} strokeWidth="2.2" />
      <circle cx={offended ? '80' : '84'} cy={offended ? '25' : '26.5'} r="2.4" fill={INK} />
      {offended && <path d="M74 19 L86 23" stroke={INK} strokeWidth="3" strokeLinecap="round" />}
      {/* Yellow beak */}
      <path d="M90 28 L106 32 L90 36 Z" fill="#ffc43d" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      {/* Front wing */}
      <g className={flapping ? 'pp-wing-flap-alt' : ''}>
        <path d="M46 44 C26 30, 32 10, 56 26 C62 34, 58 46, 46 44 Z" fill="#6e7f9b" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M40 34 L50 38 M38 26 L48 31" stroke="#3d495e" strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* Cute red feet */}
      <path d="M46 68 L44 79 M44 79 L39 81 M44 79 L49 81" stroke="#e1264a" strokeWidth="3" strokeLinecap="round" />
      <path d="M58 68 L59 79 M59 79 L54 81 M59 79 L64 81" stroke="#e1264a" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Progressive giant star silhouette behind Poppy (illuminates segment by segment). */
export function StarSilhouetteBackdrop({ lit = { feet: false, body: false, shoulders: false, head: false } }) {
  const glowStyle = (on) => ({
    fill: on ? 'rgba(255, 206, 94, 0.24)' : 'rgba(18, 5, 13, 0.26)',
    stroke: on ? '#ffd359' : 'rgba(255, 211, 89, 0.16)',
    strokeWidth: on ? 3.5 : 2,
    filter: on ? 'drop-shadow(0 0 18px rgba(255, 198, 72, 0.72))' : 'none',
    transition: 'fill 0.6s ease, stroke 0.6s ease, filter 0.6s ease',
  });

  return (
    <svg className="pp-star-bg-svg" viewBox="0 0 320 420" aria-hidden="true">
      {/* Subtle aura halo behind silhouette */}
      <ellipse cx="160" cy="210" rx="112" ry="170" fill="rgba(255, 212, 102, 0.05)" />
      {/* Head (20 catches) */}
      <circle cx="160" cy="84" r="38" style={glowStyle(lit.head)} />
      {lit.head && (
        <text x="160" y="99" textAnchor="middle" fontSize="42" fontFamily="Rozha One, serif" fill="#ffe696">
          ?
        </text>
      )}
      {/* Shoulders & sculpted collar (15 catches) */}
      <path
        d="M84 198 C82 152, 114 132, 142 128 Q160 136 178 128 C206 132, 238 152, 236 198 Q160 212 84 198 Z"
        style={glowStyle(lit.shoulders)}
      />
      {/* Body / tailored silhouette torso (10 catches) */}
      <path
        d="M90 202 Q160 216 230 202 C226 246, 216 286, 224 316 Q160 328 96 316 C104 286, 94 246, 90 202 Z"
        style={glowStyle(lit.body)}
      />
      {/* Feet / stage stance (5 catches) */}
      <g style={glowStyle(lit.feet)}>
        <path d="M106 320 L150 324 C148 352, 144 374, 146 392 Q122 400 100 392 C104 372, 106 346, 106 320 Z" />
        <path d="M170 324 L214 320 C214 346, 216 372, 220 392 Q198 400 174 392 C176 374, 172 352, 170 324 Z" />
      </g>
    </svg>
  );
}
