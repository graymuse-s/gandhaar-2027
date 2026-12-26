import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Disc3, Film, Sparkles } from 'lucide-react';
import { MISSING_REELS_THEMES } from './data';
import { mrAudio } from './audio';

const THEME = MISSING_REELS_THEMES.day2;
const CHAR_GLYPHS = {
  tramp: '🎩',
  spy: '🕶️',
  muse: '🌹',
  retro: '🕺',
  dreamer: '🚂',
  optimist: '💃',
  explorer: '👓',
  rebel: '🖤',
  fashion: '👠',
};

const SLIDER_FILTERS = [
  { label: 'B&W Classic', filter: 'grayscale(1) contrast(1.25)' },
  { label: 'Retro 70s', filter: 'sepia(0.55) saturate(1.45) contrast(1.08)' },
  { label: '90s Romance', filter: 'saturate(1.28) brightness(1.06) hue-rotate(-8deg)' },
  { label: 'Modern Glam', filter: 'contrast(1.12) saturate(1.38)' },
];

export default function Day2Housefull({
  isUnlocked,
  selectedCharacter,
  onUnlock,
  onSelectCharacter,
  onBackToLobby,
}) {
  // stages: 0 rotating reel & 5 eras, 1 Karan Arjun dual-button, 2 Housefull/Interval + Samosa Seller, 3 Reveal, 4 Green Room
  const [stage, setStage] = useState(isUnlocked ? 3 : 0);
  const [eraIdx, setEraIdx] = useState(0);
  const [angle, setAngle] = useState(0);
  const [foundEras, setFoundEras] = useState([]);
  const [wrongMsg, setWrongMsg] = useState('');
  const [leftHeld, setLeftHeld] = useState(false);
  const [rightHeld, setRightHeld] = useState(false);
  const [sliderVal, setSliderVal] = useState(70);
  const [samosaReply, setSamosaReply] = useState('');
  const dragStartRef = useRef(null);

  const era = THEME.eras[eraIdx];

  // Keyboard support for Karan Arjun dual buttons (A/L or Left/Right)
  useEffect(() => {
    if (stage !== 1) return undefined;
    const onDown = (e) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') setLeftHeld(true);
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'l' || e.key.toLowerCase() === 'd') setRightHeld(true);
    };
    const onUp = (e) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') setLeftHeld(false);
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'l' || e.key.toLowerCase() === 'd') setRightHeld(false);
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [stage]);

  useEffect(() => {
    if (stage === 1 && leftHeld && rightHeld) {
      mrAudio.playPopcornBurst();
      onUnlock();
      const t = window.setTimeout(() => setStage(2), 450);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [stage, leftHeld, rightHeld, onUnlock]);

  const selectEra = (idx) => {
    setEraIdx(idx);
    setAngle(idx * 72);
    setWrongMsg('');
    mrAudio.playEraChord(THEME.eras[idx].freq);
  };

  const handleReelPointerDown = (e) => {
    dragStartRef.current = e.clientX;
  };
  const handleReelPointerMove = (e) => {
    if (dragStartRef.current === null) return;
    const delta = e.clientX - dragStartRef.current;
    if (Math.abs(delta) > 48) {
      const next = (eraIdx + (delta > 0 ? 1 : -1) + THEME.eras.length) % THEME.eras.length;
      dragStartRef.current = e.clientX;
      selectEra(next);
    }
  };
  const handleReelPointerUp = () => {
    dragStartRef.current = null;
  };

  const handlePickItem = (item) => {
    if (item.odd) {
      mrAudio.playPopcornBurst();
      const next = foundEras.includes(era.id) ? foundEras : [...foundEras, era.id];
      setFoundEras(next);
      setWrongMsg(`Spot on! ${item.reason}`);
      window.setTimeout(() => {
        if (next.length >= THEME.eras.length) {
          setStage(1);
        } else {
          const nextUnfound = THEME.eras.findIndex((e) => !next.includes(e.id));
          if (nextUnfound !== -1) selectEra(nextUnfound);
        }
      }, 650);
    } else {
      mrAudio.playWrongBuzzer();
      setWrongMsg(`Not "${item.label}" — that totally belongs in ${era.name}! Find the odd one.`);
    }
  };

  const filterBucket = Math.min(3, Math.floor((sliderVal / 100) * 4));
  const activeFilter = SLIDER_FILTERS[filterBucket];

  return (
    <div className="mr-world mr-fade-in">
      <div className="mr-world-head">
        <button type="button" className="mr-pill-btn" onClick={onBackToLobby}>
          <ArrowLeft size={14} /> Lobby
        </button>
        <div className="mr-step-dots" aria-label="Day 2 progress">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={`mr-step-dot ${stage === i ? 'is-active' : stage > i ? 'is-done' : ''}`}
            />
          ))}
        </div>
        <span className="mr-pill-btn" style={{ borderColor: 'rgba(255,209,102,0.6)', color: '#ffd166' }}>
          REEL 02 · DAY 2
        </span>
      </div>

      {stage === 0 && (
        <div className="mr-era-stage mr-fade-in" style={{ background: era.bg }}>
          <div style={{ fontSize: '0.76rem', letterSpacing: '0.2em', color: era.accent, fontWeight: 700, marginBottom: 4 }}>
            SPIN THE FILM REEL · SPOT THE ODD OBJECT ({foundEras.length}/{THEME.eras.length})
          </div>
          <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.3rem, 3vw, 1.9rem)', margin: '0 0 4px', color: '#fff' }}>
            {era.label}: {era.name} ({era.year})
          </h3>
          <p style={{ margin: '0 0 12px', color: 'rgba(255,255,255,0.82)', fontSize: '0.86rem' }}>
            Drag the reel horizontally (or tap an era pill) and click the object that doesn&apos;t belong.
          </p>

          <div
            className="mr-reel-dial"
            style={{ transform: `rotate(${angle}deg)`, transition: 'transform 0.35s ease' }}
            onPointerDown={handleReelPointerDown}
            onPointerMove={handleReelPointerMove}
            onPointerUp={handleReelPointerUp}
            onPointerLeave={handleReelPointerUp}
            role="button"
            tabIndex={0}
            aria-label="Spin vintage film reel"
            onClick={() => selectEra((eraIdx + 1) % THEME.eras.length)}
          >
            <Disc3 size={52} color={era.accent} />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginBottom: 14 }}>
            {THEME.eras.map((e, i) => (
              <button
                key={e.id}
                type="button"
                className={`mr-pill-btn ${i === eraIdx ? 'is-active' : ''}`}
                onClick={() => selectEra(i)}
              >
                {foundEras.includes(e.id) ? '✓ ' : ''}{e.label}
              </button>
            ))}
          </div>

          <div className="mr-era-items">
            {era.items.map((item) => {
              const isSolved = item.odd && foundEras.includes(era.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`mr-era-item ${isSolved ? 'is-found' : ''}`}
                  onClick={() => handlePickItem(item)}
                >
                  <span style={{ fontSize: '2.1rem' }}>{item.glyph}</span>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 14 }}>
            <span style={{ fontSize: '0.84rem', color: '#fde68a', fontWeight: 600 }}>
              {wrongMsg || 'Find the misplaced modern prop in every era!'}
            </span>
            <button type="button" className="mr-pill-btn" onClick={() => setStage(1)}>
              Skip to Climax Challenge
            </button>
          </div>
        </div>
      )}

      {stage === 1 && (
        <div className="mr-panel mr-fade-in" style={{ textAlign: 'center' }}>
          <h3 style={{ fontFamily: 'Cinzel, serif', color: '#ffd166', margin: '0 0 6px' }}>
            The Karan–Arjun Challenge!
          </h3>
          <p style={{ margin: '0 0 12px', color: '#e5d5bc', fontSize: '0.9rem' }}>
            Hold <strong>BOTH</strong> buttons together (two fingers on mobile, or keys <strong>A + D</strong> / <strong>← + →</strong>) to unlock the Housefull gate!
          </p>
          <div className="mr-ka-grid">
            <button
              type="button"
              className={`mr-ka-btn ${leftHeld ? 'is-pressed' : ''}`}
              onPointerDown={() => setLeftHeld(true)}
              onPointerUp={() => setLeftHeld(false)}
              onPointerLeave={() => setLeftHeld(false)}
            >
              KARAN<br /><small style={{ fontSize: '0.72rem', opacity: 0.85 }}>(Key A / ←)</small>
            </button>
            <button
              type="button"
              className={`mr-ka-btn ${rightHeld ? 'is-pressed' : ''}`}
              onPointerDown={() => setRightHeld(true)}
              onPointerUp={() => setRightHeld(false)}
              onPointerLeave={() => setRightHeld(false)}
            >
              ARJUN<br /><small style={{ fontSize: '0.72rem', opacity: 0.85 }}>(Key D / →)</small>
            </button>
          </div>
          <div style={{ marginTop: 18 }}>
            <button
              type="button"
              className="mr-pill-btn"
              onClick={() => {
                mrAudio.playPopcornBurst();
                onUnlock();
                setStage(2);
              }}
            >
              Single-Tap Unlock (Mouse Helper)
            </button>
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="mr-panel mr-fade-in" style={{ textAlign: 'center', background: 'radial-gradient(circle at 50% 0%, rgba(230,57,70,0.34), #160a09 68%)' }}>
          <div className="mr-housefull-sign">HOUSEFULL</div>
          <div style={{ fontSize: '1.6rem', letterSpacing: '0.35em', margin: '12px 0' }} aria-hidden="true">
            🍿✨🍿✨🍿
          </div>
          <div style={{ fontFamily: 'Oswald, sans-serif', letterSpacing: '0.28em', color: '#ffd166', fontSize: '1.1rem', marginBottom: 12 }}>
            — INTERVAL —
          </div>
          <div style={{ maxWidth: 560, margin: '0 auto', padding: 16, borderRadius: 14, border: '1px solid rgba(255,209,102,0.4)', background: 'rgba(10,6,6,0.75)' }}>
            <p style={{ margin: '0 0 12px', color: '#fff3d1', fontSize: '0.96rem', fontWeight: 600 }}>
              🥟 <strong>Samosa Seller:</strong> “Arre boss! Bina filmy gesture ke aage jaana mana hai! Show me your move:”
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
              {THEME.gestures.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className="mr-pill-btn"
                  style={{ padding: '10px 16px', fontSize: '0.84rem' }}
                  onClick={() => {
                    mrAudio.playPopcornBurst();
                    setSamosaReply(g.line);
                    window.setTimeout(() => setStage(3), 900);
                  }}
                >
                  {g.emoji} {g.label}
                </button>
              ))}
            </div>
            {samosaReply && (
              <p className="mr-fade-in" style={{ margin: '12px 0 0', color: '#86efac', fontWeight: 700 }}>
                “{samosaReply}”
              </p>
            )}
          </div>
        </div>
      )}

      {stage === 3 && (
        <div className="mr-reveal-banner is-d2 mr-fade-in">
          <div style={{ fontSize: '0.78rem', letterSpacing: '0.26em', color: '#ffd166', fontWeight: 700 }}>
            <Film size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            DAY 2 THEME UNLOCKED
          </div>
          <h2 className="mr-reveal-title" style={{ color: '#ffe599', textShadow: '0 0 28px rgba(230,57,70,0.65)' }}>
            FOREVER HOUSEFULL HUNGAMA
          </h2>
          <p className="mr-reveal-tagline">{THEME.tagline}</p>
          <p style={{ margin: '0 0 22px', color: '#fde68a', fontSize: '0.92rem' }}>{THEME.genres}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
            <button type="button" className="mr-cta" onClick={() => setStage(4)}>
              <Sparkles size={16} /> Enter Time-Travel Trial Room
            </button>
            <button type="button" className="mr-cta mr-cta-ghost" onClick={onBackToLobby}>
              Back to Cinema Lobby
            </button>
          </div>
        </div>
      )}

      {stage === 4 && (
        <div className="mr-panel mr-fade-in">
          <div className="mr-mirror-frame" style={{ filter: activeFilter.filter }}>
            <div style={{ fontSize: '0.74rem', letterSpacing: '0.2em', color: '#ffd166', fontWeight: 700 }}>
              BOLLYWOOD TIME-TRAVELLING MIRROR
            </div>
            <h3 style={{ fontFamily: 'Cinzel, serif', margin: '6px 0 10px', color: '#fff' }}>
              {activeFilter.label} Look
            </h3>
            <input
              type="range"
              min="0"
              max="100"
              value={sliderVal}
              onChange={(e) => setSliderVal(Number(e.target.value))}
              aria-label="Slide through cinema eras"
              style={{ width: '100%', accentColor: '#ffd166' }}
            />
          </div>

          <div className="mr-char-grid">
            {THEME.characters.map((ch) => {
              const isPicked = selectedCharacter?.id === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  className={`mr-char-card ${isPicked ? 'is-selected' : ''}`}
                  style={{ filter: activeFilter.filter }}
                  onClick={() => {
                    mrAudio.playPopcornBurst();
                    onSelectCharacter(ch);
                  }}
                >
                  <div className="mr-char-avatar" style={{ background: ch.color }}>
                    {CHAR_GLYPHS[ch.silhouette] || '🎬'}
                  </div>
                  <strong style={{ fontSize: '0.92rem' }}>{ch.name}</strong>
                  <span style={{ fontSize: '0.72rem', color: '#ffd166' }}>{ch.inspiredBy}</span>
                  <span style={{ fontSize: '0.7rem', color: '#d6d3d1' }}>{ch.trait}</span>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 22 }}>
            <button type="button" className="mr-cta" onClick={onBackToLobby}>
              <CheckCircle2 size={16} /> Save & Return to Lobby
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
