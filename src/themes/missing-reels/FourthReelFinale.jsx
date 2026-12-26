import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Download, Film, RotateCcw, Share2, Sparkles, Ticket } from 'lucide-react';
import { MISSING_REELS_THEMES } from './data';
import { mrAudio } from './audio';

export default function FourthReelFinale({
  mode = 'fourth', // 'fourth' | 'credits'
  visitorName,
  unlocked,
  selectedCharacters,
  onFourthUnlocked,
  onBackToLobby,
  onReplayAll,
}) {
  const [phase, setPhase] = useState(mode === 'credits' ? 'credits' : 'can');
  // 'can' -> 'explode' -> 'credits'
  const [shareNote, setShareNote] = useState('');
  const canvasRef = useRef(null);

  const safeName = (visitorName || 'SUPERSTAR').trim().toUpperCase();
  const d1Char = selectedCharacters?.day1?.name || 'Midnight Mystery Guest';
  const d2Char = selectedCharacters?.day2?.name || 'Box Office Showstopper';
  const d3Char = selectedCharacters?.day3?.name || 'Royal Court Icon';

  const triggerExplosion = () => {
    mrAudio.playGrandFinale();
    onFourthUnlocked?.();
    setPhase('explode');
    window.setTimeout(() => setPhase('credits'), 2400);
  };

  // Generate personalized movie poster on canvas when credits show
  useEffect(() => {
    if (phase !== 'credits') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#2a0915');
    bg.addColorStop(0.5, '#09070f');
    bg.addColorStop(1, '#1b1105');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Golden spotlight cone
    const spot = ctx.createRadialGradient(w / 2, h * 0.25, 20, w / 2, h * 0.35, 360);
    spot.addColorStop(0, 'rgba(255, 218, 128, 0.42)');
    spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);

    // Double golden border
    ctx.strokeStyle = '#f5c451';
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.strokeStyle = 'rgba(255, 226, 154, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 32, w - 64, h - 64);

    // Header
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe29a';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('THE CINEMA CHRONICLES', w / 2, 82);

    ctx.fillStyle = '#f5c451';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.fillText('GANDHAAR 2027', w / 2, 136);

    ctx.fillStyle = '#e7d5b5';
    ctx.font = '600 16px sans-serif';
    ctx.fillText('PRESENTS THE MISSING REELS', w / 2, 168);

    // Three film frames
    const frames = [
      { label: 'DAY 1', title: 'HOCUS POCUS', char: d1Char, color: '#9b5de5' },
      { label: 'DAY 2', title: 'HOUSEFULL HUNGAMA', char: d2Char, color: '#e63946' },
      { label: 'DAY 3', title: 'ROYAL GUPSHAP', char: d3Char, color: '#10b981' },
    ];
    frames.forEach((f, idx) => {
      const fy = 210 + idx * 96;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(58, fy, w - 116, 78);
      ctx.fillStyle = f.color;
      ctx.fillRect(58, fy, 10, 78);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffe29a';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(`${f.label} · ${f.title}`, 84, fy + 28);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 19px Georgia, serif';
      ctx.fillText(f.char, 84, fy + 56);
    });

    // Starring billing
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5c451';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('STARRING', w / 2, 540);
    ctx.fillStyle = '#fff7e6';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(safeName, w / 2, 582);

    // Golden ticket badge
    ctx.fillStyle = '#f5c451';
    ctx.fillRect(110, 616, w - 220, 48);
    ctx.fillStyle = '#1d1003';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('GOLDEN TICKET COMPLETE ✓', w / 2, 646);

    ctx.fillStyle = '#ffe29a';
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillText('“PICTURE ABHI BAAKI HAI.”', w / 2, 712);

    ctx.fillStyle = '#a89f91';
    ctx.font = '500 13px sans-serif';
    ctx.fillText("MKSSS's Cummins College of Engineering for Women", w / 2, 748);
  }, [phase, safeName, d1Char, d2Char, d3Char]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `gandhaar-2027-${safeName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setShareNote('Poster downloaded! Ready to post on Instagram Stories.');
  };

  const shareText = `STARRING: ${safeName} in GANDHAAR 2027 – The Missing Reels! Day 1: ${d1Char} | Day 2: ${d2Char} | Day 3: ${d3Char}. Picture abhi baaki hai!`;

  const handleWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleInstagram = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      }
      setShareNote('Caption copied! Download your poster above and share to Instagram.');
    } catch {
      setShareNote('Download your poster above to share directly on Instagram!');
    }
  };

  return (
    <div className="mr-world mr-fade-in">
      <div className="mr-world-head">
        <button type="button" className="mr-pill-btn" onClick={onBackToLobby}>
          <ArrowLeft size={14} /> Lobby
        </button>
        <span className="mr-pill-btn" style={{ borderColor: '#f5c451', color: '#ffe29a' }}>
          <Sparkles size={13} /> REEL 04 · GRAND FINALE
        </span>
      </div>

      {phase === 'can' && (
        <div className="mr-fourth-explode mr-fade-in" style={{ background: '#050408' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
            <div className="mr-film-can" style={{ background: 'radial-gradient(circle at 30% 30%, #ffe29a, #9a6508 75%)', borderColor: '#ffd166' }}>
              <div className="mr-film-can-rotor" style={{ animation: 'mrSpin 8s linear infinite' }}>04</div>
            </div>
          </div>
          <div style={{ fontSize: '0.78rem', letterSpacing: '0.28em', color: '#f5c451', marginBottom: 8 }}>
            ALL THREE REELS ASSEMBLED
          </div>
          <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.6rem, 4vw, 2.6rem)', margin: '0 0 12px', color: '#fff' }}>
            THERE IS ONE MORE STORY.
          </h2>
          <p style={{ color: '#e5d5bc', maxWidth: 480, margin: '0 auto 22px', fontSize: '0.94rem' }}>
            Click the secret fourth film can to bring Reels 01, 02, and 03 together.
          </p>
          <button type="button" className="mr-cta" onClick={triggerExplosion}>
            <Film size={16} /> Unlock the Final Reel
          </button>
        </div>
      )}

      {phase === 'explode' && (
        <div className="mr-fourth-explode mr-fade-in">
          <div style={{ fontSize: '2.2rem', marginBottom: 10 }}>✨🎞️✨</div>
          <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.6rem, 4vw, 2.7rem)', margin: '0 0 10px', color: '#fff', textShadow: '0 0 36px rgba(245,196,81,0.9)' }}>
            THE FINAL REEL WAS NEVER MISSING.
          </h2>
          <p style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.1rem, 2.4vw, 1.6rem)', color: '#ffe29a', margin: 0 }}>
            IT WAS WAITING FOR YOU.
          </p>
        </div>
      )}

      {phase === 'credits' && (
        <div className="mr-credits-box mr-fade-in">
          <div style={{ fontSize: '0.74rem', letterSpacing: '0.28em', color: '#f5c451', marginBottom: 6 }}>
            END CREDITS · GANDHAAR 2027
          </div>
          <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', margin: '0 0 6px', color: '#fff' }}>
            STARRING: {safeName}
          </h2>
          <p style={{ margin: '0 0 14px', color: '#ffe29a', fontStyle: 'italic', fontSize: '1.02rem' }}>
            “PICTURE ABHI BAAKI HAI.”
          </p>

          <div className="mr-filmstrip-row">
            {[
              { day: 'DAY 1', theme: MISSING_REELS_THEMES.day1.title, char: d1Char, done: unlocked.day1 },
              { day: 'DAY 2', theme: MISSING_REELS_THEMES.day2.title, char: d2Char, done: unlocked.day2 },
              { day: 'DAY 3', theme: MISSING_REELS_THEMES.day3.title, char: d3Char, done: unlocked.day3 },
            ].map((item) => (
              <div key={item.day} className="mr-strip-frame">
                <div style={{ fontSize: '0.68rem', letterSpacing: '0.2em', color: '#f5c451' }}>
                  {item.day} {item.done ? '✓' : ''}
                </div>
                <strong style={{ display: 'block', fontSize: '0.84rem', margin: '4px 0', color: '#fff' }}>
                  {item.theme}
                </strong>
                <span style={{ fontSize: '0.76rem', color: '#d6c9bc' }}>{item.char}</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 999, border: '1px solid #f5c451', background: 'rgba(245,196,81,0.14)', color: '#ffe29a', fontSize: '0.8rem', fontWeight: 700, marginBottom: 14 }}>
            <Ticket size={15} />
            GOLDEN TICKET: {Object.values(unlocked).filter(Boolean).length}/3 PIECES
          </div>

          <canvas ref={canvasRef} width={600} height={790} className="mr-poster-canvas" />

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
            <button type="button" className="mr-cta" onClick={handleDownload}>
              <Download size={16} /> Download Poster
            </button>
            <button type="button" className="mr-cta mr-cta-ghost" onClick={handleWhatsApp}>
              <Share2 size={16} /> WhatsApp
            </button>
            <button type="button" className="mr-cta mr-cta-ghost" onClick={handleInstagram}>
              <Sparkles size={16} /> Instagram
            </button>
            <button type="button" className="mr-pill-btn" onClick={onReplayAll}>
              <RotateCcw size={14} /> Replay From Opening
            </button>
          </div>
          {shareNote && (
            <p style={{ marginTop: 12, fontSize: '0.82rem', color: '#86efac' }}>{shareNote}</p>
          )}
        </div>
      )}
    </div>
  );
}
