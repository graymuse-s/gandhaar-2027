import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Mail, Sparkles, Wand2, Zap } from 'lucide-react';
import { MISSING_REELS_THEMES } from './data';
import { mrAudio } from './audio';

const THEME = MISSING_REELS_THEMES.day1;
const DOLL_SPOTS = [
  { x: 16, y: 74 },
  { x: 82, y: 34 },
  { x: 24, y: 44 },
  { x: 74, y: 76 },
];
const CHAR_GLYPHS = {
  wizard: '🧙',
  hero: '🦸',
  doll: '🪆',
  puppet: '🎭',
  spirit: '👻',
  dancer: '💃',
  storm: '⚡',
};

export default function Day1HocusPocus({
  isUnlocked,
  selectedCharacter,
  onUnlock,
  onSelectCharacter,
  onBackToLobby,
}) {
  // stages: 0 haveli clues, 1 chalk erase, 2 lightning bolt, 3 reveal, 4 green room
  const [stage, setStage] = useState(isUnlocked ? 3 : 0);
  const [torch, setTorch] = useState({ x: 50, y: 50 });
  const [foundClues, setFoundClues] = useState([]);
  const [dollSpotIdx, setDollSpotIdx] = useState(0);
  const [chalkPercent, setChalkPercent] = useState(100);
  const [boltPoints, setBoltPoints] = useState([]);
  const [boltDone, setBoltDone] = useState(false);
  const [knockCount, setKnockCount] = useState(0);
  const [activeCategory, setActiveCategory] = useState('All');

  const haveliRef = useRef(null);
  const chalkRef = useRef(null);
  const chalkErasingRef = useRef(false);
  const boltRef = useRef(null);
  const boltDrawingRef = useRef(false);
  const dollCooldownRef = useRef(0);

  // Move doll whenever torch looks away from its current spot
  useEffect(() => {
    if (stage !== 0) return;
    const spot = DOLL_SPOTS[dollSpotIdx];
    const dist = Math.hypot(torch.x - spot.x, torch.y - spot.y);
    const now = Date.now();
    if (dist > 34 && now - dollCooldownRef.current > 1800) {
      dollCooldownRef.current = now;
      setDollSpotIdx((idx) => (idx + 1) % DOLL_SPOTS.length);
    }
  }, [torch, dollSpotIdx, stage]);

  // Draw chalk wall text on Stage 1
  useEffect(() => {
    if (stage !== 1) return;
    const canvas = chalkRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#1b1126';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle brick texture lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let y = 28; y < canvas.height; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#f8d7da';
    ctx.font = 'bold 42px Cinzel, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('O STREE', canvas.width / 2, canvas.height / 2 - 24);
    ctx.fillText('KAL AANA', canvas.width / 2, canvas.height / 2 + 28);
    ctx.strokeStyle = 'rgba(248,113,113,0.45)';
    ctx.lineWidth = 2;
    ctx.strokeText('O STREE', canvas.width / 2, canvas.height / 2 - 24);
    ctx.strokeText('KAL AANA', canvas.width / 2, canvas.height / 2 + 28);
    setChalkPercent(100);
  }, [stage]);

  const handleHaveliPointer = (e) => {
    const rect = haveliRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setTorch({ x, y });
  };

  const handleFindClue = (clueId) => {
    if (foundClues.includes(clueId)) return;
    mrAudio.playSpookyChime();
    const next = [...foundClues, clueId];
    setFoundClues(next);
    if (next.length === THEME.clues.length) {
      window.setTimeout(() => setStage(1), 650);
    }
  };

  const eraseAt = (clientX, clientY) => {
    const canvas = chalkRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(13, 8, 22, 0.92)';
    ctx.beginPath();
    ctx.arc(x, y, 36, 0, Math.PI * 2);
    ctx.fill();

    // Measure erased coverage cheaply by sampling pixels
    const sample = ctx.getImageData(60, 40, canvas.width - 120, canvas.height - 80).data;
    let remaining = 0;
    let total = 0;
    for (let i = 0; i < sample.length; i += 64) {
      total += 1;
      if (sample[i] > 170) remaining += 1;
    }
    const pct = Math.min(100, Math.round((remaining / Math.max(1, total)) * 420));
    setChalkPercent(pct);
    if (pct <= 14) {
      mrAudio.playSpookyChime();
      setStage(2);
    }
  };

  const addBoltPoint = (clientX, clientY, reset = false) => {
    const canvas = boltRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const pt = {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
    setBoltPoints((prev) => {
      const next = reset ? [pt] : [...prev, pt];
      const ctx = canvas.getContext('2d');
      if (ctx) {
        if (reset) ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = '#22c55e';
        ctx.shadowBlur = 16;
        ctx.beginPath();
        next.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
      }
      if (next.length >= 12 && !boltDone) {
        setBoltDone(true);
        mrAudio.playThunderMagic();
        onUnlock();
        window.setTimeout(() => setStage(3), 850);
      }
      return next;
    });
  };

  const triggerBoltAuto = () => {
    if (boltDone) return;
    setBoltDone(true);
    mrAudio.playThunderMagic();
    onUnlock();
    window.setTimeout(() => setStage(3), 650);
  };

  const eyeOffsetX = Math.max(-5, Math.min(5, (torch.x - 50) * 0.14));
  const eyeOffsetY = Math.max(-3, Math.min(3, (torch.y - 34) * 0.12));
  const dollPos = DOLL_SPOTS[dollSpotIdx];

  const categories = ['All', ...THEME.greenRoomCategories];
  const visibleChars =
    activeCategory === 'All'
      ? THEME.characters
      : THEME.characters.filter((c) => c.category === activeCategory);

  const handleKnock = () => {
    mrAudio.playKnock();
    setKnockCount((n) => n + 1);
  };

  return (
    <div className="mr-world mr-fade-in">
      <div className="mr-world-head">
        <button type="button" className="mr-pill-btn" onClick={onBackToLobby}>
          <ArrowLeft size={14} /> Lobby
        </button>
        <div className="mr-step-dots" aria-label="Day 1 progress">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={`mr-step-dot ${stage === i ? 'is-active' : stage > i ? 'is-done' : ''}`}
            />
          ))}
        </div>
        <span className="mr-pill-btn" style={{ borderColor: 'rgba(155,93,229,0.6)', color: '#d8b4fe' }}>
          REEL 01 · DAY 1
        </span>
      </div>

      {stage === 0 && (
        <div className="mr-panel">
          <h3 style={{ fontFamily: 'Cinzel, serif', margin: '0 0 6px', color: '#d8b4fe' }}>
            The Haunted Haveli — Find 3 Magical Clues ({foundClues.length}/3)
          </h3>
          <p style={{ margin: '0 0 14px', color: '#c6b9a5', fontSize: '0.88rem' }}>
            Move your finger or mouse to sweep the torchlight. Watch the portrait eyes follow you — and tap the glowing clues!
          </p>

          <div
            ref={haveliRef}
            className="mr-haveli"
            onPointerMove={handleHaveliPointer}
            onPointerDown={handleHaveliPointer}
          >
            <div className="mr-haveli-wall" />

            <div className="mr-portrait" aria-label="Watching portrait">
              <div className="mr-eye-pair">
                <div className="mr-eye">
                  <span
                    className="mr-pupil"
                    style={{ transform: `translate(calc(-50% + ${eyeOffsetX}px), calc(-50% + ${eyeOffsetY}px))` }}
                  />
                </div>
                <div className="mr-eye">
                  <span
                    className="mr-pupil"
                    style={{ transform: `translate(calc(-50% + ${eyeOffsetX}px), calc(-50% + ${eyeOffsetY}px))` }}
                  />
                </div>
              </div>
              <span style={{ fontSize: '0.62rem', letterSpacing: '0.16em', color: '#c4b5fd' }}>
                EST. 1899
              </span>
            </div>

            <div
              className="mr-doll"
              style={{ left: `${dollPos.x}%`, top: `${dollPos.y}%`, transform: 'translate(-50%, -50%)' }}
              aria-hidden="true"
            >
              🪆
            </div>

            {THEME.clues.map((clue) => {
              const found = foundClues.includes(clue.id);
              const Icon = clue.icon === 'mail' ? Mail : clue.icon === 'wand' ? Wand2 : Sparkles;
              return (
                <button
                  key={clue.id}
                  type="button"
                  className={`mr-clue-hotspot ${found ? 'is-found' : ''}`}
                  style={{ left: `${clue.x}%`, top: `${clue.y}%` }}
                  onClick={() => handleFindClue(clue.id)}
                >
                  {found ? <CheckCircle2 size={14} /> : <Icon size={14} />}
                  {found ? `${clue.name} ✓` : clue.name}
                </button>
              );
            })}

            <div
              className="mr-torch-mask"
              style={{
                background: `radial-gradient(circle 120px at ${torch.x}% ${torch.y}%, transparent 0%, rgba(7,4,14,0.62) 64%, rgba(5,3,10,0.92) 100%)`,
              }}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 12 }}>
            <span style={{ fontSize: '0.8rem', color: '#a7f3d0' }}>
              Hint: The doll moves whenever you look away.
            </span>
            <button
              type="button"
              className="mr-pill-btn"
              onClick={() => {
                setFoundClues(THEME.clues.map((c) => c.id));
                setStage(1);
              }}
            >
              Skip Torchlight
            </button>
          </div>
        </div>
      )}

      {stage === 1 && (
        <div className="mr-panel mr-fade-in" style={{ textAlign: 'center' }}>
          <h3 style={{ fontFamily: 'Cinzel, serif', color: '#fda4af', margin: '0 0 6px' }}>
            The Haunted Chalk Wall
          </h3>
          <p style={{ margin: '0 0 14px', color: '#d4c5d9', fontSize: '0.9rem' }}>
            Rub your finger or mouse across the wall to erase <strong>“O STREE KAL AANA”</strong>!
          </p>
          <canvas
            ref={chalkRef}
            width={560}
            height={220}
            className="mr-canvas-pad"
            onPointerDown={(e) => {
              chalkErasingRef.current = true;
              eraseAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (chalkErasingRef.current) eraseAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => { chalkErasingRef.current = false; }}
            onPointerLeave={() => { chalkErasingRef.current = false; }}
          />
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 14, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.84rem', color: '#bbf7d0' }}>
              Chalk remaining: {chalkPercent}%
            </span>
            <button type="button" className="mr-pill-btn" onClick={() => setStage(2)}>
              Wipe Wall Clean
            </button>
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="mr-panel mr-fade-in" style={{ textAlign: 'center' }}>
          <h3 style={{ fontFamily: 'Cinzel, serif', color: '#c084fc', margin: '0 0 6px' }}>
            Cast the Lightning Spell
          </h3>
          <p style={{ margin: '0 0 14px', color: '#d4c5d9', fontSize: '0.9rem' }}>
            Draw a lightning bolt across the rune pad to turn the haunted haveli into a magical castle!
          </p>
          <canvas
            ref={boltRef}
            width={560}
            height={220}
            className="mr-canvas-pad"
            onPointerDown={(e) => {
              boltDrawingRef.current = true;
              addBoltPoint(e.clientX, e.clientY, true);
            }}
            onPointerMove={(e) => {
              if (boltDrawingRef.current) addBoltPoint(e.clientX, e.clientY, false);
            }}
            onPointerUp={() => { boltDrawingRef.current = false; }}
            onPointerLeave={() => { boltDrawingRef.current = false; }}
          />
          <div style={{ marginTop: 14 }}>
            <button type="button" className="mr-cta" onClick={triggerBoltAuto}>
              <Zap size={16} /> Strike Lightning ({boltPoints.length > 0 ? 'Casting…' : 'Tap to Cast'})
            </button>
          </div>
        </div>
      )}

      {stage === 3 && (
        <div className="mr-reveal-banner is-d1 mr-fade-in">
          <div style={{ fontSize: '0.78rem', letterSpacing: '0.26em', color: '#bbf7d0', fontWeight: 700 }}>
            🏰 CASTLE DOORS UNLOCKED · DAY 1 THEME
          </div>
          <h2 className="mr-reveal-title" style={{ color: '#e9d5ff', textShadow: '0 0 28px rgba(34,197,94,0.65)' }}>
            HOCUS POCUS
          </h2>
          <p className="mr-reveal-tagline">{THEME.tagline}</p>
          <p style={{ margin: '0 0 22px', color: '#dcfce7', fontSize: '0.92rem' }}>{THEME.genres}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
            <button type="button" className="mr-cta" onClick={() => setStage(4)}>
              <Sparkles size={16} /> Enter Haunted Green Room
            </button>
            <button type="button" className="mr-cta mr-cta-ghost" onClick={onBackToLobby}>
              Back to Cinema Lobby
            </button>
          </div>
        </div>
      )}

      {stage === 4 && (
        <div className="mr-panel mr-fade-in">
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <h3 style={{ fontFamily: 'Cinzel, serif', color: '#d8b4fe', margin: '0 0 6px' }}>
              Green Room — The Haunted Wardrobe
            </h3>
            <p style={{ margin: '0 0 14px', color: '#c6b9a5', fontSize: '0.88rem' }}>
              Knock on the mysterious cupboard to cycle silhouettes, then select your Day 1 character.
            </p>
            <button type="button" className="mr-cupboard-btn" onClick={handleKnock}>
              {knockCount === 0
                ? 'KNOCK KNOCK!'
                : `Silhouette #${(knockCount % THEME.characters.length) + 1}: ${CHAR_GLYPHS[THEME.characters[knockCount % THEME.characters.length].silhouette]}`}
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginBottom: 10 }}>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`mr-pill-btn ${activeCategory === cat ? 'is-active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mr-char-grid">
            {visibleChars.map((ch) => {
              const isPicked = selectedCharacter?.id === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  className={`mr-char-card ${isPicked ? 'is-selected' : ''}`}
                  onClick={() => {
                    mrAudio.playSpookyChime();
                    onSelectCharacter(ch);
                  }}
                >
                  <div className="mr-char-avatar" style={{ background: ch.color }}>
                    {CHAR_GLYPHS[ch.silhouette] || '✨'}
                  </div>
                  <strong style={{ fontSize: '0.94rem' }}>{ch.name}</strong>
                  <span style={{ fontSize: '0.72rem', color: '#c084fc' }}>{ch.inspiredBy}</span>
                  <span style={{ fontSize: '0.7rem', color: '#a8a29e' }}>{ch.category} · {ch.badge}</span>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginTop: 22 }}>
            <button type="button" className="mr-cta" onClick={onBackToLobby}>
              <CheckCircle2 size={16} /> Save & Return to Lobby
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
