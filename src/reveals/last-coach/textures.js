import * as THREE from 'three';

/**
 * Rich procedural PBR CanvasTextures for a bright, colourful Indian railway station
 * and semi-realistic painted fabric/face details for Meher.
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

  // 1) Natural bright grey concrete platform flooring + yellow tactile paving + subtle red edge band
  const platCanvas = document.createElement('canvas');
  platCanvas.width = 512;
  platCanvas.height = 512;
  const pCtx = platCanvas.getContext('2d');
  pCtx.fillStyle = '#bcbec4';
  pCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    for (let x = 0; x < 512; x += 64) {
      const n = (((x * 19 + y * 11) % 18) - 9);
      pCtx.fillStyle = `rgb(${188 + n}, ${189 + n}, ${194 + n})`;
      pCtx.fillRect(x + 2, y + 2, 60, 60);
      // subtle aggregate speckle
      pCtx.fillStyle = 'rgba(90,94,104,0.08)';
      pCtx.fillRect(x + 12, y + 18, 6, 4);
      pCtx.fillRect(x + 38, y + 40, 8, 5);
    }
  }
  // Crisp white/red platform safety coping on track edge (left side)
  pCtx.fillStyle = '#f5f5f5';
  pCtx.fillRect(0, 0, 18, 512);
  pCtx.fillStyle = '#b42334';
  pCtx.fillRect(18, 0, 10, 512);
  // Iconic bright yellow tactile strip
  pCtx.fillStyle = '#ffd12b';
  pCtx.fillRect(28, 0, 38, 512);
  pCtx.fillStyle = '#d49d00';
  for (let y = 6; y < 512; y += 18) {
    pCtx.fillRect(34, y, 26, 6);
    pCtx.beginPath();
    pCtx.arc(47, y + 12, 3, 0, Math.PI * 2);
    pCtx.fill();
  }
  // Gentle reflective damp sheen patches
  for (let i = 0; i < 4; i += 1) {
    const gx = 160 + (i * 89) % 280;
    const gy = 80 + (i * 127) % 360;
    const g = pCtx.createRadialGradient(gx, gy, 8, gx, gy, 72);
    g.addColorStop(0, 'rgba(255,255,255,0.28)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    pCtx.fillStyle = g;
    pCtx.fillRect(0, 0, 512, 512);
  }
  const platformMap = reg(platCanvas, 1, 18);

  // 2) Painted blue Indian Railways ICF passenger coach livery
  const coachCanvas = document.createElement('canvas');
  coachCanvas.width = 512;
  coachCanvas.height = 256;
  const cCtx = coachCanvas.getContext('2d');
  cCtx.fillStyle = '#144d96';
  cCtx.fillRect(0, 0, 512, 256);
  cCtx.fillStyle = '#2d8be0';
  cCtx.fillRect(0, 62, 512, 102);
  // Crisp off-white bands
  cCtx.fillStyle = '#faf5e8';
  cCtx.fillRect(0, 52, 512, 10);
  cCtx.fillRect(0, 164, 512, 11);
  // Windows with cool sky reflection + warm interior curtains
  for (let i = 0; i < 6; i += 1) {
    const wx = 30 + i * 78;
    cCtx.fillStyle = '#0d223b';
    cCtx.fillRect(wx - 4, 78, 58, 66);
    const wg = cCtx.createLinearGradient(wx, 82, wx + 50, 140);
    wg.addColorStop(0, '#ffe8a8');
    wg.addColorStop(0.55, '#d5ecff');
    wg.addColorStop(1, '#6899c8');
    cCtx.fillStyle = wg;
    cCtx.fillRect(wx, 82, 50, 58);
    // Horizontal safety bars
    cCtx.fillStyle = '#183f78';
    cCtx.fillRect(wx, 99, 50, 4);
    cCtx.fillRect(wx, 118, 50, 4);
  }
  // Coach number & crisp Indian Railways yellow crest
  cCtx.fillStyle = '#ffd54a';
  cCtx.font = 'bold 21px sans-serif';
  cCtx.fillText('GANDHAAR EXP · S-7', 148, 206);
  cCtx.fillStyle = '#d9323f';
  cCtx.fillRect(28, 190, 88, 20);
  cCtx.fillStyle = '#fff';
  cCtx.font = 'bold 12px sans-serif';
  cCtx.fillText('RESERVED', 38, 204);
  const coachMap = reg(coachCanvas);

  // 3) Warm cream & deep maroon station building wall with arched windows
  const wallCanvas = document.createElement('canvas');
  wallCanvas.width = 512;
  wallCanvas.height = 512;
  const wCtx = wallCanvas.getContext('2d');
  wCtx.fillStyle = '#f5ead6';
  wCtx.fillRect(0, 0, 512, 512);
  // Deep maroon lower dado band
  wCtx.fillStyle = '#7e1d2e';
  wCtx.fillRect(0, 340, 512, 172);
  wCtx.fillStyle = '#f4b930';
  wCtx.fillRect(0, 330, 512, 12);
  // Painted arch windows with teal shutters
  for (let i = 0; i < 2; i += 1) {
    const ax = 82 + i * 240;
    wCtx.fillStyle = '#1f6f6d';
    wCtx.beginPath();
    wCtx.arc(ax + 54, 155, 54, Math.PI, 0);
    wCtx.lineTo(ax + 108, 290);
    wCtx.lineTo(ax, 290);
    wCtx.closePath();
    wCtx.fill();
    wCtx.fillStyle = '#89c4e1';
    wCtx.beginPath();
    wCtx.arc(ax + 54, 160, 42, Math.PI, 0);
    wCtx.lineTo(ax + 96, 280);
    wCtx.lineTo(ax + 12, 280);
    wCtx.closePath();
    wCtx.fill();
    // Wooden mullions
    wCtx.fillStyle = '#5c2c24';
    wCtx.fillRect(ax + 51, 118, 6, 162);
    wCtx.fillRect(ax + 12, 210, 84, 6);
  }
  const wallMap = reg(wallCanvas, 8, 1);

  // 4) Vintage railway clock face
  const clockCanvas = document.createElement('canvas');
  clockCanvas.width = 256;
  clockCanvas.height = 256;
  const kCtx = clockCanvas.getContext('2d');
  kCtx.fillStyle = '#fff9ec';
  kCtx.beginPath();
  kCtx.arc(128, 128, 120, 0, Math.PI * 2);
  kCtx.fill();
  kCtx.strokeStyle = '#6d1b29';
  kCtx.lineWidth = 12;
  kCtx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    kCtx.save();
    kCtx.translate(128, 128);
    kCtx.rotate(a);
    kCtx.fillStyle = '#1f181c';
    kCtx.fillRect(-4, -104, 8, i % 3 === 0 ? 22 : 12);
    kCtx.restore();
  }
  kCtx.strokeStyle = '#1f181c';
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
  kCtx.fillStyle = '#1f181c';
  kCtx.beginPath();
  kCtx.arc(128, 128, 9, 0, Math.PI * 2);
  kCtx.fill();
  const clockMap = reg(clockCanvas);

  // 5) Iconic yellow & black/maroon Platform 3 railway sign
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 128;
  const sCtx = signCanvas.getContext('2d');
  sCtx.fillStyle = '#ffcb2e';
  sCtx.fillRect(0, 0, 512, 128);
  sCtx.strokeStyle = '#7e1726';
  sCtx.lineWidth = 12;
  sCtx.strokeRect(6, 6, 500, 116);
  sCtx.fillStyle = '#1b1416';
  sCtx.font = 'bold 48px sans-serif';
  sCtx.textAlign = 'center';
  sCtx.fillText('PLATFORM 3 · गंधार', 256, 80);
  const signMap = reg(signCanvas);

  // 6) Colourful Chai Stall signage
  const chaiCanvas = document.createElement('canvas');
  chaiCanvas.width = 256;
  chaiCanvas.height = 96;
  const tCtx = chaiCanvas.getContext('2d');
  tCtx.fillStyle = '#158f7a';
  tCtx.fillRect(0, 0, 256, 96);
  tCtx.strokeStyle = '#ffd84a';
  tCtx.lineWidth = 6;
  tCtx.strokeRect(4, 4, 248, 88);
  tCtx.fillStyle = '#fff8df';
  tCtx.font = 'bold 30px sans-serif';
  tCtx.textAlign = 'center';
  tCtx.fillText('GARAM CHAI ☕', 128, 58);
  const chaiSignMap = reg(chaiCanvas);

  // 7) Embroidered Zari brocade lehenga fabric PBR texture (crimson-magenta + gold motifs!)
  const lehCanvas = document.createElement('canvas');
  lehCanvas.width = 512;
  lehCanvas.height = 512;
  const lCtx = lehCanvas.getContext('2d');
  const lGrad = lCtx.createLinearGradient(0, 0, 0, 512);
  lGrad.addColorStop(0, '#c8184d');
  lGrad.addColorStop(0.55, '#a80f3c');
  lGrad.addColorStop(1, '#7c0a2c');
  lCtx.fillStyle = lGrad;
  lCtx.fillRect(0, 0, 512, 512);
  // Subtle vertical pleated shading
  for (let x = 0; x < 512; x += 32) {
    lCtx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    lCtx.fillRect(x, 0, 12, 512);
    lCtx.fillStyle = 'rgba(30, 0, 12, 0.14)';
    lCtx.fillRect(x + 16, 0, 14, 512);
  }
  // Golden zari diamond motifs
  lCtx.fillStyle = '#f6c84e';
  for (let y = 76; y < 380; y += 92) {
    for (let x = 32; x < 512; x += 64) {
      lCtx.beginPath();
      lCtx.moveTo(x, y - 10);
      lCtx.lineTo(x + 8, y);
      lCtx.lineTo(x, y + 10);
      lCtx.lineTo(x - 8, y);
      lCtx.closePath();
      lCtx.fill();
    }
  }
  // Rich golden embroidered border band along the bottom hem!
  lCtx.fillStyle = '#e8b32a';
  lCtx.fillRect(0, 416, 512, 74);
  lCtx.fillStyle = '#7e0f2e';
  lCtx.fillRect(0, 430, 512, 12);
  lCtx.fillRect(0, 468, 512, 8);
  lCtx.fillStyle = '#ffe582';
  for (let x = 16; x < 512; x += 32) {
    lCtx.beginPath();
    lCtx.arc(x, 454, 7, 0, Math.PI * 2);
    lCtx.fill();
  }
  const lehengaMap = reg(lehCanvas);

  // 8) Shimmering teal & gold dupatta fabric texture
  const dupCanvas = document.createElement('canvas');
  dupCanvas.width = 256;
  dupCanvas.height = 512;
  const dCtx = dupCanvas.getContext('2d');
  dCtx.fillStyle = '#0ea5a1';
  dCtx.fillRect(0, 0, 256, 512);
  dCtx.strokeStyle = '#ffd65c';
  dCtx.lineWidth = 14;
  dCtx.strokeRect(10, 10, 236, 492);
  dCtx.fillStyle = '#ffe794';
  for (let y = 50; y < 480; y += 64) {
    for (let x = 52; x < 220; x += 76) {
      dCtx.beginPath();
      dCtx.arc(x, y, 5, 0, Math.PI * 2);
      dCtx.fill();
    }
  }
  const dupattaMap = reg(dupCanvas);

  // 9) Semi-realistic painted face texture for Meher (eyes, lashes, iris, bindi, brows, nose shadow, lips!)
  const faceCanvas = document.createElement('canvas');
  faceCanvas.width = 512;
  faceCanvas.height = 256;
  const fCtx = faceCanvas.getContext('2d');
  // Base warm South Asian skin tone
  fCtx.fillStyle = '#d39268';
  fCtx.fillRect(0, 0, 512, 256);
  // Subtle facial contour around cheeks & nose bridge (centered at u = 0.5 -> x = 256)
  const blushL = fCtx.createRadialGradient(212, 146, 4, 212, 146, 28);
  blushL.addColorStop(0, 'rgba(225, 92, 114, 0.42)');
  blushL.addColorStop(1, 'rgba(225, 92, 114, 0)');
  fCtx.fillStyle = blushL;
  fCtx.fillRect(178, 114, 68, 64);
  const blushR = fCtx.createRadialGradient(300, 146, 4, 300, 146, 28);
  blushR.addColorStop(0, 'rgba(225, 92, 114, 0.42)');
  blushR.addColorStop(1, 'rgba(225, 92, 114, 0)');
  fCtx.fillStyle = blushR;
  fCtx.fillRect(266, 114, 68, 64);
  // Expressive dark eyebrows
  fCtx.strokeStyle = '#1e1014';
  fCtx.lineWidth = 4.5;
  fCtx.lineCap = 'round';
  fCtx.beginPath();
  fCtx.moveTo(212, 102);
  fCtx.quadraticCurveTo(228, 92, 244, 100);
  fCtx.moveTo(268, 100);
  fCtx.quadraticCurveTo(284, 92, 300, 102);
  fCtx.stroke();
  // Almond expressive eyes with eyeliner, iris & glossy specular dots
  const drawEye = (ex) => {
    fCtx.fillStyle = '#fff9f2';
    fCtx.beginPath();
    fCtx.ellipse(ex, 124, 15, 9.5, 0, 0, Math.PI * 2);
    fCtx.fill();
    fCtx.fillStyle = '#3b1f16';
    fCtx.beginPath();
    fCtx.arc(ex, 124, 8, 0, Math.PI * 2);
    fCtx.fill();
    fCtx.fillStyle = '#12080a';
    fCtx.beginPath();
    fCtx.arc(ex, 124, 4, 0, Math.PI * 2);
    fCtx.fill();
    fCtx.fillStyle = '#fff';
    fCtx.beginPath();
    fCtx.arc(ex + 3, 120.5, 2.6, 0, Math.PI * 2);
    fCtx.fill();
    // Winged kajal/eyeliner
    fCtx.strokeStyle = '#140b0e';
    fCtx.lineWidth = 3.2;
    fCtx.beginPath();
    fCtx.arc(ex, 125, 15.5, Math.PI + 0.15, -0.15);
    fCtx.stroke();
  };
  drawEye(228);
  drawEye(284);
  // Cute tiny red bindi
  fCtx.fillStyle = '#cf1b42';
  fCtx.beginPath();
  fCtx.arc(256, 101, 4.2, 0, Math.PI * 2);
  fCtx.fill();
  // Soft nose highlight & tip shadow
  fCtx.fillStyle = 'rgba(130, 68, 42, 0.35)';
  fCtx.beginPath();
  fCtx.ellipse(256, 150, 7, 4, 0, 0, Math.PI * 2);
  fCtx.fill();
  // Warm rosy smile lips
  fCtx.fillStyle = '#b94456';
  fCtx.beginPath();
  fCtx.moveTo(238, 174);
  fCtx.quadraticCurveTo(256, 187, 274, 174);
  fCtx.quadraticCurveTo(256, 179, 238, 174);
  fCtx.closePath();
  fCtx.fill();
  const faceMap = reg(faceCanvas);

  // 10) Bright sunny sky dome gradient (blue zenith -> soft warm golden horizon!)
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 64;
  skyCanvas.height = 512;
  const skCtx = skyCanvas.getContext('2d');
  const sg = skCtx.createLinearGradient(0, 0, 0, 512);
  sg.addColorStop(0.0, '#4c99d4');
  sg.addColorStop(0.45, '#8ec8eb');
  sg.addColorStop(0.76, '#ffe0b3');
  sg.addColorStop(1.0, '#f4b375');
  skCtx.fillStyle = sg;
  skCtx.fillRect(0, 0, 64, 512);
  const skyMap = reg(skyCanvas);

  // 11) Soft steam / dust puff sprite
  const puffCanvas = document.createElement('canvas');
  puffCanvas.width = 128;
  puffCanvas.height = 128;
  const sfCtx = puffCanvas.getContext('2d');
  const pg = sfCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  pg.addColorStop(0, 'rgba(255, 250, 240, 0.72)');
  pg.addColorStop(0.55, 'rgba(255, 242, 224, 0.25)');
  pg.addColorStop(1, 'rgba(255, 242, 224, 0)');
  sfCtx.fillStyle = pg;
  sfCtx.fillRect(0, 0, 128, 128);
  const steamMap = reg(puffCanvas);

  return {
    platformMap,
    coachMap,
    wallMap,
    clockMap,
    signMap,
    chaiSignMap,
    lehengaMap,
    dupattaMap,
    faceMap,
    skyMap,
    steamMap,
    dispose() {
      created.forEach((t) => t.dispose());
    },
  };
}
