import { useEffect, useRef, useState } from 'react';
import { Clapperboard, Sparkles, Ticket } from 'lucide-react';
import { mrAudio } from './audio';

export default function OpeningSequence({ initialName = '', onComplete }) {
  const [step, setStep] = useState(0);
  // 0: static TV, 1: glitch message, 2: director silhouette, 3: dot collapse + beam, 4: golden ticket name, 5: welcome
  const [name, setName] = useState(initialName);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (step > 1) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId;
    const drawStatic = () => {
      const w = canvas.width;
      const h = canvas.height;
      const img = ctx.createImageData(w, h);
      const data = img.data;
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.random() * (step === 1 ? 235 : 155);
        data[i] = v;
        data[i + 1] = v * 0.96;
        data[i + 2] = v * 0.9;
        data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      rafId = window.requestAnimationFrame(drawStatic);
    };
    rafId = window.requestAnimationFrame(drawStatic);
    return () => window.cancelAnimationFrame(rafId);
  }, [step]);

  useEffect(() => {
    if (step === 0) {
      const t = window.setTimeout(() => setStep(1), 1600);
      return () => window.clearTimeout(t);
    }
    if (step === 1) {
      mrAudio.playGlitch();
      const t = window.setTimeout(() => setStep(2), 2100);
      return () => window.clearTimeout(t);
    }
    if (step === 3) {
      const t = window.setTimeout(() => {
        mrAudio.playTicketWhoosh();
        setStep(4);
      }, 1350);
      return () => window.clearTimeout(t);
    }
    if (step === 5) {
      const t = window.setTimeout(() => onComplete(name.trim() || 'SUPERSTAR'), 1550);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [step, name, onComplete]);

  const handleSubmit = (e) => {
    e.preventDefault();
    mrAudio.unlock();
    mrAudio.playTicketWhoosh();
    setStep(5);
  };

  const handleNext = () => {
    mrAudio.unlock();
    if (step < 2) {
      mrAudio.playGlitch();
      setStep(2);
    } else if (step === 2) {
      mrAudio.playGlitch();
      setStep(3);
    }
  };

  return (
    <div className="mr-opening mr-fade-in">
      {step >= 3 && <div className="mr-beam-cone" aria-hidden="true" />}

      {step <= 2 && (
        <>
          <div className={`mr-tv-shell ${step === 1 ? 'is-glitch' : ''}`}>
            <div className="mr-tv-antenna left" aria-hidden="true" />
            <div className="mr-tv-antenna right" aria-hidden="true" />
            <div className="mr-tv-screen">
              {step <= 1 && (
                <>
                  <canvas ref={canvasRef} width={160} height={100} className="mr-tv-canvas" />
                  <div className="mr-tv-scanlines" aria-hidden="true" />
                </>
              )}
              <div className="mr-tv-content">
                {step === 0 && (
                  <>
                    <Clapperboard size={34} color="#f5c451" />
                    <span style={{ letterSpacing: '0.26em', fontSize: '0.78rem', color: '#ffe29a' }}>
                      SIGNAL LOST · CHANNEL 2027
                    </span>
                  </>
                )}
                {step === 1 && (
                  <>
                    <span style={{ fontSize: '0.72rem', letterSpacing: '0.22em', color: '#ff6b6b', fontWeight: 700 }}>
                      EMERGENCY BROADCAST
                    </span>
                    <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.15rem, 2.8vw, 1.75rem)', color: '#fff', margin: 0, textShadow: '0 0 18px rgba(255,80,80,0.65)' }}>
                      THE FINAL REEL IS MISSING.
                    </h3>
                  </>
                )}
                {step === 2 && (
                  <div className="mr-director-box mr-fade-in">
                    <svg width="78" height="78" viewBox="0 0 80 80" aria-hidden="true">
                      <circle cx="40" cy="24" r="13" fill="#0d0b14" stroke="#f5c451" strokeWidth="1.5" />
                      <path d="M18 19 H62 L54 11 H26 Z" fill="#0d0b14" stroke="#f5c451" strokeWidth="1.3" />
                      <path d="M16 68 C16 48 26 42 40 42 C54 42 64 48 64 68 Z" fill="#0d0b14" stroke="#f5c451" strokeWidth="1.5" />
                      <path d="M52 44 L70 36 L68 52 Z" fill="#f5c451" opacity="0.82" />
                    </svg>
                    <p className="mr-director-quote">
                      “Three worlds. Three stories. One stolen reel. And <strong>YOU</strong> are going to bring it back.”
                    </p>
                  </div>
                )}
              </div>
            </div>
            <div className="mr-tv-dials" aria-hidden="true">
              <span className="mr-tv-dial" />
              <span className="mr-tv-dial" />
            </div>
          </div>

          <button type="button" className="mr-cta" onClick={handleNext}>
            <Sparkles size={16} />
            {step < 2 ? 'Tune Into Transmission' : 'Enter the Projector Beam'}
          </button>
        </>
      )}

      {step === 3 && (
        <div className="mr-crt-collapse" aria-label="Projector beam opening">
          <div className="mr-crt-dot" />
        </div>
      )}

      {step === 4 && (
        <form className="mr-golden-ticket mr-fade-in" onSubmit={handleSubmit}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
            <Ticket size={28} />
          </div>
          <div style={{ fontSize: '0.72rem', letterSpacing: '0.24em', fontWeight: 800, marginBottom: 6 }}>
            GANDHAAR 2027 · GOLDEN ADMIT ONE
          </div>
          <h3>WHAT SHOULD WE CALL OUR NEXT SUPERSTAR?</h3>
          <input
            type="text"
            className="mr-ticket-input"
            placeholder="ENTER YOUR NAME"
            maxLength={28}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            aria-label="Enter your name"
          />
          <button type="submit" className="mr-cta" style={{ background: '#1e1204', color: '#ffe394' }}>
            Print My Golden Ticket
          </button>
        </form>
      )}

      {step === 5 && (
        <div className="mr-fade-in" style={{ padding: '40px 16px' }}>
          <div style={{ fontSize: '0.78rem', letterSpacing: '0.26em', color: '#f5c451', marginBottom: 10 }}>
            CURTAINS RISING…
          </div>
          <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: 'clamp(1.6rem, 4vw, 2.8rem)', color: '#fff', textShadow: '0 0 28px rgba(245,196,81,0.55)', margin: 0 }}>
            WELCOME TO THE MOVIE. {(name.trim() || 'SUPERSTAR').toUpperCase()}.
          </h2>
        </div>
      )}
    </div>
  );
}
