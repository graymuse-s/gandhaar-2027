import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Crown, Sparkles, Volume2 } from 'lucide-react';
import { MISSING_REELS_THEMES } from './data';
import { mrAudio } from './audio';

const THEME = MISSING_REELS_THEMES.day3;
const CHAR_GLYPHS = {
  empress: '👸',
  sovereign: '🤴',
  warriorqueen: '⚔️',
  general: '🛡️',
  poet: '🕯️',
  champion: '🦁',
};

export default function Day3RoyalGupshap({
  isUnlocked,
  selectedCharacter,
  royalLook,
  onUpdateRoyalLook,
  onUnlock,
  onSelectCharacter,
  onBackToLobby,
}) {
  // stages: 0 chat clues, 1 wax seal swipe, 2 Sheesh Mahal mirrors, 3 reveal, 4 dressing chamber
  const [stage, setStage] = useState(isUnlocked ? 3 : 0);
  const [visibleCount, setVisibleCount] = useState(2);
  const [cluesFound, setCluesFound] = useState([]);
  const [vanished, setVanished] = useState(false);
  const [voicePlaying, setVoicePlaying] = useState(false);
  const [sealX, setSealX] = useState(0);
  const [slots, setSlots] = useState([null, null, null]);
  const [dragShard, setDragShard] = useState(null);
  const [dragItem, setDragItem] = useState(null);
  const sealTrackRef = useRef(null);
  const sealDraggingRef = useRef(false);

  // Drip chat messages naturally
  useEffect(() => {
    if (stage !== 0 || visibleCount >= THEME.chatMessages.length) return undefined;
    const t = window.setTimeout(() => {
      mrAudio.playChatPing();
      setVisibleCount((c) => Math.min(THEME.chatMessages.length, c + 1));
    }, 950);
    return () => window.clearTimeout(t);
  }, [stage, visibleCount]);

  // Fade disappearing message slightly after it arrives
  useEffect(() => {
    if (stage !== 0 || visibleCount < 4 || vanished) return undefined;
    const t = window.setTimeout(() => setVanished(true), 7500);
    return () => window.clearTimeout(t);
  }, [stage, visibleCount, vanished]);

  const requiredClues = THEME.chatMessages.filter((m) => m.clueLabel).map((m) => m.id);

  const handleTapClue = (id) => {
    if (cluesFound.includes(id)) return;
    mrAudio.playMirrorChime();
    const next = [...cluesFound, id];
    setCluesFound(next);
    if (next.length >= 2) {
      window.setTimeout(() => setStage(1), 650);
    }
  };

  const moveSeal = (clientX) => {
    const rect = sealTrackRef.current?.getBoundingClientRect();
    if (!rect) return;
    const max = Math.max(120, rect.width - 58);
    const next = Math.max(0, Math.min(max, clientX - rect.left - 24));
    setSealX(next);
    if (next >= max * 0.82) {
      sealDraggingRef.current = false;
      mrAudio.playSealCrack();
      setStage(2);
    }
  };

  const placeShard = (shardId, slotIdx) => {
    const shard = THEME.mirrorShards.find((s) => s.id === shardId);
    if (!shard || slots[slotIdx]) return;
    if (shard.target === slotIdx) {
      mrAudio.playMirrorChime();
      const next = [...slots];
      next[slotIdx] = shard;
      setSlots(next);
      if (next.every(Boolean)) {
        onUnlock();
        window.setTimeout(() => setStage(3), 550);
      }
    } else {
      mrAudio.playWrongBuzzer();
    }
  };

  const remainingShards = THEME.mirrorShards.filter((s) => !slots.some((sl) => sl?.id === s.id));
  const equippedBySlot = (slot) =>
    THEME.wardrobeItems.find((i) => i.id === royalLook?.[slot]);

  return (
    <div className="mr-world mr-fade-in">
      <div className="mr-world-head">
        <button type="button" className="mr-pill-btn" onClick={onBackToLobby}>
          <ArrowLeft size={14} /> Lobby
        </button>
        <div className="mr-step-dots" aria-label="Day 3 progress">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={`mr-step-dot ${stage === i ? 'is-active' : stage > i ? 'is-done' : ''}`}
            />
          ))}
        </div>
        <span className="mr-pill-btn" style={{ borderColor: 'rgba(212,175,55,0.6)', color: '#fde68a' }}>
          REEL 03 · DAY 3
        </span>
      </div>

      {stage === 0 && (
        <div className="mr-panel mr-fade-in">
          <div style={{ textAlign: 'center', marginBottom: 14 }}>
            <span className="mr-pill-btn" style={{ borderColor: '#10b981', color: '#a7f3d0', marginBottom: 8 }}>
              🔔 YOU HAVE BEEN ADDED TO A GROUP
            </span>
            <h3 style={{ fontFamily: 'Cinzel, serif', color: '#fde68a', margin: '6px 0 4px' }}>
              DARBAR KE SECRETS
            </h3>
            <p style={{ margin: 0, color: '#c6b9a5', fontSize: '0.86rem' }}>
              Tap <strong>2 hidden royal clues</strong> inside the chat ({cluesFound.length}/2 found).
            </p>
          </div>

          <div className="mr-chat-shell">
            <div className="mr-chat-header">
              <strong style={{ fontSize: '0.88rem', color: '#ffe29a' }}>👑 Darbar Ke Secrets (6 Royals)</strong>
              <span style={{ fontSize: '0.7rem', color: '#a7f3d0' }}>online</span>
            </div>
            <div className="mr-chat-body">
              {THEME.chatMessages.slice(0, visibleCount).map((msg) => {
                const isClue = Boolean(msg.clueLabel);
                const isFound = cluesFound.includes(msg.id);
                return (
                  <div
                    key={msg.id}
                    className="mr-chat-msg"
                    style={{
                      borderLeftColor: msg.color,
                      opacity: msg.type === 'disappearing' && vanished && !isFound ? 0.52 : 1,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 3 }}>
                      <strong style={{ fontSize: '0.78rem', color: msg.color }}>
                        {msg.sender} <span style={{ color: '#9ca3af', fontWeight: 500 }}>({msg.inspired})</span>
                      </strong>
                      {msg.type === 'disappearing' && (
                        <span style={{ fontSize: '0.66rem', color: '#f9a8d4' }}>
                          {vanished ? 'Fading…' : 'Disappearing'}
                        </span>
                      )}
                    </div>
                    <p style={{ margin: '0 0 6px', fontSize: '0.86rem', color: '#f5f5f4' }}>{msg.text}</p>

                    {msg.type === 'voice' && (
                      <button
                        type="button"
                        className="mr-pill-btn"
                        style={{ marginBottom: 6 }}
                        onClick={() => {
                          mrAudio.playVoiceNote();
                          setVoicePlaying(true);
                          window.setTimeout(() => setVoicePlaying(false), 1200);
                        }}
                      >
                        <Volume2 size={13} />
                        {voicePlaying ? `Playing ${msg.duration}: ${msg.transcript}` : `Voice Note · ${msg.duration}`}
                      </button>
                    )}

                    {isClue && (
                      <div>
                        <button
                          type="button"
                          className={`mr-pill-btn ${isFound ? 'is-active' : ''}`}
                          onClick={() => handleTapClue(msg.id)}
                        >
                          {isFound ? <CheckCircle2 size={13} /> : <Sparkles size={13} />}
                          {isFound ? 'Clue Collected!' : msg.clueLabel}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 14 }}>
            <button
              type="button"
              className="mr-pill-btn"
              onClick={() => {
                setCluesFound(requiredClues.slice(0, 2));
                setStage(1);
              }}
            >
              Jump to Royal Sealed Letter
            </button>
          </div>
        </div>
      )}

      {stage === 1 && (
        <div className="mr-panel mr-fade-in" style={{ textAlign: 'center', background: 'radial-gradient(circle at 50% 20%, rgba(136,19,55,0.42), #14080e 70%)' }}>
          <Crown size={34} color="#ffd166" />
          <h3 style={{ fontFamily: 'Cinzel, serif', color: '#fde68a', margin: '8px 0 6px' }}>
            A Royal Sealed Letter Has Arrived
          </h3>
          <p style={{ margin: '0 auto 10px', maxWidth: 460, color: '#e5d5bc', fontSize: '0.9rem' }}>
            Swipe the crimson wax seal across the track to break it open and enter the Sheesh Mahal.
          </p>
          <div
            ref={sealTrackRef}
            className="mr-seal-track"
            onPointerMove={(e) => { if (sealDraggingRef.current) moveSeal(e.clientX); }}
            onPointerUp={() => { sealDraggingRef.current = false; }}
            onPointerLeave={() => { sealDraggingRef.current = false; }}
          >
            <span style={{ fontSize: '0.78rem', letterSpacing: '0.16em', color: '#fde68a', fontWeight: 700 }}>
              SWIPE TO BREAK SEAL →
            </span>
            <button
              type="button"
              className="mr-wax-seal"
              style={{ transform: `translateX(${sealX}px)` }}
              onPointerDown={() => { sealDraggingRef.current = true; }}
              onClick={() => {
                mrAudio.playSealCrack();
                setStage(2);
              }}
              aria-label="Break royal wax seal"
            >
              ♛
            </button>
          </div>
        </div>
      )}

      {stage === 2 && (
        <div className="mr-panel mr-fade-in" style={{ textAlign: 'center', background: 'radial-gradient(circle at 50% 15%, rgba(16,185,129,0.28), rgba(136,19,55,0.3), #091210 74%)' }}>
          <h3 style={{ fontFamily: 'Cinzel, serif', color: '#fde68a', margin: '0 0 6px' }}>
            The Sheesh Mahal — Align the Broken Mirrors
          </h3>
          <p style={{ margin: '0 0 8px', color: '#d1fae5', fontSize: '0.88rem' }}>
            Drag each crystal shard into its matching slot (or tap a shard to snap it into place!).
          </p>

          <div className="mr-mirror-slots">
            {THEME.mirrorShards.map((targetShard, idx) => {
              const filled = slots[idx];
              return (
                <div
                  key={targetShard.id}
                  className={`mr-mirror-slot ${filled ? 'is-filled' : ''}`}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragShard) placeShard(dragShard, idx);
                    setDragShard(null);
                  }}
                >
                  {filled ? filled.word : `SHARD ${idx + 1}`}
                </div>
              );
            })}
          </div>

          <div className="mr-shard-tray">
            {remainingShards.map((shard) => (
              <button
                key={shard.id}
                type="button"
                draggable
                className="mr-shard"
                onDragStart={() => setDragShard(shard.id)}
                onClick={() => placeShard(shard.id, shard.target)}
              >
                {shard.word}
              </button>
            ))}
          </div>
        </div>
      )}

      {stage === 3 && (
        <div className="mr-reveal-banner is-d3 mr-fade-in">
          <div style={{ fontSize: '0.78rem', letterSpacing: '0.26em', color: '#a7f3d0', fontWeight: 700 }}>
            <Crown size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            DAY 3 THEME UNLOCKED
          </div>
          <h2 className="mr-reveal-title" style={{ color: '#fde68a', textShadow: '0 0 28px rgba(16,185,129,0.65)' }}>
            THE ROYAL GUPSHAP
          </h2>
          <p className="mr-reveal-tagline">{THEME.tagline}</p>
          <p style={{ margin: '0 0 22px', color: '#d1fae5', fontSize: '0.92rem' }}>{THEME.genres}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
            <button type="button" className="mr-cta" onClick={() => setStage(4)}>
              <Sparkles size={16} /> Enter Royal Dressing Chamber
            </button>
            <button type="button" className="mr-cta mr-cta-ghost" onClick={onBackToLobby}>
              Back to Cinema Lobby
            </button>
          </div>
        </div>
      )}

      {stage === 4 && (
        <div className="mr-panel mr-fade-in">
          <h3 style={{ fontFamily: 'Cinzel, serif', color: '#fde68a', margin: '0 0 6px', textAlign: 'center' }}>
            Green Room — Royal Dressing Chamber
          </h3>
          <p style={{ margin: '0 0 18px', color: '#d1fae5', fontSize: '0.86rem', textAlign: 'center' }}>
            Drag & drop (or tap) royal attire onto the mannequin, then choose your Day 3 royal persona.
          </p>

          <div className="mr-dressing-layout">
            <div
              className="mr-mannequin-card"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragItem) {
                  mrAudio.playMirrorChime();
                  onUpdateRoyalLook(dragItem.slot, dragItem.id);
                }
                setDragItem(null);
              }}
            >
              <div style={{ fontSize: '0.72rem', letterSpacing: '0.16em', color: '#ffd166', marginBottom: 8 }}>
                YOUR ROYAL LOOK
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '12px 0' }}>
                <span style={{ fontSize: '2rem' }}>{equippedBySlot('head')?.glyph || '👑'}</span>
                <span style={{ fontSize: '1.5rem' }}>{equippedBySlot('neck')?.glyph || '📿'}</span>
                <span style={{ fontSize: '2.8rem' }}>{equippedBySlot('outfit')?.glyph || '🥻'}</span>
                <span style={{ fontSize: '1.7rem' }}>{equippedBySlot('accessory')?.glyph || '🦚'}</span>
              </div>
              <div style={{ fontSize: '0.72rem', color: '#a7f3d0', lineHeight: 1.5 }}>
                {equippedBySlot('head')?.label} · {equippedBySlot('outfit')?.label}
              </div>
            </div>

            <div>
              <div className="mr-wardrobe-grid">
                {THEME.wardrobeItems.map((item) => {
                  const isEq = royalLook?.[item.slot] === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      draggable
                      className={`mr-wardrobe-item ${isEq ? 'is-equipped' : ''}`}
                      onDragStart={() => setDragItem(item)}
                      onClick={() => {
                        mrAudio.playMirrorChime();
                        onUpdateRoyalLook(item.slot, item.id);
                      }}
                    >
                      <span style={{ fontSize: '1.6rem' }}>{item.glyph}</span>
                      <span>{item.label}</span>
                      <span style={{ fontSize: '0.66rem', color: '#a7f3d0', textTransform: 'uppercase' }}>
                        {item.slot}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <h4 style={{ fontFamily: 'Cinzel, serif', color: '#fde68a', margin: '22px 0 6px', textAlign: 'center' }}>
            Pick Your Favourite Royal Persona
          </h4>
          <div className="mr-char-grid">
            {THEME.characters.map((ch) => {
              const isPicked = selectedCharacter?.id === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  className={`mr-char-card ${isPicked ? 'is-selected' : ''}`}
                  onClick={() => {
                    mrAudio.playMirrorChime();
                    onSelectCharacter(ch);
                  }}
                >
                  <div className="mr-char-avatar" style={{ background: ch.color }}>
                    {CHAR_GLYPHS[ch.silhouette] || '👑'}
                  </div>
                  <strong style={{ fontSize: '0.92rem' }}>{ch.name}</strong>
                  <span style={{ fontSize: '0.72rem', color: '#fde68a' }}>{ch.inspiredBy}</span>
                  <span style={{ fontSize: '0.7rem', color: '#d1fae5' }}>{ch.trait}</span>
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
