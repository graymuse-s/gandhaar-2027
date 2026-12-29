import ClueSequence from './ClueSequence.jsx';

function Day1Backdrop({ accent, warm }) {
  return (
    <svg className="cp2-poster-art" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="cp2d1Moon" cx="50%" cy="22%" r="34%">
          <stop offset="0%" stopColor="#d9ffe9" stopOpacity="0.95" />
          <stop offset="28%" stopColor={accent} stopOpacity="0.34" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cp2d1Mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity="0" />
          <stop offset="65%" stopColor={accent} stopOpacity="0.18" />
          <stop offset="100%" stopColor="#040d0a" stopOpacity="0.94" />
        </linearGradient>
      </defs>
      <circle cx="720" cy="205" r="340" fill="url(#cp2d1Moon)" />
      <circle cx="720" cy="195" r="102" fill="#d9ffe9" opacity="0.1" />
      <circle cx="720" cy="195" r="138" fill="#d9ffe9" opacity="0.05" />
      <path
        d="M0 900 L0 640 L120 620 L150 470 L210 470 L235 370 L270 430 L300 430 L325 560 L440 540 L470 360 L540 310 L580 235 L615 305 L675 305 L720 190 L765 305 L825 305 L860 235 L900 310 L970 360 L1000 540 L1115 560 L1140 430 L1170 430 L1205 370 L1230 470 L1290 470 L1320 620 L1440 640 L1440 900 Z"
        fill="#040c0a"
        opacity="0.92"
      />
      {[520, 610, 830, 920].map((wx) => (
        <path key={wx} d={`M${wx} 520 Q${wx + 18} 472 ${wx + 36} 520 L${wx + 36} 572 L${wx} 572 Z`} fill={accent} opacity="0.34" />
      ))}
      <path d="M686 430 Q720 358 754 430 L754 520 L686 520 Z" fill={warm} opacity="0.28" />
      <path d="M-20 820 Q120 620 220 500 M120 620 Q190 560 295 570 M85 690 Q20 600 -10 540" stroke="#030807" strokeWidth="18" fill="none" strokeLinecap="round" />
      <path d="M1460 820 Q1320 620 1220 500 M1320 620 Q1250 560 1145 570 M1355 690 Q1420 600 1450 540" stroke="#030807" strokeWidth="18" fill="none" strokeLinecap="round" />
      {[[180,320,4],[290,210,3],[430,410,5],[560,150,3],[890,165,4],[1020,390,5],[1160,230,3],[1260,360,4],[340,640,3],[1090,660,4]].map(([cx,cy,r],i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 === 0 ? accent : '#e5fff0'} opacity={0.45 + (i % 3) * 0.16} />
      ))}
      <rect x="0" y="540" width="1440" height="360" fill="url(#cp2d1Mist)" />
    </svg>
  );
}

function Day2Backdrop({ accent, highlight }) {
  return (
    <svg className="cp2-poster-art" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="cp2d2Beam" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor={highlight} stopOpacity="0.34" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points="180,900 420,900 720,0 520,0" fill="url(#cp2d2Beam)" />
      <polygon points="1020,900 1260,900 920,0 720,0" fill="url(#cp2d2Beam)" />
      <polygon points="620,900 820,900 1180,0 980,0" fill="url(#cp2d2Beam)" opacity="0.65" />
      <circle cx="720" cy="410" r="360" fill="none" stroke={highlight} strokeWidth="2" opacity="0.14" strokeDasharray="18 14" />
      <circle cx="720" cy="410" r="275" fill="none" stroke={accent} strokeWidth="3" opacity="0.22" />
      <path d="M0 900 L0 610 L180 610 L210 510 L420 510 L460 440 L980 440 L1020 510 L1230 510 L1260 610 L1440 610 L1440 900 Z" fill="#170404" opacity="0.88" />
      {Array.from({ length: 19 }).map((_, i) => (
        <circle key={i} cx={260 + i * 51} cy="642" r="6" fill={i % 2 === 0 ? highlight : accent} opacity="0.62" />
      ))}
      <path d="M-40 240 Q320 120 720 260 T1480 210" fill="none" stroke={highlight} strokeWidth="18" opacity="0.12" strokeDasharray="24 14" />
      <path d="M-40 720 Q420 640 720 740 T1480 690" fill="none" stroke={accent} strokeWidth="14" opacity="0.14" strokeDasharray="18 12" />
    </svg>
  );
}

function Day3Backdrop({ accent, warm }) {
  return (
    <svg className="cp2-poster-art" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="cp2d3Glow" cx="50%" cy="38%" r="45%">
          <stop offset="0%" stopColor="#ffe8a6" stopOpacity="0.28" />
          <stop offset="65%" stopColor={accent} stopOpacity="0.1" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="720" cy="340" r="520" fill="url(#cp2d3Glow)" />
      <path
        d="M0 0 L1440 0 L1440 900 L1270 900 L1270 340 Q1270 160 1070 160 Q930 160 880 220 Q790 80 720 65 Q650 80 560 220 Q510 160 370 160 Q170 160 170 340 L170 900 L0 900 Z"
        fill="#19070b"
        opacity="0.86"
      />
      <path
        d="M170 900 L170 340 Q170 160 370 160 Q510 160 560 220 Q650 80 720 65 Q790 80 880 220 Q930 160 1070 160 Q1270 160 1270 340 L1270 900"
        fill="none"
        stroke={accent}
        strokeWidth="5"
        opacity="0.52"
      />
      <path
        d="M205 900 L205 352 Q205 196 385 196 Q510 196 558 252 Q648 118 720 102 Q792 118 882 252 Q930 196 1055 196 Q1235 196 1235 352 L1235 900"
        fill="none"
        stroke={warm}
        strokeWidth="2.5"
        opacity="0.34"
        strokeDasharray="10 8"
      />
      {[295, 1145].map((lx) => (
        <g key={lx} stroke={accent} strokeWidth="2.5">
          <line x1={lx} y1="150" x2={lx} y2="290" />
          <path d={`M${lx - 20} 290 L${lx + 20} 290 L${lx + 14} 340 L${lx - 14} 340 Z`} fill={accent} opacity="0.3" />
          <circle cx={lx} cy="316" r="10" fill="#fff4c4" opacity="0.72" stroke="none" />
        </g>
      ))}
      <ellipse cx="720" cy="840" rx="460" ry="95" fill="none" stroke={accent} strokeWidth="2.5" opacity="0.24" />
      <ellipse cx="720" cy="840" rx="310" ry="58" fill="none" stroke={warm} strokeWidth="2" opacity="0.22" />
    </svg>
  );
}

export default function PosterDisplay({
  chapter,
  variant = 'inline',
  footer = null,
}) {
  return (
    <div
      className={`cp2-poster${variant === 'overlay' ? ' is-overlay' : ' is-inline'}`}
      style={{
        background: chapter.poster.bg,
        '--cp2-poster-accent': chapter.poster.accent,
        '--cp2-poster-highlight': chapter.poster.highlight,
      }}
      data-poster-day={chapter.id}
      role={variant === 'overlay' ? 'dialog' : 'region'}
      aria-modal={variant === 'overlay' ? 'true' : undefined}
      aria-label={`${chapter.title} Official Theme Poster`}
    >
      <div key={`bg-${chapter.id}`} className="cp2-poster-bg-layer cp2-poster-enter">
        {chapter.id === 'day1' && (
          <Day1Backdrop accent={chapter.poster.accent} warm={chapter.poster.warm} />
        )}
        {chapter.id === 'day2' && (
          <Day2Backdrop accent={chapter.poster.accent} highlight={chapter.poster.highlight} />
        )}
        {chapter.id === 'day3' && (
          <Day3Backdrop accent={chapter.poster.accent} warm={chapter.poster.warm} />
        )}
      </div>

      <div className="cp2-poster-vignette" aria-hidden="true" />
      <div className="cp2-poster-grain" aria-hidden="true" />

      <div key={`fg-${chapter.id}`} className="cp2-poster-inner cp2-poster-enter">
        <div
          className="cp2-poster-kicker"
          style={{
            color: chapter.poster.highlight,
            borderColor: `${chapter.poster.accent}66`,
          }}
        >
          GANDHAAR 2027 · {chapter.label} · OFFICIAL THEME
        </div>

        <h2
          className="cp2-poster-title"
          style={{
            textShadow: `0 6px 40px ${chapter.poster.accent}88, 0 2px 12px rgba(0,0,0,0.92)`,
          }}
        >
          {chapter.title}
        </h2>

        <p className="cp2-poster-tagline" style={{ color: chapter.poster.highlight }}>
          {chapter.tagline}
        </p>

        <ClueSequence
          clues={chapter.clues}
          accent={chapter.poster.accent}
          variant="poster"
        />

        {footer && <div className="cp2-poster-footer">{footer}</div>}
      </div>
    </div>
  );
}
