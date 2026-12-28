import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const PHONE = '(max-width: 700px) and (orientation: portrait)';

const styles = `
.gi-loop{display:block;width:100%;max-height:70vh;object-fit:contain;
  -webkit-mask-image:radial-gradient(ellipse closest-side,#000 75%,transparent 100%);
  mask-image:radial-gradient(ellipse closest-side,#000 75%,transparent 100%)}
.gi-overlay{position:fixed;inset:0;z-index:1000;background:#000;
  transition:left 1.2s ease-in-out,opacity 1.2s ease-in}
.gi-overlay video{width:100%;height:100%;object-fit:contain}
.gi-overlay.gi-leaving{left:var(--sidebar-width);opacity:0;pointer-events:none}
.gi-skip{position:absolute;right:18px;bottom:18px;padding:8px 18px;border-radius:999px;
  border:1px solid #f3d08a;background:#000a;color:#f3d08a;cursor:pointer}
@media(max-width:768px){.gi-overlay.gi-leaving{left:0}}
@media(max-width:700px) and (orientation:portrait){.gi-overlay video{object-fit:cover}}
`;

function shouldPlayIntro() {
  const reloaded = performance.getEntriesByType('navigation')[0]?.type === 'reload';
  return reloaded || !sessionStorage.getItem('introSeen');
}

// Uses the phone video on upright phones, and the normal one if it is missing
function Video({ name, ...props }) {
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(PHONE);
    const update = () => setPhone(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const mobile = phone && !missing && name !== 'loop'; // one loop for both
  const src = `/assets/videos/gandhaar_${name}${mobile ? '_mobile' : ''}.mp4`;

  return (
    <video
      {...props}
      key={src}
      src={src}
      autoPlay
      muted
      playsInline
      onError={() => (mobile ? setMissing(true) : props.onError?.())}
    />
  );
}

export default function IntroAnimation() {
  // 'animation' -> 'logo' -> 'leaving' -> 'done'
  const [stage, setStage] = useState(() => (shouldPlayIntro() ? 'animation' : 'done'));
  const showLogo = () => setStage('logo');

  const finish = () => {
    sessionStorage.setItem('introSeen', 'yes');
    setStage('leaving');
    setTimeout(() => setStage('done'), 1200);
  };

  return (
    <>
      <style>{styles}</style>
      <Video name="loop" className="gi-loop" loop aria-label="Gandhaar Studios" />
      {stage !== 'done' &&
        createPortal(
          <div className={stage === 'leaving' ? 'gi-overlay gi-leaving' : 'gi-overlay'}>
            {stage === 'animation' ? (
              <Video key="animation" name="animation" onEnded={showLogo} onError={showLogo} />
            ) : (
              <Video key="intro" name="intro" onEnded={finish} onError={finish} />
            )}
            <button type="button" className="gi-skip" onClick={finish}>Skip</button>
          </div>,
          document.body,
        )}
    </>
  );
}