import { CheckCircle2, Film, Lock, Play, Sparkles, Ticket } from 'lucide-react';
import { DAY_KEYS, MISSING_REELS_THEMES } from './data';

const DUST_PARTICLES = Array.from({ length: 16 }, (_, idx) => ({
  id: idx,
  left: `${8 + ((idx * 17) % 84)}%`,
  top: `${12 + ((idx * 23) % 76)}%`,
  delay: `${(idx * 0.65).toFixed(2)}s`,
  duration: `${7 + (idx % 5)}s`,
}));

export default function CinemaLobby({
  visitorName,
  unlocked,
  selectedCharacters,
  fourthUnlocked,
  onSelectDay,
  onOpenFourthReel,
  onOpenCredits,
}) {
  const unlockedCount = DAY_KEYS.filter((k) => unlocked[k]).length;
  const allThreeUnlocked = unlockedCount === 3;

  return (
    <div className="mr-lobby mr-fade-in">
      <div className="mr-curtain left" aria-hidden="true" />
      <div className="mr-curtain right" aria-hidden="true" />

      <div className="mr-dust-field" aria-hidden="true">
        {DUST_PARTICLES.map((p) => (
          <span
            key={p.id}
            className="mr-dust"
            style={{ left: p.left, top: p.top, animationDelay: p.delay, animationDuration: p.duration }}
          />
        ))}
      </div>

      <div className="mr-marquee">
        <div className="mr-marquee-kicker">
          THE MISSING REELS · NOW SHOWING FOR {(visitorName || 'SUPERSTAR').toUpperCase()}
        </div>
        <h3>THE GRAND CINEMA LOBBY</h3>
        <p style={{ margin: 0, color: '#d8cab8', fontSize: '0.9rem' }}>
          Enter each film can, crack its mystery, and recover all three pieces of the golden ticket.
        </p>
      </div>

      <div className="mr-ticket-strip">
        {DAY_KEYS.map((key) => {
          const item = MISSING_REELS_THEMES[key];
          const isDone = unlocked[key];
          return (
            <span key={key} className={`mr-ticket-piece ${isDone ? 'is-unlocked' : ''}`}>
              {isDone ? <CheckCircle2 size={14} /> : <Ticket size={14} />}
              {item.dayLabel}: {isDone ? item.title : 'PIECE LOCKED'}
            </span>
          );
        })}
        <span className={`mr-ticket-piece ${fourthUnlocked ? 'is-unlocked' : ''}`}>
          {fourthUnlocked ? <Sparkles size={14} /> : <Lock size={14} />}
          REEL 04: {fourthUnlocked ? 'RECOVERED' : 'HIDDEN'}
        </span>
      </div>

      <div className="mr-reels-grid">
        {DAY_KEYS.map((key) => {
          const theme = MISSING_REELS_THEMES[key];
          const isDone = unlocked[key];
          const chosen = selectedCharacters[key];
          const canBg =
            key === 'day1'
              ? 'radial-gradient(circle at 30% 30%, #9b5de5, #1e1b4b 72%)'
              : key === 'day2'
                ? 'radial-gradient(circle at 30% 30%, #f4a261, #7f1d1d 72%)'
                : 'radial-gradient(circle at 30% 30%, #d4af37, #064e3b 72%)';

          return (
            <button
              key={key}
              type="button"
              className={`mr-can-card is-${key}`}
              onClick={() => onSelectDay(key)}
            >
              <div className="mr-film-can" style={{ background: canBg }}>
                <div className="mr-film-can-rotor">{theme.reelNumber}</div>
              </div>
              <span className="mr-can-tag">
                FILM REEL {theme.reelNumber} – {theme.dayLabel}
              </span>
              <h4 className="mr-can-title">
                {isDone ? theme.title : theme.teaserTitle}
              </h4>
              <p className="mr-can-sub">
                {isDone ? theme.tagline : theme.teaserHint}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, color: isDone ? '#86efac' : '#ffe29a', fontSize: '0.78rem', fontWeight: 700 }}>
                {isDone ? <CheckCircle2 size={14} /> : <Play size={14} />}
                {isDone ? (chosen ? `Look: ${chosen.name}` : 'Unlocked · Replay') : 'Enter World'}
              </div>
            </button>
          );
        })}
      </div>

      {allThreeUnlocked && (
        <div
          className="mr-fourth-banner mr-fade-in"
          role="button"
          tabIndex={0}
          onClick={onOpenFourthReel}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenFourthReel();
            }
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
            <Film size={32} color="#ffd166" />
          </div>
          <div style={{ fontSize: '0.75rem', letterSpacing: '0.25em', color: '#f5c451', fontWeight: 700 }}>
            {fourthUnlocked ? 'GRAND FINALE UNLOCKED' : 'SECRET FILM CAN 04'}
          </div>
          <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.3rem, 3vw, 2rem)', margin: '6px 0 8px', color: '#fff' }}>
            THERE IS ONE MORE STORY.
          </h3>
          <p style={{ margin: '0 0 14px', color: '#e5d5bc', fontSize: '0.92rem' }}>
            Click to summon the final golden reel and claim your personalized movie poster.
          </p>
          <span className="mr-cta">
            <Sparkles size={16} />
            {fourthUnlocked ? 'Replay Grand Finale' : 'Open Reel 04'}
          </span>
        </div>
      )}

      {(unlockedCount > 0 || fourthUnlocked) && (
        <div style={{ position: 'relative', zIndex: 4, textAlign: 'center', marginTop: 22 }}>
          <button type="button" className="mr-pill-btn" onClick={onOpenCredits}>
            <Ticket size={14} />
            View End Credits & Poster ({unlockedCount}/3 Reels)
          </button>
        </div>
      )}
    </div>
  );
}
