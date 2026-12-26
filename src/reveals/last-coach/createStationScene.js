import * as THREE from 'three';
import { PLATFORM_WIDTH, TRACK_X } from './config';

/**
 * Builds the golden-hour Indian railway station 3D environment:
 * reflective platform, railway track, moving blue ICF passenger train with
 * red/silver last coach + reaching hand, canopy pillars, spinning ceiling fans,
 * vintage clock, marigold garlands, fluttering pigeons, steam & golden dust.
 */
export function createStationScene(textures, quality = 'high') {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf2b274);
  scene.fog = new THREE.FogExp2(0xe29a62, 0.0145);

  // Golden-hour lighting rig
  const hemi = new THREE.HemisphereLight(0xffe7b8, 0x4f2c33, 1.15);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xffcf86, 2.1);
  sun.position.set(-18, 22, -16);
  if (quality === 'high') {
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 75;
    sun.shadow.camera.left = -16;
    sun.shadow.camera.right = 16;
    sun.shadow.camera.top = 18;
    sun.shadow.camera.bottom = -18;
  }
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xff8f7a, 0.55);
  fill.position.set(12, 8, 12);
  scene.add(fill);

  // Low glowing golden-hour sun disc in the distance
  const sunDisc = new THREE.Mesh(
    new THREE.CircleGeometry(9, 28),
    new THREE.MeshBasicMaterial({ color: 0xffe9a6, fog: false })
  );
  sunDisc.position.set(-8, 11, -110);
  scene.add(sunDisc);

  // Long looping railway platform with wet-shine sheen
  const platformGeo = new THREE.BoxGeometry(PLATFORM_WIDTH, 1.2, 160);
  const platformMat = new THREE.MeshStandardMaterial({
    map: textures.platformMap,
    roughness: 0.36,
    metalness: 0.14,
  });
  const platform = new THREE.Mesh(platformGeo, platformMat);
  platform.position.set(0, -0.6, -55);
  platform.receiveShadow = true;
  scene.add(platform);

  // Lower trackbed & gravel beside left edge of platform
  const ballast = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 180),
    new THREE.MeshStandardMaterial({ color: 0x3b312d, roughness: 0.95 })
  );
  ballast.rotation.x = -Math.PI / 2;
  ballast.position.set(TRACK_X - 1.5, -1.15, -55);
  scene.add(ballast);

  // Twin steel rails
  const railMat = new THREE.MeshStandardMaterial({ color: 0xa0a6b0, metalness: 0.85, roughness: 0.28 });
  [-1.05, 1.05].forEach((ox) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 180), railMat);
    rail.position.set(TRACK_X + ox, -1.04, -55);
    scene.add(rail);
  });

  // Far right warm cream brick station building wall
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 9.5, 170),
    new THREE.MeshStandardMaterial({ color: 0x8f4e3c, roughness: 0.88 })
  );
  wall.position.set(PLATFORM_WIDTH / 2 + 0.8, 4.1, -55);
  scene.add(wall);

  // Repeating canopy bays (pillars, overhead roof trusses, ceiling fans, marigold garlands, signs)
  const loopProps = new THREE.Group();
  const fans = [];
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x2f2529, metalness: 0.45, roughness: 0.5 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x453538, roughness: 0.72, side: THREE.DoubleSide });
  const marigoldMat1 = new THREE.MeshStandardMaterial({ color: 0xff9f1c, roughness: 0.8 });
  const marigoldMat2 = new THREE.MeshStandardMaterial({ color: 0xffbf38, roughness: 0.8 });

  const baySpacing = 14;
  for (let i = 0; i < 8; i += 1) {
    const bay = new THREE.Group();
    const z = 8 - i * baySpacing;
    bay.position.z = z;

    // Right & edge pillars
    [-3.7, 3.85].forEach((px) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 6.2, 8), pillarMat);
      col.position.set(px, 3.1, 0);
      col.castShadow = true;
      bay.add(col);
    });

    // Overhead beam
    const beam = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.26, 0.34), pillarMat);
    beam.position.set(0.1, 6.15, 0);
    bay.add(beam);

    // Partial corrugated skylight canopy roof so golden sunbeams slant in
    const roof = new THREE.Mesh(new THREE.PlaneGeometry(5.6, baySpacing - 2.4), roofMat);
    roof.rotation.x = Math.PI / 2;
    roof.position.set(1.9, 6.32, 0);
    bay.add(roof);

    // Iconic spinning Indian railway ceiling fan
    const fanPivot = new THREE.Group();
    fanPivot.position.set(0.2, 5.45, -baySpacing * 0.5);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6), pillarMat);
    stem.position.y = 0.35;
    fanPivot.add(stem);
    for (let b = 0; b < 3; b += 1) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.03, 0.16), new THREE.MeshStandardMaterial({ color: 0x3b2e28 }));
      blade.rotation.y = (b / 3) * Math.PI * 2;
      blade.position.set(Math.cos((b / 3) * Math.PI * 2) * 0.55, 0, Math.sin((b / 3) * Math.PI * 2) * 0.55);
      fanPivot.add(blade);
    }
    bay.add(fanPivot);
    fans.push(fanPivot);

    // Festive marigold garland festoon across every bay!
    for (let m = 0; m < 11; m += 1) {
      const frac = m / 10;
      const mx = -3.4 + frac * 6.9;
      const my = 5.72 - Math.sin(frac * Math.PI) * 0.68;
      const flower = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 7, 6),
        m % 2 === 0 ? marigoldMat1 : marigoldMat2
      );
      flower.position.set(mx, my, 0.2);
      bay.add(flower);
    }

    // Platform 3 yellow-black railway signboard every 2nd bay
    if (i % 2 === 0) {
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 0.85, 0.12),
        new THREE.MeshBasicMaterial({ map: textures.signMap })
      );
      board.position.set(0.15, 4.95, 0.32);
      bay.add(board);
    }

    // Hanging vintage railway clock every 3rd bay
    if (i % 3 === 1) {
      const clock = new THREE.Mesh(
        new THREE.CylinderGeometry(0.56, 0.56, 0.16, 18),
        new THREE.MeshBasicMaterial({ map: textures.clockMap })
      );
      clock.rotation.x = Math.PI / 2;
      clock.position.set(-1.95, 4.78, 0.32);
      bay.add(clock);
    }

    loopProps.add(bay);
  }
  scene.add(loopProps);

  // ---------- MOVING BLUE INDIAN PASSENGER TRAIN ----------
  const trainGroup = new THREE.Group();
  trainGroup.position.set(TRACK_X, -0.25, -4);
  const coachLen = 11.4;
  const coachMat = new THREE.MeshStandardMaterial({ map: textures.coachMap, roughness: 0.42, metalness: 0.2 });
  const roofCoachMat = new THREE.MeshStandardMaterial({ color: 0x3a4a5e, roughness: 0.72 });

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

  // Iconic LAST COACH doorway with warm backlight + mysterious reaching hand!
  const lastCoach = new THREE.Group();
  lastCoach.position.z = coachLen * 0.5 + 4.8;
  const lBody = new THREE.Mesh(new THREE.BoxGeometry(2.85, 3.25, 8.6), coachMat);
  lBody.position.y = 1.62;
  lastCoach.add(lBody);
  const lRoof = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.28, 8.8), roofCoachMat);
  lRoof.position.y = 3.36;
  lastCoach.add(lRoof);

  // Glowing open doorway + yellow grab bars facing the platform (+X)
  const doorwayGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 2.35),
    new THREE.MeshBasicMaterial({ color: 0xffe49c })
  );
  doorwayGlow.position.set(1.44, 1.48, 0.9);
  doorwayGlow.rotation.y = Math.PI / 2;
  lastCoach.add(doorwayGlow);

  const barMat = new THREE.MeshStandardMaterial({ color: 0xffd046, metalness: 0.6, roughness: 0.25 });
  [0.32, 1.48].forEach((bz) => {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 6), barMat);
    bar.position.set(1.5, 1.55, bz);
    lastCoach.add(bar);
  });

  // Mysterious silhouette hand reaching out from the last coach!
  const mysteryArm = new THREE.Group();
  mysteryArm.position.set(1.46, 1.45, 0.92);
  const mSleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.09, 0.62, 8),
    new THREE.MeshBasicMaterial({ color: 0x160c14 })
  );
  mSleeve.rotation.z = Math.PI / 2;
  mSleeve.position.x = 0.34;
  mysteryArm.add(mSleeve);
  const mHand = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffe3a8 })
  );
  mHand.position.x = 0.72;
  mysteryArm.add(mHand);
  mysteryArm.visible = false;
  lastCoach.add(mysteryArm);
  trainGroup.add(lastCoach);
  scene.add(trainGroup);

  // Fluttering pigeons near the roof rafters (body + angled wings)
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

  // Soft drifting steam & golden dust particles
  const steamSprites = [];
  const steamCount = quality === 'high' ? 14 : 7;
  for (let i = 0; i < steamCount; i += 1) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: textures.steamMap, transparent: true, opacity: 0.28, depthWrite: false })
    );
    const sz = 1.6 + Math.random() * 2.4;
    sp.scale.set(sz, sz, 1);
    sp.position.set(-4.8 + Math.random() * 6.5, 0.8 + Math.random() * 2.5, -Math.random() * 75);
    steamSprites.push(sp);
    scene.add(sp);
  }

  const updateEnvironment = (t, dt, speed, finaleProgress = 0) => {
    // Scroll repeating station bays seamlessly
    const scroll = speed * dt;
    loopProps.children.forEach((bay) => {
      bay.position.z += scroll;
      if (bay.position.z > 14) bay.position.z -= baySpacing * 8;
    });

    textures.platformMap.offset.y -= scroll * 0.095;

    // Spin ceiling fans
    fans.forEach((f, idx) => {
      f.rotation.y += dt * (4.2 + (idx % 2) * 0.8);
    });

    // Flutter pigeons gently with wing beats
    pigeons.forEach((pg) => {
      pg.position.z += dt * 4.5;
      if (pg.position.z > 10) pg.position.z = -62;
      pg.position.y += Math.sin(t * 7 + pg.userData.phase) * dt * 0.8;
      const flap = Math.sin(t * 16 + pg.userData.phase) * 0.55;
      pg.userData.wL.rotation.z = flap;
      pg.userData.wR.rotation.z = -flap;
    });

    // Steam drifting upward and past camera
    steamSprites.forEach((sp, i) => {
      sp.position.z += scroll * 0.6;
      sp.position.y += dt * 0.35;
      if (sp.position.z > 8 || sp.position.y > 5.2) {
        sp.position.z = -65 - Math.random() * 14;
        sp.position.y = 0.7 + (i % 3) * 0.5;
      }
    });

    // Moving train subtly pulls ahead near finale so last coach aligns beside Meher!
    if (finaleProgress > 0) {
      trainGroup.position.z = -12 + finaleProgress * -1.4;
      mysteryArm.visible = true;
      mysteryArm.rotation.y = Math.sin(t * 5) * 0.08;
    } else {
      trainGroup.position.z = -12 + Math.sin(t * 0.55) * 2.2;
      mysteryArm.visible = false;
    }
  };

  return { scene, updateEnvironment, trainGroup, mysteryArm };
}
