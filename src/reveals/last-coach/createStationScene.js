import * as THREE from 'three';
import { PLATFORM_WIDTH, TRACK_X } from './config';
import { createHumanNPC } from './createHumanBuilder';

/**
 * Bright, colourful, detailed Indian railway station!
 * Blue sky -> warm horizon, cream & maroon heritage wall with arched teal windows,
 * natural grey concrete platform + yellow tactile paving, painted metal blue train,
 * green potted plants, colourful dustbins, chai counters, background passengers,
 * marigold garlands, ceiling fans, winged pigeons, and soft natural shadows.
 */
export function createStationScene(textures, quality = 'high') {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1428);
  scene.fog = new THREE.FogExp2(0x142240, 0.0095);

  // Starry midnight-navy sky dome
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(140, 20, 16),
    new THREE.MeshBasicMaterial({ map: textures.skyMap, side: THREE.BackSide, fog: false })
  );
  scene.add(skyDome);

  // Rich night-time festive lighting — keeps Simran, crew & obstacles warmly lit & crystal clear!
  const hemi = new THREE.HemisphereLight(0x88b4f0, 0x8f5b34, 1.45);
  scene.add(hemi);

  // Warm golden overhead fairy-light key light casting soft shadows
  const keyLight = new THREE.DirectionalLight(0xffdfb0, 1.85);
  keyLight.position.set(-12, 22, -6);
  if (quality === 'high') {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.camera.near = 4;
    keyLight.shadow.camera.far = 75;
    keyLight.shadow.camera.left = -16;
    keyLight.shadow.camera.right = 16;
    keyLight.shadow.camera.top = 18;
    keyLight.shadow.camera.bottom = -18;
  }
  scene.add(keyLight);

  // Gentle cool moonlight rim & warm front fill so characters NEVER read as dark silhouettes!
  const moonRim = new THREE.DirectionalLight(0x9bc4ff, 0.72);
  moonRim.position.set(14, 12, 14);
  scene.add(moonRim);

  const playerFill = new THREE.PointLight(0xffdfa0, 2.2, 24);
  playerFill.position.set(0, 4.2, 4.2);
  scene.add(playerFill);

  // Soft glowing full moon over the distant tracks
  const moonDisc = new THREE.Mesh(
    new THREE.CircleGeometry(6.8, 28),
    new THREE.MeshBasicMaterial({ color: 0xfff5d4, fog: false })
  );
  moonDisc.position.set(-12, 16, -112);
  scene.add(moonDisc);
  const moonHalo = new THREE.Mesh(
    new THREE.CircleGeometry(12.5, 28),
    new THREE.MeshBasicMaterial({ color: 0x9fc2ff, transparent: true, opacity: 0.16, fog: false })
  );
  moonHalo.position.set(-12, 16, -113);
  scene.add(moonHalo);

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
  const fairyBulbs = [];
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x6b182a, roughness: 0.44, metalness: 0.28 });
  const pillarBaseMat = new THREE.MeshStandardMaterial({ color: 0xd9cbb6, roughness: 0.68 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e354d, roughness: 0.56, metalness: 0.24, side: THREE.DoubleSide });
  const marigold1 = new THREE.MeshStandardMaterial({ color: 0xff9420, roughness: 0.72, emissive: 0x4f2600, emissiveIntensity: 0.35 });
  const marigold2 = new THREE.MeshStandardMaterial({ color: 0xffcb2e, roughness: 0.72, emissive: 0x4f3a00, emissiveIntensity: 0.35 });
  const bulbWarmMat = new THREE.MeshBasicMaterial({ color: 0xffe494 });
  const bulbGoldMat = new THREE.MeshBasicMaterial({ color: 0xffc64d });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x268246, roughness: 0.75 });
  const potMat = new THREE.MeshStandardMaterial({ color: 0xab4f32, roughness: 0.82 });
  const crowdColors = [0xff5fa2, 0x228be6, 0x12b886, 0xfab005, 0xae3ec9, 0xf76707];

  const baySpacing = 14;
  for (let i = 0; i < 8; i += 1) {
    const bay = new THREE.Group();
    bay.position.z = 8 - i * baySpacing;

    // Cream-and-maroon painted steel pillars wrapped with warm spiraling FAIRY LIGHTS!
    [-3.75, 3.85].forEach((px) => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.3, 0.46), pillarBaseMat);
      base.position.set(px, 0.65, 0);
      base.castShadow = true;
      bay.add(base);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 5.1, 10), pillarMat);
      col.position.set(px, 3.75, 0);
      col.castShadow = true;
      bay.add(col);
      // Warm fairy lights spiraled up the pillar
      for (let f = 0; f < 10; f += 1) {
        const ang = f * 1.15;
        const fy = 1.45 + f * 0.44;
        const b = new THREE.Mesh(
          new THREE.SphereGeometry(0.068, 6, 6),
          f % 2 === 0 ? bulbWarmMat : bulbGoldMat
        );
        b.position.set(px + Math.cos(ang) * 0.23, fy, Math.sin(ang) * 0.23);
        bay.add(b);
        fairyBulbs.push(b);
      }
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

    // Festive marigold garland + draped warm golden FAIRY-LIGHT SWAG overhead!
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

      // Glowing golden fairy bulb nestled along the draped swag
      const fb = new THREE.Mesh(new THREE.SphereGeometry(0.078, 6, 6), m % 2 === 0 ? bulbWarmMat : bulbGoldMat);
      fb.position.set(mx, my - 0.16, 0.3);
      bay.add(fb);
      fairyBulbs.push(fb);
    }

    // Longitudinal fairy-light string running down the platform canopy length!
    for (let l = 0; l < 6; l += 1) {
      const lz = -1.2 - l * 2.2;
      const lb = new THREE.Mesh(new THREE.SphereGeometry(0.072, 6, 6), bulbWarmMat);
      lb.position.set(-0.2 + Math.sin(l * 0.9) * 0.15, 5.6 - Math.sin((l / 5) * Math.PI) * 0.35, lz);
      bay.add(lb);
      fairyBulbs.push(lb);
    }

    // Soft warm canopy glow point light every 2nd bay (keeps night scene magical & mobile-friendly!)
    if (i % 2 === 0) {
      const bayLight = new THREE.PointLight(0xffcf7a, quality === 'high' ? 2.4 : 1.8, 16);
      bayLight.position.set(0.2, 4.9, -4);
      bay.add(bayLight);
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

    // Background waiting passengers using proper sculpted human NPCs (NO cone pegs!)
    const paxColor = crowdColors[i % crowdColors.length];
    const pax = createHumanNPC({
      skin: i % 2 === 0 ? '#c98a63' : '#b87a52',
      topColor: paxColor,
      bottomColor: 0x263244,
      sari: i % 2 === 0,
      bun: i % 2 === 0,
      dupattaColor: i % 2 === 0 ? 0xffd147 : null,
      heightScale: 0.9 + (i % 3) * 0.04,
    });
    pax.position.set(3.65, 0, -9.2);
    pax.rotation.y = Math.PI * 0.5; // naturally facing the approaching train!
    bay.add(pax);

    // Yellow-maroon Platform 3 railway sign bordered by glowing fairy bulbs!
    if (i % 2 === 0) {
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 0.85, 0.12),
        new THREE.MeshBasicMaterial({ map: textures.signMap })
      );
      board.position.set(0.15, 5.0, 0.32);
      bay.add(board);
      [-1.55, -0.78, 0, 0.78, 1.55].forEach((bx) => {
        const sb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), bulbWarmMat);
        sb.position.set(0.15 + bx, 5.45, 0.42);
        const sb2 = sb.clone();
        sb2.position.y = 4.55;
        bay.add(sb, sb2);
      });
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

  // ---------- ILLUMINATED NIGHT-TIME BLUE INDIAN PASSENGER TRAIN ----------
  const trainGroup = new THREE.Group();
  trainGroup.position.set(TRACK_X, -0.25, -4);
  const coachLen = 11.4;
  const coachMat = new THREE.MeshStandardMaterial({
    map: textures.coachMap,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: textures.coachEmissiveMap,
    emissiveIntensity: 1.05,
    roughness: 0.34,
    metalness: 0.32,
  });
  const roofCoachMat = new THREE.MeshStandardMaterial({ color: 0x263a52, roughness: 0.56, metalness: 0.28 });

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
    new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
  );
  doorwayGlow.position.set(1.44, 1.48, 0.9);
  doorwayGlow.rotation.y = Math.PI / 2;
  lastCoach.add(doorwayGlow);

  // Warm coach doorway spill light illuminating the rescue & Simran at night!
  const doorwaySpill = new THREE.PointLight(0xffd880, 4.2, 13);
  doorwaySpill.position.set(2.35, 2.0, 0.9);
  lastCoach.add(doorwaySpill);

  // Exterior warm train marker lamp + headlight glow on rear face
  const rearLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffd166 })
  );
  rearLamp.position.set(1.45, 3.15, 3.2);
  lastCoach.add(rearLamp);

  const barMat = new THREE.MeshStandardMaterial({ color: 0xffd13b, metalness: 0.7, roughness: 0.22 });
  [0.32, 1.48].forEach((bz) => {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.52, 8), barMat);
    bar.position.set(1.5, 1.55, bz);
    lastCoach.add(bar);
  });

  // Open doorway threshold anchor where the FULL 3D Superstar stands & rescues Meher!
  const doorwayAnchor = new THREE.Group();
  doorwayAnchor.position.set(1.62, 0.12, 0.9);
  doorwayAnchor.rotation.y = Math.PI * 0.5;
  lastCoach.add(doorwayAnchor);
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

  // Magical night-time atmospheric fog tint across all 4 stages (always midnight-festive!)
  const stageFogColors = {
    1: new THREE.Color(0x132240),
    2: new THREE.Color(0x1e2042),
    3: new THREE.Color(0x231c3f),
    4: new THREE.Color(0x2a1b3b),
  };

  const updateEnvironment = (t, dt, speed, finaleProgress = 0, stageId = 1) => {
    const scroll = speed * dt;
    loopProps.children.forEach((bay) => {
      bay.position.z += scroll;
      if (bay.position.z > 14) bay.position.z -= baySpacing * 8;
    });
    textures.platformMap.offset.y -= scroll * 0.1;

    // Subtle twinkling sparkle on selected fairy lights
    fairyBulbs.forEach((b, idx) => {
      if (idx % 3 === 0) {
        const s = 0.85 + Math.sin(t * 5.2 + idx * 1.7) * 0.25;
        b.scale.setScalar(s);
      }
    });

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
    } else {
      trainGroup.position.z = -12 + Math.sin(t * 0.55) * 2.0;
    }
  };

  return { scene, updateEnvironment, trainGroup, doorwayAnchor };
}
