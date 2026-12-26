import * as THREE from 'three';
import { PLATFORM_WIDTH, TRACK_X } from './config';

/**
 * Bright, colourful, detailed Indian railway station!
 * Blue sky -> warm horizon, cream & maroon heritage wall with arched teal windows,
 * natural grey concrete platform + yellow tactile paving, painted metal blue train,
 * green potted plants, colourful dustbins, chai counters, background passengers,
 * marigold garlands, ceiling fans, winged pigeons, and soft natural shadows.
 */
export function createStationScene(textures, quality = 'high') {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8ec8eb);
  scene.fog = new THREE.FogExp2(0xd8e2ec, 0.0085);

  // Sky dome gradient (crisp blue sky blending into soft golden horizon!)
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(140, 20, 16),
    new THREE.MeshBasicMaterial({ map: textures.skyMap, side: THREE.BackSide, fog: false })
  );
  scene.add(skyDome);

  // Balanced daylight + cool sky hemisphere fill so shadows read soft & natural!
  const hemi = new THREE.HemisphereLight(0xdff2ff, 0x9c8276, 1.35);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff1cf, 2.05);
  sun.position.set(-16, 26, -10);
  if (quality === 'high') {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.bias = -0.0005;
    sun.shadow.camera.near = 4;
    sun.shadow.camera.far = 75;
    sun.shadow.camera.left = -16;
    sun.shadow.camera.right = 16;
    sun.shadow.camera.top = 18;
    sun.shadow.camera.bottom = -18;
  }
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xbbe0ff, 0.65);
  fill.position.set(14, 10, 12);
  scene.add(fill);

  // Subtle glowing afternoon sun high on the left horizon
  const sunDisc = new THREE.Mesh(
    new THREE.CircleGeometry(7.5, 24),
    new THREE.MeshBasicMaterial({ color: 0xfff5cb, fog: false })
  );
  sunDisc.position.set(-12, 16, -112);
  scene.add(sunDisc);

  // Natural grey concrete platform flooring + yellow tactile strip
  const platform = new THREE.Mesh(
    new THREE.BoxGeometry(PLATFORM_WIDTH, 1.2, 164),
    new THREE.MeshStandardMaterial({
      map: textures.platformMap,
      roughness: 0.48,
      metalness: 0.08,
    })
  );
  platform.position.set(0, -0.6, -55);
  platform.receiveShadow = true;
  scene.add(platform);

  // Track ballast bed & twin steel rails
  const ballast = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 180),
    new THREE.MeshStandardMaterial({ color: 0x5c5552, roughness: 0.96 })
  );
  ballast.rotation.x = -Math.PI / 2;
  ballast.position.set(TRACK_X - 1.5, -1.15, -55);
  scene.add(ballast);

  const railMat = new THREE.MeshStandardMaterial({ color: 0xb5bcc7, metalness: 0.85, roughness: 0.25 });
  [-1.05, 1.05].forEach((ox) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 180), railMat);
    rail.position.set(TRACK_X + ox, -1.04, -55);
    scene.add(rail);
  });

  // Heritage cream & deep maroon station building wall on the right
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 9.6, 170),
    new THREE.MeshStandardMaterial({ map: textures.wallMap, roughness: 0.82 })
  );
  wall.position.set(PLATFORM_WIDTH / 2 + 0.8, 4.1, -55);
  wall.receiveShadow = true;
  scene.add(wall);

  // Repeating colourful canopy bays, plants, dustbins, chai counters & background passengers!
  const loopProps = new THREE.Group();
  const fans = [];
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x7e1d2e, roughness: 0.46, metalness: 0.28 });
  const pillarBaseMat = new THREE.MeshStandardMaterial({ color: 0xf4ead4, roughness: 0.72 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x2d6678, roughness: 0.56, metalness: 0.22, side: THREE.DoubleSide });
  const marigold1 = new THREE.MeshStandardMaterial({ color: 0xff8c1a, roughness: 0.78 });
  const marigold2 = new THREE.MeshStandardMaterial({ color: 0xffcb2e, roughness: 0.78 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2d9c52, roughness: 0.75 });
  const potMat = new THREE.MeshStandardMaterial({ color: 0xc45e3b, roughness: 0.82 });
  const crowdColors = [0xff5fa2, 0x228be6, 0x12b886, 0xfab005, 0xae3ec9, 0xf76707];

  const baySpacing = 14;
  for (let i = 0; i < 8; i += 1) {
    const bay = new THREE.Group();
    bay.position.z = 8 - i * baySpacing;

    // Cream-and-maroon painted steel pillars
    [-3.75, 3.85].forEach((px) => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.3, 0.46), pillarBaseMat);
      base.position.set(px, 0.65, 0);
      base.castShadow = true;
      bay.add(base);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 5.1, 10), pillarMat);
      col.position.set(px, 3.75, 0);
      col.castShadow = true;
      bay.add(col);
    });

    // Overhead beam + slate-teal canopy roof leaving generous blue sky visible!
    const beam = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.24, 0.34), pillarMat);
    beam.position.set(0.05, 6.25, 0);
    bay.add(beam);

    const roof = new THREE.Mesh(new THREE.PlaneGeometry(5.2, baySpacing - 3.0), roofMat);
    roof.rotation.x = Math.PI / 2;
    roof.position.set(2.15, 6.4, 0);
    bay.add(roof);

    // Spinning ceiling fan
    const fanPivot = new THREE.Group();
    fanPivot.position.set(0.35, 5.52, -baySpacing * 0.5);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 6), pillarMat);
    stem.position.y = 0.36;
    fanPivot.add(stem);
    for (let b = 0; b < 3; b += 1) {
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(1.18, 0.03, 0.16),
        new THREE.MeshStandardMaterial({ color: 0xede6d6, metalness: 0.35 })
      );
      blade.rotation.y = (b / 3) * Math.PI * 2;
      blade.position.set(Math.cos((b / 3) * Math.PI * 2) * 0.55, 0, Math.sin((b / 3) * Math.PI * 2) * 0.55);
      fanPivot.add(blade);
    }
    bay.add(fanPivot);
    fans.push(fanPivot);

    // Festive marigold garland
    for (let m = 0; m < 11; m += 1) {
      const frac = m / 10;
      const mx = -3.4 + frac * 6.9;
      const my = 5.82 - Math.sin(frac * Math.PI) * 0.62;
      const flower = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 7, 6),
        m % 2 === 0 ? marigold1 : marigold2
      );
      flower.position.set(mx, my, 0.2);
      bay.add(flower);
    }

    // Lush green potted plant beside right pillar
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.19, 0.44, 10), potMat);
    pot.position.set(3.85, 0.22, -2.5);
    pot.castShadow = true;
    bay.add(pot);
    const bush1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), leafMat);
    bush1.position.set(3.85, 0.72, -2.5);
    bush1.castShadow = true;
    const bush2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), leafMat);
    bush2.position.set(3.98, 0.96, -2.35);
    bay.add(bush1, bush2);

    // Colourful railway dustbin or side chai stall kiosk along far right wall
    if (i % 2 === 0) {
      const bin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.19, 0.68, 10),
        new THREE.MeshStandardMaterial({ color: i % 4 === 0 ? 0x168a5c : 0x1971c2, roughness: 0.45 })
      );
      bin.position.set(3.85, 0.34, -5.2);
      bay.add(bin);
    } else {
      const kiosk = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 1.8, 2.2),
        new THREE.MeshStandardMaterial({ color: i % 3 === 0 ? 0x158f7a : 0xd6412b, roughness: 0.55 })
      );
      kiosk.position.set(4.1, 0.9, -6.5);
      bay.add(kiosk);
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.56, 2.0),
        new THREE.MeshBasicMaterial({ map: textures.chaiSignMap })
      );
      sign.position.set(3.58, 2.05, -6.5);
      bay.add(sign);
    }

    // Background waiting passengers in colourful clothing along right side (non-blocking!)
    const paxColor = crowdColors[i % crowdColors.length];
    const pax = new THREE.Group();
    pax.position.set(3.75, 0, -9.2);
    const pBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.28, 1.05, 8),
      new THREE.MeshStandardMaterial({ color: paxColor, roughness: 0.72 })
    );
    pBody.position.y = 0.55;
    const pHead = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xc2835b, roughness: 0.62 })
    );
    pHead.position.y = 1.25;
    pax.add(pBody, pHead);
    bay.add(pax);

    // Yellow-maroon Platform 3 railway sign
    if (i % 2 === 0) {
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 0.85, 0.12),
        new THREE.MeshBasicMaterial({ map: textures.signMap })
      );
      board.position.set(0.15, 5.0, 0.32);
      bay.add(board);
    }

    // Vintage hanging railway clock
    if (i % 3 === 1) {
      const clock = new THREE.Mesh(
        new THREE.CylinderGeometry(0.56, 0.56, 0.16, 18),
        new THREE.MeshBasicMaterial({ map: textures.clockMap })
      );
      clock.rotation.x = Math.PI / 2;
      clock.position.set(-1.9, 4.82, 0.32);
      bay.add(clock);
    }

    loopProps.add(bay);
  }
  scene.add(loopProps);

  // ---------- PROMINENT PAINTED-METAL BLUE INDIAN PASSENGER TRAIN ----------
  const trainGroup = new THREE.Group();
  trainGroup.position.set(TRACK_X, -0.25, -4);
  const coachLen = 11.4;
  const coachMat = new THREE.MeshStandardMaterial({
    map: textures.coachMap,
    roughness: 0.32,
    metalness: 0.28,
  });
  const roofCoachMat = new THREE.MeshStandardMaterial({ color: 0x45607c, roughness: 0.58, metalness: 0.22 });

  for (let c = 0; c < 4; c += 1) {
    const coach = new THREE.Group();
    coach.position.z = -c * (coachLen + 0.75);
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.85, 3.25, coachLen), coachMat);
    body.position.y = 1.62;
    body.castShadow = true;
    coach.add(body);
    const cRoof = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.28, coachLen + 0.1), roofCoachMat);
    cRoof.position.y = 3.36;
    coach.add(cRoof);
    trainGroup.add(coach);
  }

  // Last coach doorway with warm sunlit glow & reaching silhouette hand!
  const lastCoach = new THREE.Group();
  lastCoach.position.z = coachLen * 0.5 + 4.8;
  const lBody = new THREE.Mesh(new THREE.BoxGeometry(2.85, 3.25, 8.6), coachMat);
  lBody.position.y = 1.62;
  lBody.castShadow = true;
  lastCoach.add(lBody);
  const lRoof = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.28, 8.8), roofCoachMat);
  lRoof.position.y = 3.36;
  lastCoach.add(lRoof);

  const doorwayGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 2.38),
    new THREE.MeshBasicMaterial({ color: 0xfff0b8 })
  );
  doorwayGlow.position.set(1.44, 1.48, 0.9);
  doorwayGlow.rotation.y = Math.PI / 2;
  lastCoach.add(doorwayGlow);

  const barMat = new THREE.MeshStandardMaterial({ color: 0xffd13b, metalness: 0.7, roughness: 0.22 });
  [0.32, 1.48].forEach((bz) => {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.52, 8), barMat);
    bar.position.set(1.5, 1.55, bz);
    lastCoach.add(bar);
  });

  const mysteryArm = new THREE.Group();
  mysteryArm.position.set(1.46, 1.48, 0.92);
  const mSleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.09, 0.65, 8),
    new THREE.MeshStandardMaterial({ color: 0x161b28, roughness: 0.7 })
  );
  mSleeve.rotation.z = Math.PI / 2;
  mSleeve.position.x = 0.34;
  mysteryArm.add(mSleeve);
  const mHand = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xd99e76, roughness: 0.55 })
  );
  mHand.position.x = 0.72;
  mysteryArm.add(mHand);
  mysteryArm.visible = false;
  lastCoach.add(mysteryArm);
  trainGroup.add(lastCoach);
  scene.add(trainGroup);

  // Fluttering winged pigeons
  const pigeons = [];
  const pgMat = new THREE.MeshStandardMaterial({ color: 0x9aaac2, roughness: 0.68 });
  for (let i = 0; i < (quality === 'high' ? 6 : 3); i += 1) {
    const pg = new THREE.Group();
    const pBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.18, 4, 6), pgMat);
    pBody.rotation.x = Math.PI / 2;
    pg.add(pBody);
    const wL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.14), pgMat);
    wL.position.set(-0.18, 0.06, 0);
    wL.rotation.z = 0.35;
    const wR = wL.clone();
    wR.position.x = 0.18;
    wR.rotation.z = -0.35;
    pg.add(wL, wR);
    pg.position.set(-2 + Math.random() * 5, 4.7 + Math.random() * 0.9, -12 - i * 9);
    pg.userData = { phase: Math.random() * Math.PI * 2, wL, wR };
    scene.add(pg);
    pigeons.push(pg);
  }

  // Soft chai/train steam puffs
  const steamSprites = [];
  const steamCount = quality === 'high' ? 12 : 6;
  for (let i = 0; i < steamCount; i += 1) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: textures.steamMap, transparent: true, opacity: 0.25, depthWrite: false })
    );
    const sz = 1.6 + Math.random() * 2.2;
    sp.scale.set(sz, sz, 1);
    sp.position.set(-4.6 + Math.random() * 6.5, 0.9 + Math.random() * 2.5, -Math.random() * 75);
    steamSprites.push(sp);
    scene.add(sp);
  }

  // Smooth stage atmospheric tint (bright daylight -> lively chai afternoon -> warm sunset finale!)
  const stageFogColors = {
    1: new THREE.Color(0xd8e6f0),
    2: new THREE.Color(0xefe2cc),
    3: new THREE.Color(0xf0d6be),
    4: new THREE.Color(0xf2b98c),
  };

  const updateEnvironment = (t, dt, speed, finaleProgress = 0, stageId = 1) => {
    const scroll = speed * dt;
    loopProps.children.forEach((bay) => {
      bay.position.z += scroll;
      if (bay.position.z > 14) bay.position.z -= baySpacing * 8;
    });
    textures.platformMap.offset.y -= scroll * 0.1;

    // Gentle mood tinting across the 4 stages without turning monochromatic
    const targetFog = stageFogColors[stageId] || stageFogColors[1];
    scene.fog.color.lerp(targetFog, Math.min(1, dt * 1.4));

    fans.forEach((f, idx) => {
      f.rotation.y += dt * (4.4 + (idx % 2) * 0.8);
    });

    pigeons.forEach((pg) => {
      pg.position.z += dt * 4.5;
      if (pg.position.z > 10) pg.position.z = -62;
      pg.position.y += Math.sin(t * 7 + pg.userData.phase) * dt * 0.7;
      const flap = Math.sin(t * 16 + pg.userData.phase) * 0.55;
      pg.userData.wL.rotation.z = flap;
      pg.userData.wR.rotation.z = -flap;
    });

    steamSprites.forEach((sp, i) => {
      sp.position.z += scroll * 0.58;
      sp.position.y += dt * 0.35;
      if (sp.position.z > 8 || sp.position.y > 5.2) {
        sp.position.z = -65 - Math.random() * 14;
        sp.position.y = 0.8 + (i % 3) * 0.5;
      }
    });

    if (finaleProgress > 0) {
      trainGroup.position.z = -12 + finaleProgress * -1.4;
      mysteryArm.visible = true;
      mysteryArm.rotation.y = Math.sin(t * 5) * 0.08;
    } else {
      trainGroup.position.z = -12 + Math.sin(t * 0.55) * 2.0;
      mysteryArm.visible = false;
    }
  };

  return { scene, updateEnvironment, trainGroup, mysteryArm };
}
