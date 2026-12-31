import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const PHONE = '(max-width: 700px) and (orientation: portrait)';

const styles = `
.gi-stage{
  position:relative;
  width:100%;
  margin:0 auto;
  border-radius:16px;
  overflow:hidden;
  background:radial-gradient(ellipse 80% 70% at 50% 50%, rgba(16, 22, 30, 0.35) 0%, rgba(6, 8, 11, 0.96) 100%);
}
.gi-stage::after{
  content:"";
  position:absolute;
  inset:0;
  pointer-events:none;
  background:radial-gradient(ellipse 76% 72% at 50% 50%, transparent 48%, rgba(6, 8, 11, 0.72) 82%, #06080b 100%);
}
.gi-loop{
  display:block;
  width:min(100%,1360px);
  max-height:min(86svh,920px);
  margin:0 auto;
  object-fit:contain;
  -webkit-mask-image:radial-gradient(ellipse 92% 88% at 50% 50%,#000 58%,rgba(0,0,0,0.45) 82%,transparent 100%);
  mask-image:radial-gradient(ellipse 92% 88% at 50% 50%,#000 58%,rgba(0,0,0,0.45) 82%,transparent 100%);
}
.gi-overlay{position:fixed;inset:0;z-index:1000;background:#000;
  transition:left 1.2s ease-in-out,opacity 1.2s ease-in}
.gi-overlay video{width:100%;height:100%;object-fit:contain}
.gi-overlay.gi-leaving{left:var(--sidebar-width);opacity:0;pointer-events:none}
.gi-skip{position:absolute;right:18px;bottom:18px;padding:8px 18px;border-radius:999px;
  border:1px solid #f3d08a;background:#000a;color:#f3d08a;cursor:pointer}
@media(max-width:768px){
  .gi-stage{border-radius:12px}
  .gi-loop{
    width:100%;
    max-height:76svh;
    -webkit-mask-image:radial-gradient(ellipse 95% 90% at 50% 50%,#000 62%,rgba(0,0,0,0.5) 85%,transparent 100%);
    mask-image:radial-gradient(ellipse 95% 90% at 50% 50%,#000 62%,rgba(0,0,0,0.5) 85%,transparent 100%);
  }
  .gi-overlay.gi-leaving{left:0}
}
@media(max-width:700px) and (orientation:portrait){
  .gi-loop{max-height:80svh}
  .gi-overlay video{object-fit:cover}
}
`;

function shouldPlayIntro(isStandaloneRoute) {
  if (isStandaloneRoute) return false;
  try {
    const reloaded = performance.getEntriesByType('navigation')[0]?.type === 'reload';
    return reloaded || !sessionStorage.getItem('introSeen');
  } catch {
    return false;
  }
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

  const mobile = phone && !missing;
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

export default function IntroAnimation({ onComplete, isStandaloneRoute = false }) {
  // 'animation' -> 'logo' -> 'leaving' -> 'done'
  const [stage, setStage] = useState(() =>
    shouldPlayIntro(isStandaloneRoute) ? 'animation' : 'done'
  );
  const showLogo = () => setStage('logo');

  useEffect(() => {
    if (isStandaloneRoute) {
      if (stage !== 'done') setStage('done');
      window.__GANDHAAR_INTRO_ACTIVE__ = false;
      window.dispatchEvent(
        new CustomEvent('gandhaar:intro-state', { detail: { active: false } })
      );
      return;
    }

    const active = stage !== 'done';
    window.__GANDHAAR_INTRO_ACTIVE__ = active;
    window.dispatchEvent(
      new CustomEvent('gandhaar:intro-state', { detail: { active } })
    );
    return () => {
      window.__GANDHAAR_INTRO_ACTIVE__ = false;
    };
  }, [stage, isStandaloneRoute]);

  const finish = () => {
    sessionStorage.setItem('introSeen', 'yes');
    window.__GANDHAAR_INTRO_ACTIVE__ = false;
    window.dispatchEvent(
      new CustomEvent('gandhaar:intro-state', { detail: { active: false } })
    );
    setStage('leaving');
    setTimeout(() => {
      setStage('done');
      onComplete?.();
    }, 1200);
  };

  return (
    <>
      <style>{styles}</style>
      <div className="gi-stage">
        <Video name="loop" className="gi-loop" loop aria-label="Gandhaar Studios" />
      </div>
      {!isStandaloneRoute &&
        stage !== 'done' &&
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
