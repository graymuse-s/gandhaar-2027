import { WORN_LAYER_ORDER } from "./rounds";

const INK = {
  stroke: "#3a0b22",
  strokeWidth: 5,
  strokeLinejoin: "round",
  strokeLinecap: "round",
};

function HeartLens({ x, y }) {
  return (
    <path
      d={`M${x} ${y + 26}C${x - 60} ${y - 10} ${x - 25} ${y - 42} ${x} ${y - 14}C${x + 25} ${y - 42} ${x + 60} ${y - 10} ${x} ${y + 26}Z`}
      fill="#ff2e7e"
      fillOpacity="0.86"
      {...INK}
    />
  );
}

/** Shared original SVG artwork for all 12 wardrobe accessories (used on Bubbly, Rack, Ghost & Poster). */
export function AccessoryArt({ id }) {
  switch (id) {
    case "gown":
      return (
        <g>
          <path d="M105 320Q200 358 295 320L348 426Q200 452 52 426Z" fill="#d61f45" {...INK} />
          <path d="M122 362q78 30 156 0M90 396q110 34 220 0" fill="none" stroke="#ffc43d" strokeWidth="7" strokeLinecap="round" />
          <path d="M150 338l18 82M250 338l-18 82" fill="none" stroke="#ff7c9d" strokeWidth="4" strokeOpacity="0.55" />
          <circle cx="200" cy="350" r="8" fill="#ffc43d" {...INK} strokeWidth="3" />
        </g>
      );
    case "sneakers":
      return (
        <g>
          <path d="M108 432q0-32 36-32l15 14q29 0 29 19v6h-80zM292 432q0-32-36-32l-15 14q-29 0-29 19v6h80z" fill="#fff8ea" {...INK} />
          <path d="M134 420l14 10M266 420l-14 10" stroke="#00b8a9" strokeWidth="6" strokeLinecap="round" />
          <path d="M110 434h76M214 434h76" stroke="#ff5fa2" strokeWidth="4" />
        </g>
      );
    case "dupatta":
      return (
        <g className="bbl-dupatta-flow">
          <path
            d="M95 285Q200 370 305 285Q334 348 386 334Q346 392 392 432Q300 416 285 340Q200 396 110 340Q95 422 18 432Q62 372 95 285Z"
            fill="#00b8a9"
            fillOpacity="0.92"
            {...INK}
          />
          <path
            d="M110 318Q200 382 290 318"
            fill="none"
            stroke="#ffc43d"
            strokeWidth="5"
            strokeDasharray="10 8"
          />
          <circle cx="52" cy="410" r="6" fill="#ffc43d" />
          <circle cx="348" cy="410" r="6" fill="#ffc43d" />
        </g>
      );
    case "bouffant":
      return (
        <g className="bbl-hair-bounce">
          <path
            d="M80 218Q52 96 135 104Q152 50 216 74Q304 52 306 130Q352 152 322 226Q300 150 240 150Q180 182 140 144Q98 160 80 218Z"
            fill="#241018"
            {...INK}
          />
          <path d="M135 104Q198 84 260 108" fill="none" stroke="#5b2c40" strokeWidth="7" strokeLinecap="round" opacity="0.65" />
          <g fill="#fff8ea" {...INK}>
            <circle cx="290" cy="118" r="17" />
            <circle cx="313" cy="135" r="17" />
            <circle cx="285" cy="145" r="17" />
          </g>
          <circle cx="296" cy="133" r="11" fill="#ffc43d" {...INK} strokeWidth="3" />
        </g>
      );
    case "tiara":
      return (
        <g>
          <path
            d="M140 128L134 84l34 22 32-46 32 46 34-22-6 44q-60-18-120 0z"
            fill="#ffd84d"
            {...INK}
          />
          <circle cx="200" cy="103" r="9" fill="#ff2e7e" {...INK} strokeWidth="3" />
          <circle cx="164" cy="112" r="5" fill="#fff" />
          <circle cx="236" cy="112" r="5" fill="#fff" />
        </g>
      );
    case "shades":
      return (
        <g>
          <path d="M180 210q20-14 40 0" fill="none" {...INK} />
          <HeartLens x={150} y={215} />
          <HeartLens x={250} y={215} />
          <path d="M128 202l12-8M228 202l12-8" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
        </g>
      );
    case "jhumkas":
      return (
        <g>
          <g className="bbl-jhumka-l">
            <circle cx="92" cy="255" r="8" fill="#ffc43d" {...INK} />
            <path d="M68 305q2-40 24-40t24 40z" fill="#ffc43d" {...INK} />
            <circle cx="78" cy="316" r="6" fill="#3a0b22" />
            <circle cx="92" cy="319" r="5" fill="#ff5fa2" />
            <circle cx="106" cy="316" r="6" fill="#3a0b22" />
          </g>
          <g className="bbl-jhumka-r">
            <circle cx="308" cy="255" r="8" fill="#ffc43d" {...INK} />
            <path d="M284 305q2-40 24-40t24 40z" fill="#ffc43d" {...INK} />
            <circle cx="294" cy="316" r="6" fill="#3a0b22" />
            <circle cx="308" cy="319" r="5" fill="#ff5fa2" />
            <circle cx="322" cy="316" r="6" fill="#3a0b22" />
          </g>
        </g>
      );
    case "mic":
      return (
        <g>
          <path d="M322 300l26 4-18 80h-12z" fill="#4c4349" {...INK} />
          <circle cx="340" cy="278" r="30" fill="#ffc43d" {...INK} />
          <path d="M320 265h40M314 280h52M320 295h40" stroke="#3a0b22" strokeWidth="3.5" />
          <circle cx="330" cy="268" r="5" fill="#fff" opacity="0.7" />
        </g>
      );
    case "samosa":
      return (
        <g>
          <path d="M45 325q25-60 50 0" fill="none" {...INK} />
          <path d="M70 300L122 380q-52 16-104 0Z" fill="#e59a2f" {...INK} />
          <path d="M28 374q42 18 84 0" fill="none" stroke="#9a5a12" strokeWidth="5" strokeDasharray="6 8" />
          <circle cx="62" cy="348" r="4" fill="#9a5a12" />
          <circle cx="80" cy="360" r="3.5" fill="#9a5a12" />
        </g>
      );
    case "headset":
      return (
        <g>
          <path d="M98 214C96 92 304 92 302 214" fill="none" stroke="#2d2733" strokeWidth="14" strokeLinecap="round" />
          <path d="M98 214C96 92 304 92 302 214" fill="none" stroke="#ffc43d" strokeWidth="4" strokeDasharray="10 10" />
          <rect x="78" y="196" width="32" height="58" rx="14" fill="#3f3649" {...INK} />
          <rect x="290" y="196" width="32" height="58" rx="14" fill="#3f3649" {...INK} />
          <path d="M94 244q26 32 92 22" fill="none" stroke="#2d2733" strokeWidth="7" strokeLinecap="round" />
          <circle cx="192" cy="266" r="10" fill="#ff5fa2" {...INK} strokeWidth="3.5" />
        </g>
      );
    case "starclip":
      return (
        <g transform="translate(268 146) rotate(16)">
          <path
            d="M0-30 L9-9 L31-9 L13 5 L20 27 L0 14 L-20 27 L-13 5 L-31-9 L-9-9 Z"
            fill="#ffd84d"
            {...INK}
            strokeWidth="4.5"
          />
          <circle cx="-4" cy="-6" r="5" fill="#fff" opacity="0.8" />
        </g>
      );
    case "popcorn":
      return (
        <g>
          <path d="M134 128 L142 90 L258 90 L266 128 Z" fill="#d61f45" {...INK} />
          <path d="M168 90l-4 38M200 90v38M232 90l4 38" stroke="#fff3dc" strokeWidth="7" />
          <g fill="#fff6cf" {...INK} strokeWidth="4">
            <circle cx="158" cy="82" r="17" />
            <circle cx="184" cy="68" r="19" />
            <circle cx="212" cy="66" r="20" />
            <circle cx="240" cy="82" r="17" />
          </g>
          <circle cx="194" cy="70" r="6" fill="#ffc43d" />
          <circle cx="224" cy="74" r="5" fill="#ffc43d" />
        </g>
      );
    default:
      return null;
  }
}

/**
 * Articulated SVG Bubbly character with:
 * - Jelly squash & stretch, breathing, landing wobble
 * - Eye tracking + blinking + independent eyebrows & mouth
 * - All 10 moods: idle, excited, twirl, pout, offended, shocked, hook, sleepy, sob, smug
 * - Special finale states: booted, peek
 */
export default function Bubbly({
  worn = new Set(),
  mood = "idle",
  eyeOffset = { x: 0, y: 0 },
  blinking = false,
  poked = false,
  onPoke,
  interactive = false,
  className = "",
  photobombPhone = false,
  hidingBehindDupatta = false,
}) {
  const showBow = !worn.has("bouffant") && !worn.has("tiara") && !worn.has("popcorn");
  const isSleepy = mood === "sleepy";
  const isSob = mood === "sob";
  const isShocked = mood === "shocked";
  const isPout = mood === "pout" || mood === "offended";
  const isExcited = mood === "excited" || mood === "hook" || mood === "twirl";
  const isSmug = mood === "smug";

  const px = Math.max(-7, Math.min(7, eyeOffset.x));
  const py = Math.max(-5, Math.min(5, eyeOffset.y));

  // Separate eyebrows path per mood
  const leftBrow = isPout
    ? "M130 174 L172 186"
    : isShocked
    ? "M128 164 Q152 148 176 164"
    : isSmug
    ? "M130 178 Q152 172 174 176"
    : isSob
    ? "M130 184 L174 170"
    : isSleepy
    ? "M132 184 L174 186"
    : "M130 174 Q152 162 174 174";

  const rightBrow = isPout
    ? "M270 174 L228 186"
    : isShocked
    ? "M224 164 Q248 148 272 164"
    : isSmug
    ? "M226 172 Q250 156 272 170"
    : isSob
    ? "M270 184 L226 170"
    : isSleepy
    ? "M226 186 L268 184"
    : "M226 174 Q248 162 270 174";

  // Independent mouth expression
  const mouthEl = isShocked ? (
    <ellipse cx="200" cy="280" rx="18" ry="22" fill="#8e0e43" {...INK} />
  ) : isSob ? (
    <path d="M172 292 Q200 264 228 292 Q200 302 172 292 Z" fill="#8e0e43" {...INK} />
  ) : isPout ? (
    <path d="M176 284 Q200 266 224 284" fill="none" {...INK} strokeWidth="6" />
  ) : isSmug ? (
    <path d="M178 276 Q204 288 232 268" fill="none" {...INK} strokeWidth="6" />
  ) : isSleepy ? (
    <ellipse cx="200" cy="278" rx="9" ry="7" fill="#c2185b" {...INK} strokeWidth="4" />
  ) : isExcited ? (
    <path d="M168 266 Q200 318 232 266 Q200 278 168 266 Z" fill="#c2185b" {...INK} />
  ) : (
    <path d="M175 268q25 30 50 0q-25 8-50 0z" fill="#c2185b" {...INK} />
  );

  // Back worn items vs front worn items
  const behindItems = WORN_LAYER_ORDER.filter((k) => worn.has(k) && k === "dupatta");
  const frontItems = WORN_LAYER_ORDER.filter((k) => worn.has(k) && k !== "dupatta");

  return (
    <g
      id="bub"
      className={`bbl-char mood-${mood}${poked ? " is-poked" : ""}${className ? ` ${className}` : ""}`}
      onClick={interactive ? onPoke : undefined}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? "Bubbly the Star — poke for a reaction" : undefined}
      onKeyDown={
        interactive
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onPoke?.(e);
              }
            }
          : undefined
      }
      style={interactive ? { cursor: "pointer" } : undefined}
    >
      {/* Floor shadow */}
      <ellipse className="bbl-shadow" cx="200" cy="428" rx="136" ry="15" fill="rgba(12, 2, 8, 0.45)" />

      {/* Back dupatta layer */}
      {!hidingBehindDupatta &&
        behindItems.map((k) => (
          <g key={k} className={`bbl-worn-item item-${k}`}>
            <AccessoryArt id={k} />
          </g>
        ))}

      {/* Articulated arms */}
      <g className="bbl-arm-l">
        <path d="M84 292 C42 284, 34 328, 68 338" fill="#ff8fc0" {...INK} />
      </g>
      <g className="bbl-arm-r">
        <path d="M316 292 C358 284, 366 328, 332 338" fill="#ff8fc0" {...INK} />
      </g>

      {/* Squishy pink jelly body */}
      <path
        className="bbl-body"
        d="M200 110C320 110 330 250 335 340C340 425 290 425 200 425S60 425 65 340C70 250 80 110 200 110Z"
        fill="#ff8fc0"
        {...INK}
      />
      {/* Glossy jelly highlight */}
      <path
        d="M110 200q10-60 70-70"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.62"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <circle cx="106" cy="222" r="7" fill="#fff" fillOpacity="0.52" />

      {/* Independent Eyebrows */}
      <path className="bbl-brow-l" d={leftBrow} fill="none" stroke="#3a0b22" strokeWidth="6" strokeLinecap="round" />
      <path className="bbl-brow-r" d={rightBrow} fill="none" stroke="#3a0b22" strokeWidth="6" strokeLinecap="round" />

      {/* Glossy blinking / tracking eyes */}
      <g className={`bbl-eyes${blinking || isSleepy ? " is-closed" : ""}`}>
        {isSleepy || blinking ? (
          <g fill="none" stroke="#3a0b22" strokeWidth="6" strokeLinecap="round">
            <path d="M134 218 Q155 232 176 218" />
            <path d="M224 218 Q245 232 266 218" />
          </g>
        ) : (
          <g>
            {/* Eye whites + big glossy pupils tracking cursor */}
            <ellipse cx="155" cy="215" rx="25" ry="31" fill="#3a0b22" />
            <ellipse cx="245" cy="215" rx="25" ry="31" fill="#3a0b22" />
            <g transform={`translate(${px}, ${py})`}>
              <circle cx="163" cy="204" r="9.5" fill="#fff" />
              <circle cx="253" cy="204" r="9.5" fill="#fff" />
              <circle cx="148" cy="225" r="4" fill="#ffc2dc" />
              <circle cx="238" cy="225" r="4" fill="#ffc2dc" />
            </g>
          </g>
        )}
      </g>

      {/* Long eyelashes */}
      <path d="M132 190l-18-12M142 182l-10-18M268 190l18-12M258 182l10-18" {...INK} />

      {/* Blush cheeks */}
      <ellipse cx="120" cy="260" rx="22" ry="12" fill="#ff4f93" opacity="0.88" />
      <ellipse cx="280" cy="260" rx="22" ry="12" fill="#ff4f93" opacity="0.88" />

      {/* Fountain tears when sobbing */}
      {isSob && (
        <g className="bbl-tears">
          <path d="M138 228 C110 245, 92 278, 86 322" fill="none" stroke="#5ed8ff" strokeWidth="10" strokeLinecap="round" />
          <path d="M262 228 C290 245, 308 278, 314 322" fill="none" stroke="#5ed8ff" strokeWidth="10" strokeLinecap="round" />
          <circle cx="84" cy="332" r="8" fill="#5ed8ff" />
          <circle cx="316" cy="332" r="8" fill="#5ed8ff" />
        </g>
      )}

      {/* Independent Mouth */}
      <g className="bbl-mouth">{mouthEl}</g>

      {/* Sleepy Zzz float */}
      {isSleepy && (
        <g className="bbl-zzz" fill="#ffc43d" fontFamily="Rozha One, serif" fontWeight="700">
          <text x="292" y="138" fontSize="24">Z</text>
          <text x="316" y="114" fontSize="18">z</text>
        </g>
      )}

      {/* Signature tiny pink bow (hidden when covered by hair/tiara/popcorn crown) */}
      {showBow && (
        <g className="bbl-bow">
          <path d="M200 115l-38-24v46zM200 115l38-24v46z" fill="#ff2e7e" {...INK} />
          <circle cx="200" cy="115" r="11" fill="#ff2e7e" {...INK} />
        </g>
      )}

      {/* Front worn accessories */}
      {frontItems.map((k) => (
        <g key={k} className={`bbl-worn-item item-${k}`}>
          <AccessoryArt id={k} />
        </g>
      ))}

      {/* Hiding behind her dupatta during scary finale shadow */}
      {hidingBehindDupatta && (
        <g className="bbl-hide-dupatta">
          <path
            d="M72 226 Q200 202 328 226 L348 418 Q200 440 52 418 Z"
            fill="#00b8a9"
            {...INK}
          />
          <path d="M88 262 Q200 242 312 262" fill="none" stroke="#ffc43d" strokeWidth="6" strokeDasharray="10 8" />
        </g>
      )}

      {/* Cute tiny selfie phone when Bubbly photobombs the Star! */}
      {photobombPhone && (
        <g transform="translate(274 226) rotate(-18)">
          <rect x="0" y="0" width="44" height="72" rx="8" fill="#1e1222" stroke="#ffc43d" strokeWidth="4" />
          <rect x="6" y="10" width="32" height="44" rx="4" fill="#ff8fc0" />
          <circle cx="22" cy="62" r="3" fill="#fff" />
        </g>
      )}
    </g>
  );
}
