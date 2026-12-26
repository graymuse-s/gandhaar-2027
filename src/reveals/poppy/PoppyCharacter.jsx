const INK = '#3b1020';

/**
 * Poppy — original layered animated girl popcorn tub character.
 * Visually grows chubbier as fillRatio moves from 0 -> 1.
 */
export default function PoppyCharacter({
  fillRatio = 0,
  mood = 'idle', // idle | excited | happy | shocked | puffy | dizzy | sleepy | sneezeCharge | sneezeBlast | disgusted | embarrassed | spicy | proud
  eyeOffset = { x: 0, y: 0 },
  blinking = false,
  windDir = 0, // -1..1 for bow & eyelashes fluttering in projector wind
  sliding = false,
  tiara = false,
  sneezeCharge = 0, // 0..1 progressive cheek inflation & vibration
  rimBabies = 0, // number of cute peeking kernel babies visible on top
  className = '',
}) {
  const f = Math.max(0, Math.min(1, fillRatio));
  const bulge = f * 20 + sneezeCharge * 12; // progressively wider & rounder!
  const cheekR = 13 + f * 7 + sneezeCharge * 11;
  const tubTopLeftX = 76 - f * 9;
  const tubTopRightX = 204 + f * 9;
  const tubBotLeftX = 94 - f * 12;
  const tubBotRightX = 186 + f * 12;
  const midLeftX = 82 - bulge;
  const midRightX = 198 + bulge;

  const px = Math.max(-5, Math.min(5, eyeOffset.x));
  const py = Math.max(-4, Math.min(4, eyeOffset.y));

  const isSpicy = mood === 'spicy';
  const isSleepy = mood === 'sleepy';
  const isHappy = mood === 'happy' || mood === 'proud';
  const isShocked = mood === 'shocked' || mood === 'sneezeCharge' || mood === 'sneezeBlast';
  const isDizzy = mood === 'dizzy';
  const isDisgusted = mood === 'disgusted';
  const isEmbarrassed = mood === 'embarrassed';
  const isWink = mood === 'proud';

  const tubPath = `M${tubTopLeftX} 122 C${midLeftX} 175, ${midLeftX - 2} 222, ${tubBotLeftX} 250 Q140 264 ${tubBotRightX} 250 C${midRightX + 2} 222, ${midRightX} 175, ${tubTopRightX} 122 Z`;

  // Vertical alternating crimson & cream stripes clipped inside Poppy's tub
  const stripeCoords = [
    [94, 114],
    [131, 149],
    [166, 186],
  ];

  // Cute peeking popcorn babies nestled over Poppy's scalloped rim
  const maxPeek = Math.min(9, Math.max(0, rimBabies));
  const peekPositions = [
    { x: 96, y: 105, r: 16, face: true },
    { x: 184, y: 105, r: 16, face: true },
    { x: 120, y: 95, r: 18, face: true },
    { x: 160, y: 95, r: 18, face: true },
    { x: 140, y: 86, r: 20, face: true },
    { x: 82, y: 98, r: 13, face: false },
    { x: 198, y: 98, r: 13, face: false },
    { x: 108, y: 80, r: 15, face: true },
    { x: 172, y: 80, r: 15, face: true },
  ];

  const bowTilt = Math.max(-18, Math.min(18, windDir * 14 + (isWink ? -14 : 4)));
  const tubColor = isSpicy ? '#ff4038' : '#d7193f';
  const faceCream = isSpicy ? '#ff9b8f' : '#fff7e8';

  const clipId = 'ppTubClip';

  // Tiny arm poses
  const leftArmPath =
    mood === 'sneezeCharge' || mood === 'proud'
      ? 'M78 164 C52 140, 44 156, 62 178'
      : mood === 'shocked'
      ? 'M76 164 C46 130, 38 112, 54 110'
      : 'M80 174 C52 184, 48 206, 68 208';
  const rightArmPath =
    mood === 'sneezeCharge'
      ? 'M202 164 C228 140, 236 156, 218 178'
      : mood === 'shocked'
      ? 'M204 164 C234 130, 242 112, 226 110'
      : mood === 'proud'
      ? 'M204 166 C230 144, 232 126, 216 122'
      : 'M200 174 C228 184, 232 206, 212 208';

  return (
    <g
      className={`pp-char pp-mood-${mood}${sliding ? ' is-sliding' : ''}${className ? ` ${className}` : ''}`}
      data-fill={Math.round(f * 100)}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={tubPath} />
        </clipPath>
        <linearGradient id="ppTubShade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(59,16,32,0.18)" />
          <stop offset="28%" stopColor="rgba(255,255,255,0.2)" />
          <stop offset="72%" stopColor="rgba(255,255,255,0)" />
          <stop offset="100%" stopColor="rgba(59,16,32,0.26)" />
        </linearGradient>
      </defs>

      {/* Floor shadow */}
      <ellipse
        className="pp-shadow"
        cx="140"
        cy="274"
        rx={52 + bulge * 0.55}
        ry="10"
        fill="rgba(16, 4, 10, 0.45)"
      />

      {/* Tiny cute feet */}
      <g className={`pp-feet${sliding ? ' is-scurry' : ''}`}>
        <g className="pp-foot-l">
          <ellipse cx="114" cy="264" rx="16" ry="9" fill="#c8163a" stroke={INK} strokeWidth="3.5" />
          <ellipse cx="110" cy="261" rx="6" ry="2.6" fill="rgba(255,255,255,0.45)" />
        </g>
        <g className="pp-foot-r">
          <ellipse cx="166" cy="264" rx="16" ry="9" fill="#c8163a" stroke={INK} strokeWidth="3.5" />
          <ellipse cx="162" cy="261" rx="6" ry="2.6" fill="rgba(255,255,255,0.45)" />
        </g>
      </g>

      {/* Little animated arms */}
      <path d={leftArmPath} fill="none" stroke={faceCream} strokeWidth="14" strokeLinecap="round" />
      <path d={leftArmPath} fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
      <path d={rightArmPath} fill="none" stroke={faceCream} strokeWidth="14" strokeLinecap="round" />
      <path d={rightArmPath} fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />

      {/* Popcorn crown base peeking above the rim */}
      <g className="pp-crown">
        {!tiara && (
          <>
            <circle cx="96" cy="118" r="16" fill="#fff5da" stroke={INK} strokeWidth="3.2" />
            <circle cx="122" cy="110" r="18" fill="#fff8e6" stroke={INK} strokeWidth="3.2" />
            <circle cx="158" cy="110" r="18" fill="#fff5da" stroke={INK} strokeWidth="3.2" />
            <circle cx="184" cy="118" r="16" fill="#fff8e6" stroke={INK} strokeWidth="3.2" />
            <circle cx="140" cy="108" r="17" fill="#ffe79e" stroke={INK} strokeWidth="3" />
          </>
        )}

        {/* Living kernel babies peeking over the rim as Poppy fills up */}
        {peekPositions.slice(0, maxPeek).map((b, idx) => (
          <g key={idx} className={`pp-peek-baby pp-peek-${idx % 3}`}>
            <circle cx={b.x} cy={b.y} r={b.r} fill="#fff7e2" stroke={INK} strokeWidth="2.8" />
            <circle cx={b.x - 4} cy={b.y - 4} r={b.r * 0.3} fill="#fff" opacity="0.7" />
            {b.face && (
              <>
                <circle cx={b.x - 4.2} cy={b.y + 1} r="1.9" fill={INK} />
                <circle cx={b.x + 4.2} cy={b.y + 1} r="1.9" fill={INK} />
                <path
                  d={`M${b.x - 3} ${b.y + 5.5} Q${b.x} ${b.y + 8.5} ${b.x + 3} ${b.y + 5.5}`}
                  fill="none"
                  stroke={INK}
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </>
            )}
          </g>
        ))}

        {/* Final proud pose: ONE golden kernel tiara on Poppy's empty head */}
        {tiara && (
          <g className="pp-tiara" transform="translate(140 94)">
            <circle cx="-11" cy="6" r="10" fill="#fff6de" stroke={INK} strokeWidth="2.8" />
            <circle cx="11" cy="6" r="10" fill="#fff6de" stroke={INK} strokeWidth="2.8" />
            <circle cx="0" cy="-2" r="12" fill="#ffe072" stroke={INK} strokeWidth="3" />
            <path d="M-16 14 L-12 2 L0 9 L12 2 L16 14 Z" fill="#ffc43d" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <text x="16" y="-12" fontSize="14" fill="#ffe894">✦</text>
          </g>
        )}
      </g>

      {/* Poppy's signature tub body with alternating red & cream stripes */}
      <g className="pp-tub-body">
        <path d={tubPath} fill={faceCream} />
        <g clipPath={`url(#${clipId})`}>
          {stripeCoords.map(([x1, x2], i) => {
            const stretch = (x1 - 140) * (f * 0.16 + sneezeCharge * 0.08);
            return (
              <path
                key={i}
                d={`M${x1 + stretch} 118 L${x2 + stretch} 118 L${x2 + stretch * 0.65} 266 L${x1 + stretch * 0.65} 266 Z`}
                fill={tubColor}
              />
            );
          })}
          {/* Soft cream face plaque so Poppy's face always pops clearly */}
          <ellipse cx="140" cy="188" rx={48 + bulge * 0.25} ry={42 + sneezeCharge * 4} fill={faceCream} opacity="0.94" />
        </g>
        {/* 3D shading overlay + crisp dark outline */}
        <path d={tubPath} fill="url(#ppTubShade)" stroke={INK} strokeWidth="4.4" strokeLinejoin="round" />
        {/* Vintage gold rim lip */}
        <path
          d={`M${tubTopLeftX - 4} 124 Q140 138 ${tubTopRightX + 4} 124`}
          fill="none"
          stroke="#ffc947"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d={`M${tubTopLeftX - 4} 124 Q140 138 ${tubTopRightX + 4} 124`}
          fill="none"
          stroke={INK}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </g>

      {/* Decorative tilted satin bow */}
      <g
        className="pp-bow"
        transform={`translate(${tubTopLeftX + 16} 124) rotate(${bowTilt})`}
      >
        <path d="M0 0 L-20 -13 L-16 12 Z" fill="#ff3e8a" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M0 0 L20 -13 L16 12 Z" fill="#ff3e8a" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
        <circle cx="0" cy="0" r="6.5" fill="#ffd152" stroke={INK} strokeWidth="2.4" />
      </g>

      {/* Expressive glossy face */}
      <g className="pp-face">
        {/* Rosy cheeks (grow puffier with fill & sneeze charge!) */}
        <ellipse
          cx={104 - bulge * 0.18}
          cy="201"
          rx={cheekR}
          ry={cheekR * 0.62}
          fill={isSpicy ? '#ff2a2a' : '#ff6b9a'}
          opacity={0.72 + sneezeCharge * 0.25}
        />
        <ellipse
          cx={176 + bulge * 0.18}
          cy="201"
          rx={cheekR}
          ry={cheekR * 0.62}
          fill={isSpicy ? '#ff2a2a' : '#ff6b9a'}
          opacity={0.72 + sneezeCharge * 0.25}
        />

        {/* Eyebrows */}
        <path
          d={
            isDisgusted
              ? 'M105 162 L126 168 M175 162 L154 168'
              : isShocked
              ? 'M103 153 Q116 144 128 153 M152 153 Q164 144 177 153'
              : isEmbarrassed
              ? 'M104 164 Q116 156 128 160 M152 160 Q164 156 176 164'
              : 'M104 160 Q116 152 128 160 M152 160 Q164 152 176 160'
          }
          fill="none"
          stroke={INK}
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Eyes */}
        {isSleepy || blinking ? (
          <g fill="none" stroke={INK} strokeWidth="3.8" strokeLinecap="round">
            <path d="M104 182 Q117 192 130 182" />
            <path d="M150 182 Q163 192 176 182" />
          </g>
        ) : isHappy && !isWink ? (
          <g fill="none" stroke={INK} strokeWidth="4.2" strokeLinecap="round">
            <path d="M104 184 Q117 170 130 184" />
            <path d="M150 184 Q163 170 176 184" />
          </g>
        ) : isDizzy ? (
          <g fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round">
            <path d="M117 181 m-9 0 a9 9 0 1 0 18 0 a6 6 0 1 0 -12 0 a3 3 0 1 0 6 0" />
            <path d="M163 181 m-9 0 a9 9 0 1 0 18 0 a6 6 0 1 0 -12 0 a3 3 0 1 0 6 0" />
          </g>
        ) : (
          <g>
            {/* Left eye */}
            <ellipse cx="117" cy="181" rx="14.5" ry={isShocked ? 18 : 16.5} fill="#fff" stroke={INK} strokeWidth="3" />
            <g transform={`translate(${px}, ${py})`}>
              <ellipse cx="117" cy="181" rx="9" ry="10.5" fill={INK} />
              <circle cx="120.5" cy="175.5" r="3.8" fill="#fff" />
              <circle cx="113" cy="185" r="1.8" fill="#ffc2d6" />
            </g>
            {/* Long feminine eyelashes */}
            <path d="M104 170 L97 164 M109 166 L105 159" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />

            {/* Right eye (winks in proud final pose!) */}
            {isWink ? (
              <path d="M150 183 Q163 171 176 183" fill="none" stroke={INK} strokeWidth="4.2" strokeLinecap="round" />
            ) : (
              <>
                <ellipse cx="163" cy="181" rx="14.5" ry={isShocked ? 18 : 16.5} fill="#fff" stroke={INK} strokeWidth="3" />
                <g transform={`translate(${px}, ${py})`}>
                  <ellipse cx="163" cy="181" rx="9" ry="10.5" fill={INK} />
                  <circle cx="166.5" cy="175.5" r="3.8" fill="#fff" />
                  <circle cx="159" cy="185" r="1.8" fill="#ffc2d6" />
                </g>
                <path d="M176 170 L183 164 M171 166 L175 159" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
              </>
            )}
          </g>
        )}

        {/* Cute tiny nose wiggle during sneeze build-up */}
        <circle
          cx={140 + (mood === 'sneezeCharge' ? Math.sin(sneezeCharge * 42) * 3 : 0)}
          cy="196"
          r="3.2"
          fill="#ff6f9c"
          opacity="0.72"
        />

        {/* Mouth */}
        {mood === 'sneezeBlast' ? (
          <ellipse cx="140" cy="214" rx="17" ry="14" fill="#8f0d32" stroke={INK} strokeWidth="3.2" />
        ) : mood === 'sneezeCharge' ? (
          <ellipse cx="140" cy="211" rx={6 + sneezeCharge * 6} ry={5 + sneezeCharge * 7} fill="#a8133b" stroke={INK} strokeWidth="2.8" />
        ) : isShocked ? (
          <ellipse cx="140" cy="211" rx="8" ry="10" fill="#b3123d" stroke={INK} strokeWidth="2.8" />
        ) : isDisgusted ? (
          <path d="M126 213 Q133 205 140 213 Q147 205 154 213" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        ) : isDizzy ? (
          <path d="M129 211 Q135 206 140 211 Q145 216 151 211" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        ) : isSleepy ? (
          <circle cx="140" cy="211" r="4.5" fill="#d7193f" stroke={INK} strokeWidth="2.4" />
        ) : isEmbarrassed ? (
          <path d="M132 213 Q140 207 148 213" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        ) : isHappy || mood === 'excited' ? (
          <path d="M127 204 Q140 226 153 204 Q140 211 127 204 Z" fill="#d7193f" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
        ) : (
          <path d="M130 206 Q140 217 150 206" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
        )}
      </g>

      {/* Sleep bubble when idle */}
      {isSleepy && (
        <g className="pp-sleep-fx">
          <circle className="pp-sleep-bubble" cx="156" cy="206" r="11" fill="rgba(185, 234, 255, 0.48)" stroke="#d9f4ff" strokeWidth="2" />
          <text x="196" y="138" fontSize="18" fontWeight="800" fill="#ffe694">Z</text>
          <text x="212" y="120" fontSize="13" fontWeight="800" fill="#ffe694">z</text>
        </g>
      )}

      {/* Cartoon cough smoke on burnt kernel */}
      {isDisgusted && (
        <g className="pp-cough-smoke">
          <circle cx="118" cy="212" r="10" fill="rgba(195,186,188,0.8)" />
          <circle cx="102" cy="200" r="13" fill="rgba(165,154,158,0.72)" />
          <circle cx="164" cy="210" r="9" fill="rgba(195,186,188,0.75)" />
        </g>
      )}

      {/* Cute cartoon fire breath on chilli flake */}
      {isSpicy && (
        <g className="pp-fire-puff">
          <path d="M140 212 C110 232, 118 260, 140 248 C162 260, 170 232, 140 212 Z" fill="#ff7a00" stroke="#fff29b" strokeWidth="2.5" />
          <path d="M140 216 C126 230, 130 244, 140 238 C150 244, 154 230, 140 216 Z" fill="#fff07a" />
        </g>
      )}
    </g>
  );
}
