import * as THREE from 'three';

/**
 * Shared procedural PBR painted face generator so EVERY human figure
 * (Simran, Superstar, Aunties, Porters, Vendors, Passengers) has natural,
 * recognisable facial anatomy and expressive features.
 */
const faceCache = new Map();

export function getPaintedFaceTexture({
  skin = '#c98a63',
  lip = '#a84752',
  bindi = false,
  beard = false,
  expression = 'neutral', // neutral | smile | shock | stern
} = {}) {
  const key = `${skin}|${lip}|${bindi}|${beard}|${expression}`;
  if (faceCache.has(key)) return faceCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Skin base
  ctx.fillStyle = skin;
  ctx.fillRect(0, 0, 512, 256);

  // Subtle forehead/cheek warmth
  const warm = (x, y, r, color) => {
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  warm(210, 146, 28, 'rgba(220, 88, 108, 0.3)');
  warm(302, 146, 28, 'rgba(220, 88, 108, 0.3)');
  warm(256, 86, 36, 'rgba(255, 232, 204, 0.14)');

  // Optional stubble/beard for Superstar or male passengers/porters
  if (beard) {
    ctx.fillStyle = 'rgba(24, 16, 18, 0.36)';
    ctx.beginPath();
    ctx.ellipse(256, 188, 48, 36, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyebrows
  ctx.strokeStyle = '#1d1215';
  ctx.lineWidth = 4.6;
  ctx.lineCap = 'round';
  const browLift = expression === 'shock' ? -10 : expression === 'stern' ? 4 : 0;
  ctx.beginPath();
  ctx.moveTo(212, 102 + browLift);
  ctx.quadraticCurveTo(228, 92 + browLift, 244, 101 + browLift);
  ctx.moveTo(268, 101 + browLift);
  ctx.quadraticCurveTo(284, 92 + browLift, 300, 102 + browLift);
  ctx.stroke();

  // Almond eyes + iris + catchlight + kajal lash line
  const eyeOpen = expression === 'shock' ? 12.5 : 9.2;
  const drawEye = (ex) => {
    ctx.fillStyle = '#fffaf2';
    ctx.beginPath();
    ctx.ellipse(ex, 125, 15, eyeOpen, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#361c14';
    ctx.beginPath();
    ctx.arc(ex, 125, 7.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#11080a';
    ctx.beginPath();
    ctx.arc(ex, 125, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + 2.8, 121.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#150c0f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ex, 126, 15.2, Math.PI + 0.14, -0.14);
    ctx.stroke();
  };
  drawEye(228);
  drawEye(284);

  if (bindi) {
    ctx.fillStyle = '#cf1b42';
    ctx.beginPath();
    ctx.arc(256, 101, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Nose bridge highlight & subtle nostril shadow
  ctx.fillStyle = 'rgba(255, 232, 206, 0.25)';
  ctx.fillRect(253, 120, 6, 26);
  ctx.fillStyle = 'rgba(110, 56, 34, 0.34)';
  ctx.beginPath();
  ctx.ellipse(256, 150, 8, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mouth expression
  if (expression === 'shock') {
    ctx.fillStyle = '#7e1d2e';
    ctx.beginPath();
    ctx.ellipse(256, 178, 11, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(248, 169, 16, 4);
  } else if (expression === 'smile') {
    ctx.fillStyle = lip;
    ctx.beginPath();
    ctx.moveTo(234, 172);
    ctx.quadraticCurveTo(256, 194, 278, 172);
    ctx.quadraticCurveTo(256, 180, 234, 172);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff9f0';
    ctx.beginPath();
    ctx.moveTo(241, 175);
    ctx.quadraticCurveTo(256, 184, 271, 175);
    ctx.quadraticCurveTo(256, 179, 241, 175);
    ctx.fill();
  } else {
    ctx.fillStyle = lip;
    ctx.beginPath();
    ctx.moveTo(239, 175);
    ctx.quadraticCurveTo(256, 184, 273, 175);
    ctx.quadraticCurveTo(256, 179, 239, 175);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  faceCache.set(key, tex);
  return tex;
}

export function disposeFaceTextureCache() {
  faceCache.forEach((t) => t.dispose());
  faceCache.clear();
}

/**
 * Articulated 5-finger human hand (palm + thumb + 4 individually rotatable fingers!)
 * Used on Simran & the Superstar so the hand-grab close-up looks truly human.
 */
export function createDetailedHand(skinMat, scale = 1) {
  const hand = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.082, 0.072), skinMat);
  palm.position.y = -0.04;
  hand.add(palm);

  // Thumb
  const thumb = new THREE.Group();
  thumb.position.set(0, -0.025, -0.04);
  const tMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.042, 4, 6), skinMat);
  tMesh.position.y = -0.025;
  tMesh.rotation.x = -0.55;
  thumb.add(tMesh);
  hand.add(thumb);

  // 4 distinct articulated fingers
  const fingers = [];
  const fLengths = [0.056, 0.068, 0.062, 0.048];
  const fOffsets = [-0.027, -0.009, 0.009, 0.027];
  for (let i = 0; i < 4; i += 1) {
    const fPivot = new THREE.Group();
    fPivot.position.set(0, -0.082, fOffsets[i]);
    const fMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, fLengths[i], 4, 6), skinMat);
    fMesh.position.y = -fLengths[i] * 0.55;
    fPivot.add(fMesh);
    hand.add(fPivot);
    fingers.push(fPivot);
  }

  hand.scale.setScalar(scale);
  hand.userData = { thumb, fingers };

  const setCurl = (curl = 0) => {
    const c = Math.max(0, Math.min(1, curl));
    thumb.rotation.z = c * 0.85;
    fingers.forEach((f, idx) => {
      f.rotation.z = c * (1.1 + idx * 0.08);
    });
  };
  return { hand, setCurl };
}

/**
 * Shared stylized-realistic human builder for background passengers, aunties,
 * porters, chai vendors & friends — NO cone/cylinder peg figures anywhere!
 */
export function createHumanNPC({
  skin = '#c5865f',
  hairColor = 0x1b1215,
  topColor = 0x1c7ed6,
  bottomColor = 0x263244,
  shoeColor = 0x221d20,
  sari = false,
  bun = false,
  turban = false,
  dupattaColor = null,
  heightScale = 1,
} = {}) {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(skin), roughness: 0.56 });
  const faceMat = new THREE.MeshStandardMaterial({
    map: getPaintedFaceTexture({ skin, bindi: sari, beard: !sari && !bun && Math.random() < 0.35 }),
    roughness: 0.52,
  });
  const topMat = new THREE.MeshStandardMaterial({ color: topColor, roughness: 0.62 });
  const bottomMat = new THREE.MeshStandardMaterial({ color: bottomColor, roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.48 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: shoeColor, roughness: 0.55 });

  // Sculpted legs & shoes (or draped sari lower skirt with peeking feet)
  if (sari) {
    const skirtProfile = [
      new THREE.Vector2(0.32, 0.06),
      new THREE.Vector2(0.28, 0.46),
      new THREE.Vector2(0.22, 0.88),
    ];
    const skirt = new THREE.Mesh(new THREE.LatheGeometry(skirtProfile, 16), topMat);
    skirt.castShadow = true;
    g.add(skirt);
    [-0.1, 0.1].forEach((fx) => {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.22), shoeMat);
      foot.position.set(fx, 0.03, -0.04);
      g.add(foot);
    });
  } else {
    [-0.11, 0.11].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.68, 6, 10), bottomMat);
      leg.position.set(lx, 0.46, 0);
      leg.castShadow = true;
      g.add(leg);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.26), shoeMat);
      shoe.position.set(lx, 0.04, -0.04);
      g.add(shoe);
    });
  }

  // Sculpted torso + shoulders + neck
  const torsoProfile = [
    new THREE.Vector2(0.17, 0.84),
    new THREE.Vector2(0.155, 1.06),
    new THREE.Vector2(0.205, 1.38),
    new THREE.Vector2(0.075, 1.52),
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoProfile, 14), topMat);
  torso.scale.set(1.12, 1, 0.72);
  torso.castShadow = true;
  g.add(torso);

  if (dupattaColor || sari) {
    const pallu = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.66, 0.34),
      new THREE.MeshStandardMaterial({ color: dupattaColor || 0xf6c945, roughness: 0.58 })
    );
    pallu.position.set(-0.14, 1.24, 0.02);
    pallu.rotation.z = 0.28;
    g.add(pallu);
  }

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.068, 0.14, 10), skinMat);
  neck.position.y = 1.54;
  g.add(neck);

  // Articulated arms with hands
  const arms = [];
  [-1, 1].forEach((side) => {
    const sh = new THREE.Group();
    sh.position.set(side * 0.24, 1.38, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.22, 5, 8), topMat);
    sleeve.position.y = -0.14;
    sh.add(sleeve);
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.22, 5, 8), skinMat);
    forearm.position.y = -0.38;
    sh.add(forearm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), skinMat);
    hand.position.y = -0.53;
    sh.add(hand);
    g.add(sh);
    arms.push(sh);
  });

  // Natural head + sculpted nose + hair / bun / turban
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 14), faceMat);
  head.position.y = 1.72;
  head.scale.set(0.88, 1.06, 0.94);
  head.rotation.y = Math.PI / 2;
  head.castShadow = true;
  g.add(head);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.04, 6), skinMat);
  nose.rotation.x = -Math.PI / 2;
  nose.position.set(0, 1.71, -0.165);
  g.add(nose);

  if (turban) {
    const pagdi = new THREE.Mesh(
      new THREE.TorusGeometry(0.145, 0.075, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xf4c443, roughness: 0.72 })
    );
    pagdi.rotation.x = Math.PI / 2 - 0.15;
    pagdi.position.set(0, 1.82, 0.01);
    g.add(pagdi);
  } else {
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.174, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    );
    cap.scale.set(0.9, 1.04, 0.96);
    cap.position.set(0, 1.745, 0.012);
    cap.rotation.x = 0.22;
    g.add(cap);
    if (bun) {
      const bunMesh = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), hairMat);
      bunMesh.position.set(0, 1.74, 0.18);
      g.add(bunMesh);
      const gajra = new THREE.Mesh(
        new THREE.TorusGeometry(0.085, 0.018, 6, 12),
        new THREE.MeshStandardMaterial({ color: 0xfff8e6, roughness: 0.8 })
      );
      gajra.position.set(0, 1.74, 0.17);
      g.add(gajra);
    }
  }

  g.scale.setScalar(heightScale);
  g.userData = { arms };
  return g;
}
