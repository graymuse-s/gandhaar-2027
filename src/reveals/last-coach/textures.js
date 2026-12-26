import * as THREE from 'three';

/**
 * Lightweight procedural CanvasTextures for the golden-hour Indian railway station.
 * Zero external image dependencies; clean dispose() helper supported.
 */
export function createStationTextures() {
  const created = [];
  const reg = (canvas, repeatX = 1, repeatY = 1) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    if (repeatX !== 1 || repeatY !== 1) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
    }
    created.push(tex);
    return tex;
  };

  // 1) Wet-shine concrete platform tiles with iconic yellow safety tactile strip on track edge
  const platCanvas = document.createElement('canvas');
  platCanvas.width = 512;
  platCanvas.height = 512;
  const pCtx = platCanvas.getContext('2d');
  pCtx.fillStyle = '#5a5054';
  pCtx.fillRect(0, 0, 512, 512);
  // Subtle paving slabs
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; x += 64) {
      const shade = 78 + (((x * 13 + y * 7) % 24) - 12);
      pCtx.fillStyle = `rgb(${shade + 12}, ${shade + 4}, ${shade + 6})`;
      pCtx.fillRect(x + 2, y + 2, 60, 60);
    }
  }
  // Golden-hour warm wet sheen patches
  for (let i = 0; i < 6; i += 1) {
    const gx = 90 + (i * 77) % 360;
    const gy = 60 + (i * 119) % 400;
    const grad = pCtx.createRadialGradient(gx, gy, 4, gx, gy, 88);
    grad.addColorStop(0, 'rgba(255, 212, 146, 0.22)');
    grad.addColorStop(1, 'rgba(255, 212, 146, 0)');
    pCtx.fillStyle = grad;
    pCtx.fillRect(0, 0, 512, 512);
  }
  // Yellow tactile edge along left (track side)
  pCtx.fillStyle = '#f2b724';
  pCtx.fillRect(24, 0, 32, 512);
  pCtx.fillStyle = '#c4890b';
  for (let y = 8; y < 512; y += 20) {
    pCtx.fillRect(30, y, 20, 6);
  }
  const platformMap = reg(platCanvas, 1, 16);

  // 2) Iconic Indian Railways blue passenger coach livery
  const coachCanvas = document.createElement('canvas');
  coachCanvas.width = 512;
  coachCanvas.height = 256;
  const cCtx = coachCanvas.getContext('2d');
  cCtx.fillStyle = '#183f78';
  cCtx.fillRect(0, 0, 512, 256);
  cCtx.fillStyle = '#2972b6';
  cCtx.fillRect(0, 68, 512, 92);
  // Warm cream stripes
  cCtx.fillStyle = '#f6ecd2';
  cCtx.fillRect(0, 60, 512, 8);
  cCtx.fillRect(0, 160, 512, 10);
  // Windows with warm interior glow
  for (let i = 0; i < 6; i += 1) {
    const wx = 34 + i * 76;
    cCtx.fillStyle = '#101826';
    cCtx.fillRect(wx - 4, 82, 56, 62);
    cCtx.fillStyle = i % 2 === 0 ? '#ffd88a' : '#ffbf64';
    cCtx.fillRect(wx, 86, 48, 54);
    // Horizontal window grille bars
    cCtx.fillStyle = '#183f78';
    cCtx.fillRect(wx, 104, 48, 4);
    cCtx.fillRect(wx, 122, 48, 4);
  }
  // Coach number badge
  cCtx.fillStyle = '#ffd559';
  cCtx.font = 'bold 20px sans-serif';
  cCtx.fillText('GANDHAAR EXP · S-7', 160, 204);
  const coachMap = reg(coachCanvas);

  // 3) Vintage railway clock face
  const clockCanvas = document.createElement('canvas');
  clockCanvas.width = 256;
  clockCanvas.height = 256;
  const kCtx = clockCanvas.getContext('2d');
  kCtx.fillStyle = '#fff5df';
  kCtx.beginPath();
  kCtx.arc(128, 128, 120, 0, Math.PI * 2);
  kCtx.fill();
  kCtx.strokeStyle = '#2a1610';
  kCtx.lineWidth = 10;
  kCtx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    kCtx.save();
    kCtx.translate(128, 128);
    kCtx.rotate(a);
    kCtx.fillStyle = '#2a1610';
    kCtx.fillRect(-4, -104, 8, i % 3 === 0 ? 22 : 13);
    kCtx.restore();
  }
  // Hands pointing dramatically to ~5:55!
  kCtx.strokeStyle = '#2a1610';
  kCtx.lineWidth = 8;
  kCtx.beginPath();
  kCtx.moveTo(128, 128);
  kCtx.lineTo(132, 74);
  kCtx.stroke();
  kCtx.strokeStyle = '#c81f3a';
  kCtx.lineWidth = 6;
  kCtx.beginPath();
  kCtx.moveTo(128, 128);
  kCtx.lineTo(84, 52);
  kCtx.stroke();
  kCtx.fillStyle = '#2a1610';
  kCtx.beginPath();
  kCtx.arc(128, 128, 9, 0, Math.PI * 2);
  kCtx.fill();
  const clockMap = reg(clockCanvas);

  // 4) Iconic yellow & black Indian railway station board
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 128;
  const sCtx = signCanvas.getContext('2d');
  sCtx.fillStyle = '#f6bd28';
  sCtx.fillRect(0, 0, 512, 128);
  sCtx.strokeStyle = '#181414';
  sCtx.lineWidth = 10;
  sCtx.strokeRect(8, 8, 496, 112);
  sCtx.fillStyle = '#181414';
  sCtx.font = 'bold 46px sans-serif';
  sCtx.textAlign = 'center';
  sCtx.fillText('PLATFORM 3 · गंधार', 256, 78);
  const signMap = reg(signCanvas);

  // 5) Soft steam / dust puff sprite
  const puffCanvas = document.createElement('canvas');
  puffCanvas.width = 128;
  puffCanvas.height = 128;
  const fCtx = puffCanvas.getContext('2d');
  const pg = fCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  pg.addColorStop(0, 'rgba(255, 240, 212, 0.72)');
  pg.addColorStop(0.55, 'rgba(255, 226, 184, 0.25)');
  pg.addColorStop(1, 'rgba(255, 226, 184, 0)');
  fCtx.fillStyle = pg;
  fCtx.fillRect(0, 0, 128, 128);
  const steamMap = reg(puffCanvas);

  return {
    platformMap,
    coachMap,
    clockMap,
    signMap,
    steamMap,
    dispose() {
      created.forEach((t) => t.dispose());
    },
  };
}
