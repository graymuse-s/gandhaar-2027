import * as THREE from 'three';
import { createDetailedHand, createHumanNPC, getPaintedFaceTexture } from './createHumanBuilder';

const SKIN = 0xd39268;
const HAIR = 0x1b1014;
const GOLD = 0xf4c443;

/**
 * Upgraded anatomically sculpted 3D Simran with articulated 5-finger hands!
 * (Includes a clean optional hook point if custom public/models/simran.glb is supplied later.)
 */
export function createSimranRig(textures) {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.54, metalness: 0.04 });
  const faceMat = new THREE.MeshStandardMaterial({
    map: getPaintedFaceTexture({ skin: '#d39268', lip: '#b94456', bindi: true, expression: 'smile' }),
    roughness: 0.5,
  });
  const shockFaceMat = new THREE.MeshStandardMaterial({
    map: getPaintedFaceTexture({ skin: '#d39268', lip: '#b94456', bindi: true, expression: 'shock' }),
    roughness: 0.5,
  });
  const hairMat = new THREE.MeshStandardMaterial({ color: HAIR, roughness: 0.4, metalness: 0.16 });
  const lehengaMat = new THREE.MeshStandardMaterial({
    map: textures?.lehengaMap || null,
    color: 0xffffff,
    roughness: 0.56,
    metalness: 0.12,
    side: THREE.DoubleSide,
  });
  const choliMat = new THREE.MeshStandardMaterial({ color: 0xb81646, roughness: 0.5, metalness: 0.1 });
  const goldMat = new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.24, metalness: 0.8 });
  const sneakerMat = new THREE.MeshStandardMaterial({ color: 0xfbfaf6, roughness: 0.4 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0xe3406b, roughness: 0.52 });
  const dupattaMat = new THREE.MeshStandardMaterial({
    map: textures?.dupattaMap || null,
    color: 0xffffff,
    roughness: 0.42,
    metalness: 0.1,
    transparent: true,
    opacity: 0.93,
    side: THREE.DoubleSide,
  });

  // Ground contact shadow
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 24),
    new THREE.MeshBasicMaterial({ color: 0x16121a, transparent: true, opacity: 0.32, depthWrite: false })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.015;
  root.add(contactShadow);

  // Sculpted human legs + detailed white sneakers
  const makeLeg = (xOffset) => {
    const hip = new THREE.Group();
    hip.position.set(xOffset, 0.92, 0);
    const thigh = new THREE.Mesh(
      new THREE.LatheGeometry(
        [new THREE.Vector2(0.068, -0.42), new THREE.Vector2(0.09, -0.22), new THREE.Vector2(0.114, 0)],
        12
      ),
      skinMat
    );
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.42, 0);
    const calf = new THREE.Mesh(
      new THREE.LatheGeometry(
        [new THREE.Vector2(0.044, -0.38), new THREE.Vector2(0.072, -0.18), new THREE.Vector2(0.066, 0)],
        12
      ),
      skinMat
    );
    calf.castShadow = true;
    knee.add(calf);

    const shoe = new THREE.Group();
    shoe.position.set(0, -0.43, -0.06);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.16, 6, 10), sneakerMat);
    upper.rotation.x = Math.PI / 2;
    upper.scale.set(1.1, 1, 0.72);
    upper.castShadow = true;
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.036, 0.3), soleMat);
    sole.position.y = -0.048;
    const lace = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.09), new THREE.MeshStandardMaterial({ color: 0xe6e6ec }));
    lace.position.set(0, 0.042, 0.01);
    shoe.add(upper, sole, lace);
    knee.add(shoe);
    hip.add(knee);
    return { hip, knee };
  };
  const leftLeg = makeLeg(-0.155);
  const rightLeg = makeLeg(0.155);
  bodyPivot.add(leftLeg.hip, rightLeg.hip);

  // Natural contoured torso/waist/shoulders
  const torso = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.19, 0.9),
        new THREE.Vector2(0.22, 1.04),
        new THREE.Vector2(0.152, 1.18),
        new THREE.Vector2(0.195, 1.38),
        new THREE.Vector2(0.215, 1.52),
        new THREE.Vector2(0.072, 1.62),
      ],
      18
    ),
    choliMat
  );
  torso.scale.set(1.12, 1, 0.76);
  torso.castShadow = true;
  bodyPivot.add(torso);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.16, 12), skinMat);
  neck.position.y = 1.67;
  bodyPivot.add(neck);

  // Embroidered Zari brocade lehenga
  const skirtPivot = new THREE.Group();
  skirtPivot.position.y = 1.12;
  const skirt = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.64, -0.94),
        new THREE.Vector2(0.54, -0.62),
        new THREE.Vector2(0.39, -0.32),
        new THREE.Vector2(0.205, 0),
      ],
      28
    ),
    lehengaMat
  );
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  skirtPivot.add(skirt);

  const waistBelt = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 8, 24), goldMat);
  waistBelt.rotation.x = Math.PI / 2;
  waistBelt.scale.set(1.06, 0.84, 1);
  skirtPivot.add(waistBelt);
  bodyPivot.add(skirtPivot);

  // Leather college sling bag
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.016, 6, 20), goldMat);
  strap.position.set(0, 1.34, 0.01);
  strap.rotation.set(0.25, 0.48, 0.7);
  const bag = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.22, 0.26),
    new THREE.MeshStandardMaterial({ color: 0x3f242c, roughness: 0.55, metalness: 0.14 })
  );
  bag.position.set(0.31, 1.06, 0.08);
  bag.castShadow = true;
  bodyPivot.add(strap, bag);

  // Articulated arms with 5-finger hands!
  const makeArm = (side) => {
    const sh = new THREE.Group();
    sh.position.set(side * 0.26, 1.49, 0);
    const sleeve = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 10), choliMat);
    sleeve.scale.set(0.95, 1.2, 0.95);
    sh.add(sleeve);
    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.22, 5, 10), skinMat);
    upperArm.position.y = -0.15;
    upperArm.castShadow = true;
    sh.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.29, 0);
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.2, 5, 10), skinMat);
    forearm.position.y = -0.125;
    elbow.add(forearm);

    [-0.19, -0.215].forEach((by) => {
      const bangle = new THREE.Mesh(new THREE.TorusGeometry(0.037, 0.008, 6, 14), goldMat);
      bangle.rotation.x = Math.PI / 2;
      bangle.position.y = by;
      elbow.add(bangle);
    });

    const handRig = createDetailedHand(skinMat, 1.15);
    handRig.hand.position.set(0, -0.25, 0);
    elbow.add(handRig.hand);

    sh.add(elbow);
    return { sh, elbow, handRig };
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  bodyPivot.add(leftArm.sh, rightArm.sh);

  // Expressive head + layered flowing hair + SINGLE left pearl jhumka
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.85, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.185, 22, 18), faceMat);
  head.scale.set(0.9, 1.06, 0.94);
  head.rotation.y = Math.PI / 2;
  head.castShadow = true;
  headGroup.add(head);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.048, 8), skinMat);
  nose.rotation.x = -Math.PI / 2;
  nose.position.set(0, -0.01, -0.185);
  headGroup.add(nose);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.198, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.scale.set(0.92, 1.04, 0.98);
  hairCap.rotation.x = 0.22;
  hairCap.position.set(0, 0.025, 0.01);
  headGroup.add(hairCap);
  [-0.145, 0.145].forEach((sx) => {
    const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.24, 6, 8), hairMat);
    lock.position.set(sx, -0.04, 0.02);
    lock.rotation.z = sx > 0 ? -0.16 : 0.16;
    headGroup.add(lock);
  });

  const ponytailPivot = new THREE.Group();
  ponytailPivot.position.set(0, 0.06, 0.17);
  ponytailPivot.add(new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12), goldMat));
  const ponyMain = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.48, 12), hairMat);
  ponyMain.rotation.x = Math.PI * 0.65;
  ponyMain.position.set(0, -0.14, 0.18);
  const ponyTip = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.28, 10), hairMat);
  ponyTip.rotation.x = Math.PI * 0.72;
  ponyTip.position.set(0, -0.28, 0.34);
  ponytailPivot.add(ponyMain, ponyTip);
  headGroup.add(ponytailPivot);

  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), skinMat);
  earL.position.set(-0.165, -0.02, -0.01);
  earL.scale.set(0.45, 0.9, 0.7);
  const earR = earL.clone();
  earR.position.x = 0.165;
  headGroup.add(earL, earR);

  const jhumkaPivot = new THREE.Group();
  jhumkaPivot.position.set(-0.178, -0.045, -0.01);
  jhumkaPivot.add(new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), goldMat));
  const jBell = new THREE.Mesh(new THREE.ConeGeometry(0.046, 0.085, 12), goldMat);
  jBell.position.y = -0.055;
  const jPearls = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.008, 6, 12), sneakerMat);
  jPearls.rotation.x = Math.PI / 2;
  jPearls.position.y = -0.095;
  jhumkaPivot.add(jBell, jPearls);
  headGroup.add(jhumkaPivot);

  const lidGeo = new THREE.BoxGeometry(0.055, 0.018, 0.02);
  const lidMat = new THREE.MeshBasicMaterial({ color: SKIN });
  const lidL = new THREE.Mesh(lidGeo, lidMat);
  lidL.position.set(-0.055, 0.02, -0.175);
  const lidR = lidL.clone();
  lidR.position.x = 0.055;
  lidL.scale.y = 0;
  lidR.scale.y = 0;
  headGroup.add(lidL, lidR);
  bodyPivot.add(headGroup);

  // Flowing translucent teal-gold dupatta cloth ribbon
  const dupSegs = 10;
  const dupGeo = new THREE.PlaneGeometry(0.42, 1.78, 2, dupSegs);
  dupGeo.translate(0, -0.89, 0);
  const dupattaMesh = new THREE.Mesh(dupGeo, dupattaMat);
  dupattaMesh.position.set(-0.16, 1.54, 0.14);
  dupattaMesh.castShadow = true;
  bodyPivot.add(dupattaMesh);

  const boostRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.9, 0.05, 8, 32),
    new THREE.MeshBasicMaterial({ color: 0xffd046, transparent: true, opacity: 0.88 })
  );
  boostRing.rotation.x = Math.PI / 2;
  boostRing.position.y = 0.85;
  boostRing.visible = false;
  root.add(boostRing);

  const shieldSphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xffe67a, transparent: true, opacity: 0.16, wireframe: true })
  );
  shieldSphere.position.y = 1.05;
  shieldSphere.visible = false;
  root.add(shieldSphere);

  let nextBlink = 2.4;
  let blinkAmt = 0;

  const animate = (t, dt, state) => {
    const {
      jumping = false,
      sliding = false,
      stumbling = false,
      heroine = false,
      chaiBoost = false,
      onScooter = false,
      reaching = false,
      shocked = false,
      standingWithStar = false,
      handCurl = 0,
      lean = 0,
      speed = 15,
      heightY = 0,
    } = state;

    head.material = shocked ? shockFaceMat : faceMat;

    const rate = chaiBoost ? 17 : heroine ? 6.2 : Math.max(8.5, speed * 0.68);
    const phase = t * rate;

    contactShadow.position.y = -heightY + 0.018;
    contactShadow.scale.setScalar(Math.max(0.45, 1 - heightY * 0.25));

    if (t > nextBlink) {
      blinkAmt = 1;
      nextBlink = t + 2.6 + Math.random() * 2.8;
    }
    if (blinkAmt > 0) blinkAmt = Math.max(0, blinkAmt - dt * 8.5);
    lidL.scale.y = Math.sin(blinkAmt * Math.PI);
    lidR.scale.y = lidL.scale.y;

    boostRing.visible = chaiBoost;
    if (chaiBoost) {
      boostRing.rotation.z = t * 5;
      boostRing.scale.setScalar(1 + Math.sin(t * 14) * 0.07);
    }
    shieldSphere.visible = Boolean(state.hasShield);
    if (shieldSphere.visible) shieldSphere.rotation.y = t * 1.4;

    leftArm.handRig.setCurl(handCurl);
    rightArm.handRig.setCurl(standingWithStar ? 0.2 : 0);

    if (standingWithStar) {
      bodyPivot.position.y = Math.sin(t * 2.6) * 0.02;
      bodyPivot.rotation.set(0, Math.PI, 0); // faces camera warmly for the finale selfie!
      leftLeg.hip.rotation.x = 0;
      leftLeg.knee.rotation.x = 0;
      rightLeg.hip.rotation.x = 0;
      rightLeg.knee.rotation.x = 0;
      leftArm.sh.rotation.set(-0.25, 0, -0.35); // casually touching her single jhumka!
      leftArm.elbow.rotation.x = -1.65;
      rightArm.sh.rotation.set(-0.4, 0, 0.22);
      rightArm.elbow.rotation.x = -0.7;
      skirtPivot.rotation.set(0, 0, 0);
      skirtPivot.scale.set(1, 1, 1);
    } else if (onScooter) {
      bodyPivot.position.y = 0.44 + Math.sin(t * 18) * 0.025;
      bodyPivot.rotation.set(-0.08, 0, lean * 0.18);
      leftLeg.hip.rotation.x = -0.82;
      leftLeg.knee.rotation.x = 0.92;
      rightLeg.hip.rotation.x = -0.82;
      rightLeg.knee.rotation.x = 0.92;
      leftArm.sh.rotation.x = -1.2;
      leftArm.elbow.rotation.x = -0.45;
      rightArm.sh.rotation.x = -1.2;
      rightArm.elbow.rotation.x = -0.45;
      skirtPivot.rotation.x = 0.44;
    } else if (sliding) {
      bodyPivot.position.y = -0.44;
      bodyPivot.rotation.set(0.62, 0, lean * 0.16);
      leftLeg.hip.rotation.x = -1.18;
      leftLeg.knee.rotation.x = 0.2;
      rightLeg.hip.rotation.x = 0.22;
      rightLeg.knee.rotation.x = 0.9;
      leftArm.sh.rotation.x = 0.65;
      leftArm.elbow.rotation.x = -0.3;
      rightArm.sh.rotation.x = -0.55;
      rightArm.elbow.rotation.x = -0.4;
      skirtPivot.rotation.x = -0.42;
      skirtPivot.scale.set(1.12, 0.9, 1.18);
    } else if (reaching) {
      bodyPivot.position.y = 0.08 + Math.sin(phase) * 0.04;
      bodyPivot.rotation.set(-0.28, -0.38, -0.18);
      leftLeg.hip.rotation.x = Math.sin(phase) * 0.65;
      leftLeg.knee.rotation.x = Math.max(0, -Math.cos(phase) * 0.62);
      rightLeg.hip.rotation.x = -Math.sin(phase) * 0.65;
      rightLeg.knee.rotation.x = Math.max(0, Math.cos(phase) * 0.62);
      leftArm.sh.rotation.set(-1.62, 0, -0.62);
      leftArm.elbow.rotation.x = -0.05;
      rightArm.sh.rotation.set(0.5, 0, 0.22);
      rightArm.elbow.rotation.x = -0.35;
      skirtPivot.rotation.x = 0.24;
      skirtPivot.scale.set(1.08, 1, 1.08);
    } else if (stumbling) {
      bodyPivot.position.y = Math.abs(Math.sin(t * 20)) * 0.06;
      bodyPivot.rotation.set(0.28, Math.sin(t * 16) * 0.18, Math.sin(t * 20) * 0.22);
      leftArm.sh.rotation.x = -0.95;
      rightArm.sh.rotation.x = -0.95;
      leftLeg.hip.rotation.x = 0.3;
      rightLeg.hip.rotation.x = -0.3;
    } else if (jumping) {
      bodyPivot.position.y = 0.06;
      bodyPivot.rotation.set(-0.18, 0, lean * 0.2);
      leftLeg.hip.rotation.x = -0.62;
      leftLeg.knee.rotation.x = 0.78;
      rightLeg.hip.rotation.x = 0.36;
      rightLeg.knee.rotation.x = 0.32;
      leftArm.sh.rotation.set(-0.9, 0, -0.26);
      leftArm.elbow.rotation.x = -0.4;
      rightArm.sh.rotation.set(-0.7, 0, 0.26);
      rightArm.elbow.rotation.x = -0.4;
      skirtPivot.rotation.x = 0.18;
      skirtPivot.scale.set(1.18, 0.94, 1.18);
    } else {
      bodyPivot.position.y = Math.abs(Math.sin(phase)) * 0.1;
      bodyPivot.rotation.set(-0.12, Math.sin(phase) * 0.06, lean * 0.22);
      leftLeg.hip.rotation.x = Math.sin(phase) * 0.72;
      leftLeg.knee.rotation.x = Math.max(0.05, -Math.sin(phase + 0.6) * 0.82);
      rightLeg.hip.rotation.x = -Math.sin(phase) * 0.72;
      rightLeg.knee.rotation.x = Math.max(0.05, Math.sin(phase + 0.6) * 0.82);
      leftArm.sh.rotation.set(-Math.sin(phase) * 0.62, 0, -0.08);
      leftArm.elbow.rotation.x = -0.55 - Math.max(0, Math.sin(phase)) * 0.45;
      rightArm.sh.rotation.set(Math.sin(phase) * 0.62, 0, 0.08);
      rightArm.elbow.rotation.x = -0.55 - Math.max(0, -Math.sin(phase)) * 0.45;
      skirtPivot.rotation.set(Math.sin(phase) * 0.06 + 0.11, 0, Math.cos(phase) * 0.065);
      skirtPivot.scale.set(1, 1, 1);
    }

    jhumkaPivot.rotation.z = Math.sin(phase * 1.15) * 0.46 + lean * 0.35;
    jhumkaPivot.rotation.x = Math.cos(phase) * 0.25;
    ponytailPivot.rotation.x = Math.sin(phase * 1.4) * 0.18 + (heroine ? 0.55 : 0.12);
    ponytailPivot.rotation.y = Math.sin(t * 5.8) * (heroine ? 0.3 : 0.12);

    const pos = dupGeo.attributes.position;
    const billow = heroine ? 2.1 : onScooter ? 1.8 : chaiBoost ? 1.48 : reaching ? 1.65 : standingWithStar ? 0.4 : 1.05;
    for (let i = 0; i < pos.count; i += 1) {
      const row = Math.floor(i / 3);
      const col = i % 3;
      const frac = row / dupSegs;
      const lift = jumping ? 0.25 * frac : sliding ? -0.18 * frac : 0;
      const y = -frac * (standingWithStar ? 0.9 : 0.12) + lift + Math.sin(t * 8.5 - frac * 5.2) * 0.075 * frac * billow;
      const z = frac * (standingWithStar ? 0.35 : 1.42 * billow) + Math.cos(t * 7.2 - frac * 4.5) * 0.09 * frac;
      const x = (col - 1) * (0.21 + frac * 0.08) + Math.sin(t * 9.5 - frac * 6.0) * 0.17 * frac * billow - lean * 0.32 * frac;
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
    dupGeo.computeVertexNormals();
  };

  return { root, animate, headGroup, leftArm, rightArm };
}

/**
 * Gender-neutral Star / Duo / Crew 3D Ensemble standing inside the open last coach doorway!
 * Supports: 'solo_male' | 'solo_female' | 'duo' | 'group' | 'crew'
 * Coordinates a physical human-chain rescue, festive reveal wave & group dance!
 */
export function createSuperstarRig(starType = 'crew') {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const memberConfigs =
    starType === 'solo_male'
      ? [{ x: 0, z: 0, skin: '#bf805a', top: 0x16243d, bottom: 0x1a1c22, sari: false, beard: true, hair: 0x181014 }]
      : starType === 'solo_female'
      ? [{ x: 0, z: 0, skin: '#cf9066', top: 0x0e8f77, bottom: 0x0c6352, sari: true, bun: true, dupatta: 0xffd147, hair: 0x1b1014 }]
      : starType === 'duo'
      ? [
          { x: 0, z: 0.12, skin: '#cf9066', top: 0x0e8f77, bottom: 0x0c6352, sari: true, bun: true, dupatta: 0xffd147, hair: 0x1b1014 },
          { x: -0.45, z: -0.42, skin: '#be7f59', top: 0x16243d, bottom: 0x1a1c22, sari: false, beard: true, hair: 0x181014 },
        ]
      : [
          // Coordinated crew / band / dance group!
          { x: 0.08, z: 0.1, skin: '#cf9066', top: 0xff4f86, bottom: 0x1c2541, sari: false, bun: true, dupatta: 0xffd84d, hair: 0x1b1014 },
          { x: -0.35, z: -0.48, skin: '#be7f59', top: 0x1d4e89, bottom: 0x1a1c22, sari: false, beard: true, hair: 0x181014 },
          { x: -0.32, z: 0.68, skin: '#c4835b', top: 0x128f7a, bottom: 0x263244, sari: true, bun: false, dupatta: 0xffb703, hair: 0x1a1114 },
        ];

  const members = [];
  memberConfigs.forEach((cfg, idx) => {
    const mGroup = new THREE.Group();
    mGroup.position.set(cfg.x, 0, cfg.z);

    if (idx === 0) {
      // Lead rescuer uses high-detail articulated 5-finger rescue hand!
      const skinMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(cfg.skin), roughness: 0.52 });
      const faceMat = new THREE.MeshStandardMaterial({
        map: getPaintedFaceTexture({ skin: cfg.skin, beard: Boolean(cfg.beard), bindi: Boolean(cfg.sari), expression: 'smile' }),
        roughness: 0.48,
      });
      const topMat = new THREE.MeshStandardMaterial({ color: cfg.top, roughness: 0.44, metalness: 0.16 });
      const bottomMat = new THREE.MeshStandardMaterial({ color: cfg.bottom, roughness: 0.62 });
      const hairMat = new THREE.MeshStandardMaterial({ color: cfg.hair, roughness: 0.42, metalness: 0.14 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xf4c443, roughness: 0.28, metalness: 0.72 });

      if (cfg.sari) {
        const sk = new THREE.Mesh(
          new THREE.LatheGeometry([new THREE.Vector2(0.36, 0.05), new THREE.Vector2(0.28, 0.5), new THREE.Vector2(0.21, 0.92)], 18),
          topMat
        );
        mGroup.add(sk);
      } else {
        [-0.14, 0.14].forEach((lx) => {
          const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.72, 6, 12), bottomMat);
          leg.position.set(lx, 0.48, 0);
          mGroup.add(leg);
          const boot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.3), new THREE.MeshStandardMaterial({ color: 0x111116 }));
          boot.position.set(lx, 0.05, 0.04);
          mGroup.add(boot);
        });
      }

      const torso = new THREE.Mesh(
        new THREE.LatheGeometry(
          [new THREE.Vector2(0.19, 0.88), new THREE.Vector2(0.21, 1.12), new THREE.Vector2(0.26, 1.48), new THREE.Vector2(0.09, 1.62)],
          18
        ),
        topMat
      );
      torso.scale.set(1.12, 1, 0.78);
      mGroup.add(torso);
      const sash = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.58, 0.04), goldMat);
      sash.position.set(0, 1.28, 0.2);
      mGroup.add(sash);

      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.16, 12), skinMat);
      neck.position.y = 1.67;
      mGroup.add(neck);

      const reachSh = new THREE.Group();
      reachSh.position.set(0.32, 1.48, 0);
      reachSh.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.28, 6, 10), topMat).translateY(-0.16));
      const reachEl = new THREE.Group();
      reachEl.position.set(0, -0.32, 0);
      reachEl.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.26, 6, 10), topMat).translateY(-0.14));
      const handRig = createDetailedHand(skinMat, 1.28);
      handRig.hand.position.set(0, -0.28, 0);
      reachEl.add(handRig.hand);
      reachSh.add(reachEl);
      mGroup.add(reachSh);

      const otherArm = new THREE.Group();
      otherArm.position.set(-0.32, 1.48, 0);
      otherArm.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.52, 6, 10), topMat).translateY(-0.28));
      mGroup.add(otherArm);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.195, 22, 18), faceMat);
      head.position.set(0, 1.88, 0);
      head.scale.set(0.9, 1.07, 0.94);
      head.rotation.y = -Math.PI / 2;
      mGroup.add(head);

      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.05, 8), skinMat);
      nose.rotation.x = Math.PI / 2;
      nose.position.set(0, 1.87, 0.195);
      mGroup.add(nose);

      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.206, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
      hair.scale.set(0.92, 1.04, 1.0);
      hair.rotation.x = -0.24;
      hair.position.set(0, 1.92, -0.01);
      mGroup.add(hair);
      if (cfg.bun) {
        const bunMesh = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), hairMat);
        bunMesh.position.set(0, 1.86, -0.19);
        mGroup.add(bunMesh);
      }

      mGroup.userData = { reachSh, reachEl, otherArm, handRig, isLead: true };
    } else {
      // Supporting duo/crew members forming the coordinated human chain & celebration dance!
      const npc = createHumanNPC({
        skin: cfg.skin,
        topColor: cfg.top,
        bottomColor: cfg.bottom,
        sari: cfg.sari,
        bun: cfg.bun,
        dupattaColor: cfg.dupatta,
        heightScale: 0.96,
      });
      npc.rotation.y = Math.PI; // face outward toward platform/camera
      mGroup.add(npc);
      mGroup.userData = { npc, isLead: false };
    }

    body.add(mGroup);
    members.push(mGroup);
  });

  // Festive multi-colour celebration lights that ignite on reveal!
  const starLight = new THREE.PointLight(0xffe194, 0, 7);
  starLight.position.set(0, 2.2, 1.4);
  const discoLight = new THREE.PointLight(0xff4f9a, 0, 6);
  discoLight.position.set(0.6, 2.5, 1.0);
  root.add(starLight, discoLight);

  const animate = (t, mode = 'hidden') => {
    if (mode === 'hidden') {
      root.visible = false;
      return;
    }
    root.visible = true;

    const lead = members[0];
    if (mode === 'glimpse') {
      // Fragmentary teaser wave inside the glowing doorway!
      body.rotation.y = Math.PI * 0.62;
      lead.userData.reachSh.rotation.set(-0.2, 0, 1.85 + Math.sin(t * 9) * 0.25);
      lead.userData.reachEl.rotation.set(0, 0, 0.25 + Math.sin(t * 10) * 0.2);
      lead.userData.handRig.setCurl(0.1);
      starLight.intensity = 0.8 + Math.sin(t * 10) * 0.4;
      discoLight.intensity = 0;
    } else if (mode === 'chain') {
      // Coordinated human-chain rescue pulling Simran up into the train!
      body.rotation.y = Math.PI * 0.28;
      lead.userData.reachSh.rotation.set(-0.35, 0, 0.95);
      lead.userData.reachEl.rotation.set(-0.4, 0, 0.62);
      lead.userData.handRig.setCurl(0.95);
      members.slice(1).forEach((m, i) => {
        m.position.y = Math.sin(t * 10 + i) * 0.04;
        m.userData.npc.userData.arms.forEach((a) => {
          a.rotation.x = -1.1; // bracing teammate ahead in human chain!
        });
      });
      starLight.intensity = 2.0;
      discoLight.intensity = 1.1;
    } else if (mode === 'celebrate' || mode === 'revealed') {
      // Full Bollywood Dhamaka reveal + coordinated group celebration dance!
      body.rotation.y = -Math.PI * 0.14 + Math.sin(t * 2.2) * 0.08;
      lead.userData.reachSh.rotation.set(-0.2, 0, 2.35 + Math.sin(t * 9) * 0.35);
      lead.userData.reachEl.rotation.set(0, 0, 0.2);
      lead.userData.otherArm.rotation.set(-0.2, 0, -2.2 - Math.cos(t * 9) * 0.3);
      lead.userData.handRig.setCurl(0.08);
      members.slice(1).forEach((m, i) => {
        m.position.y = Math.abs(Math.sin(t * 8 + i * 1.4)) * 0.12;
        m.userData.npc.userData.arms.forEach((a, ai) => {
          a.rotation.z = (ai === 0 ? -1 : 1) * (2.2 + Math.sin(t * 8 + i) * 0.35);
          a.rotation.x = -0.2;
        });
      });
      starLight.intensity = 3.6 + Math.sin(t * 12) * 0.8;
      discoLight.intensity = 2.2 + Math.cos(t * 10) * 1.0;
      discoLight.color.setHSL((t * 0.45) % 1, 0.9, 0.62);
    } else {
      body.rotation.y = -Math.PI * 0.14;
      lead.userData.reachSh.rotation.set(-0.2, 0, 0.35);
      lead.userData.otherArm.rotation.set(-0.2, 0, -0.35);
      starLight.intensity = 2.6;
      discoLight.intensity = 1.2;
    }
  };

  return { root, animate, memberCount: members.length };
}

/** Mint-blue retro scooter + Simran's proper human best friend driving! */
export function createScooterAndFriend() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2ec4b6, roughness: 0.26, metalness: 0.4 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1b1920, roughness: 0.65 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x5c3424, roughness: 0.72 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 1.9), bodyMat);
  deck.position.set(0, 0.46, 0.05);
  deck.castShadow = true;
  const rear = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.58, 0.88), bodyMat);
  rear.position.set(0, 0.72, 0.58);
  const front = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.0, 0.3), bodyMat);
  front.position.set(0, 0.94, -0.78);
  front.rotation.x = -0.18;
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 1.08), seatMat);
  seat.position.set(0, 1.04, 0.34);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.86, 8), darkMat);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(0, 1.46, -0.82);
  const headlight = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfff8cf }));
  headlight.position.set(0, 1.24, -0.94);
  g.add(deck, rear, front, seat, handle, headlight);

  const wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.16, 14);
  const wFront = new THREE.Mesh(wheelGeo, darkMat);
  wFront.rotation.z = Math.PI / 2;
  wFront.position.set(0, 0.28, -0.72);
  const wRear = wFront.clone();
  wRear.position.z = 0.76;
  g.add(wFront, wRear);

  // Full sculpted human best friend driving!
  const friend = createHumanNPC({
    skin: '#c4845c',
    topColor: 0xffc845,
    bottomColor: 0x264653,
    bun: false,
    heightScale: 0.94,
  });
  friend.position.set(0, 0.35, -0.25);
  friend.userData.arms.forEach((a) => {
    a.rotation.x = -1.1;
  });
  g.add(friend);

  g.userData.wheels = [wFront, wRear];
  return g;
}

const SUITCASE_COLORS = [0xd9383a, 0x1c7ed6, 0x20a486, 0xf2a918, 0x843b8c];
const SHIRT_COLORS = [0x1c7ed6, 0xe8590c, 0x2b8a3e, 0xd6336c, 0xf59f00, 0x5c7cfa];
const SARI_COLORS = [0xe8590c, 0x8e24aa, 0x00897b, 0xd81b60];

/** Colourful obstacles using proper sculpted human NPCs for Aunties, Porters & Passengers! */
export function createObstacleMesh(kind, textures) {
  const g = new THREE.Group();
  let hitType;
  let width = 1.45;

  const mk = (geo, color, x, y, z, rx = 0, ry = 0, rz = 0, rough = 0.58, metal = 0.08) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };

  switch (kind) {
    case 'suitcase': {
      hitType = 'low';
      const col = SUITCASE_COLORS[Math.floor(Math.random() * SUITCASE_COLORS.length)];
      mk(new THREE.BoxGeometry(1.18, 0.72, 0.56), col, 0, 0.36, 0, 0, 0, 0, 0.42, 0.14);
      mk(new THREE.BoxGeometry(1.22, 0.08, 0.6), 0xf6c945, 0, 0.36, 0, 0, 0, 0, 0.3, 0.6);
      mk(new THREE.TorusGeometry(0.14, 0.03, 6, 12, Math.PI), 0x261a18, 0, 0.72, 0);
      break;
    }
    case 'dog':
      hitType = 'low';
      mk(new THREE.CapsuleGeometry(0.24, 0.72, 6, 10), 0xcf9458, 0, 0.24, 0, 0, 0, Math.PI / 2, 0.85);
      mk(new THREE.SphereGeometry(0.22, 10, 8), 0xc08245, -0.45, 0.28, 0.08, 0, 0, 0, 0.85);
      mk(new THREE.ConeGeometry(0.08, 0.16, 6), 0x6b4322, -0.54, 0.44, 0.05, 0, 0, 0.4);
      break;
    case 'bench':
      hitType = 'low';
      width = 1.85;
      mk(new THREE.BoxGeometry(1.85, 0.12, 0.62), 0x1b7a68, 0, 0.54, 0, 0, 0, 0, 0.38, 0.35);
      mk(new THREE.BoxGeometry(0.12, 0.54, 0.54), 0x2e2e36, -0.78, 0.27, 0, 0, 0, 0, 0.4, 0.6);
      mk(new THREE.BoxGeometry(0.12, 0.54, 0.54), 0x2e2e36, 0.78, 0.27, 0, 0, 0, 0, 0.4, 0.6);
      break;
    case 'chai_stall': {
      hitType = 'block';
      width = 1.75;
      mk(new THREE.BoxGeometry(1.68, 1.08, 1.06), 0x158f7a, 0, 0.54, 0, 0, 0, 0, 0.45);
      mk(new THREE.BoxGeometry(1.92, 0.14, 1.28), 0xd9382e, 0, 2.26, 0, 0, 0, 0, 0.52);
      mk(new THREE.CylinderGeometry(0.05, 0.05, 1.25, 6), 0xf6c945, -0.76, 1.62, -0.45, 0, 0, 0, 0.3, 0.5);
      mk(new THREE.CylinderGeometry(0.05, 0.05, 1.25, 6), 0xf6c945, 0.76, 1.62, -0.45, 0, 0, 0, 0.3, 0.5);
      mk(new THREE.SphereGeometry(0.22, 10, 8), 0xe8c15d, -0.26, 1.26, 0, 0, 0, 0, 0.22, 0.85);
      if (textures?.chaiSignMap) {
        const sign = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, 0.48, 0.08),
          new THREE.MeshBasicMaterial({ map: textures.chaiSignMap })
        );
        sign.position.set(0, 2.02, 0.62);
        g.add(sign);
      }
      const vendor = createHumanNPC({ topColor: 0xf4ead5, bottomColor: 0x3b4d63, skin: '#b97b56', heightScale: 0.92 });
      vendor.position.set(0.35, 0, -0.62);
      g.add(vendor);
      break;
    }
    case 'cup_arch':
      hitType = 'high';
      width = 1.85;
      mk(new THREE.CylinderGeometry(0.06, 0.06, 2.58, 6), 0x8e1e2c, -0.9, 1.29, 0);
      mk(new THREE.CylinderGeometry(0.06, 0.06, 2.58, 6), 0x8e1e2c, 0.9, 1.29, 0);
      mk(new THREE.BoxGeometry(1.94, 0.52, 0.22), 0xffcb2e, 0, 2.02, 0);
      [-0.5, 0, 0.5].forEach((cx) => {
        const cup = new THREE.Mesh(
          new THREE.CylinderGeometry(0.085, 0.06, 0.2, 8),
          new THREE.MeshPhysicalMaterial({ color: 0xe6f6ff, transparent: true, opacity: 0.78, roughness: 0.12 })
        );
        cup.position.set(cx, 1.54, 0);
        g.add(cup);
      });
      break;
    case 'table':
    case 'flying_cup':
      hitType = 'low';
      mk(new THREE.BoxGeometry(1.26, 0.1, 0.72), 0x208f8a, 0, 0.62, 0);
      mk(new THREE.CylinderGeometry(0.04, 0.04, 0.62, 6), 0x2e2e36, -0.5, 0.31, -0.25);
      mk(new THREE.CylinderGeometry(0.04, 0.04, 0.62, 6), 0x2e2e36, 0.5, 0.31, -0.25);
      break;
    case 'aunty': {
      hitType = 'block';
      const aunty = createHumanNPC({
        skin: '#c4835b',
        topColor: SARI_COLORS[Math.floor(Math.random() * SARI_COLORS.length)],
        sari: true,
        bun: true,
        dupattaColor: 0xf6c945,
        heightScale: 0.96,
      });
      g.add(aunty);
      mk(new THREE.BoxGeometry(0.28, 0.32, 0.18), 0xf6c945, 0.42, 0.76, 0);
      break;
    }
    case 'aunty_bag':
      hitType = 'low';
      mk(new THREE.BoxGeometry(0.88, 0.64, 0.46), 0xff4f93, -0.22, 0.32, 0);
      mk(new THREE.BoxGeometry(0.76, 0.56, 0.42), 0x2ec4b6, 0.32, 0.28, 0.08);
      break;
    case 'cart':
      hitType = 'block';
      width = 1.6;
      mk(new THREE.BoxGeometry(1.52, 0.22, 1.9), 0x3b4d63, 0, 0.46, 0, 0, 0, 0, 0.4, 0.5);
      mk(new THREE.BoxGeometry(0.92, 0.58, 0.8), 0x1c7ed6, -0.18, 0.86, 0.1);
      mk(new THREE.BoxGeometry(0.75, 0.48, 0.7), 0xd9383a, 0.22, 1.38, -0.05);
      mk(new THREE.BoxGeometry(0.12, 1.15, 0.12), 0x222228, -0.68, 0.9, 0.85);
      mk(new THREE.BoxGeometry(0.12, 1.15, 0.12), 0x222228, 0.68, 0.9, 0.85);
      break;
    case 'porter': {
      hitType = 'block';
      const porter = createHumanNPC({
        skin: '#ad6d45',
        topColor: 0xd6242c,
        bottomColor: 0xf6f3ea,
        turban: true,
        heightScale: 1.0,
      });
      porter.userData.arms.forEach((a) => {
        a.rotation.x = -2.45;
      });
      g.add(porter);
      mk(new THREE.BoxGeometry(0.98, 0.46, 0.58), 0x1d6fb8, 0, 2.08, 0);
      break;
    }
    case 'goat':
      hitType = 'low';
      mk(new THREE.CapsuleGeometry(0.26, 0.68, 6, 8), 0xfaf6ec, 0, 0.62, 0, Math.PI / 2, 0, 0, 0.9);
      mk(new THREE.SphereGeometry(0.18, 8, 8), 0x9c6e49, 0, 0.88, -0.44);
      mk(new THREE.ConeGeometry(0.04, 0.22, 5), 0x3b2a1e, -0.08, 1.06, -0.42, -0.4, 0, 0.2);
      mk(new THREE.ConeGeometry(0.04, 0.22, 5), 0x3b2a1e, 0.08, 1.06, -0.42, -0.4, 0, -0.2);
      [-0.16, 0.16].forEach((lx) => {
        mk(new THREE.CylinderGeometry(0.05, 0.04, 0.45, 6), 0x5c3e26, lx, 0.22, -0.28);
        mk(new THREE.CylinderGeometry(0.05, 0.04, 0.45, 6), 0x5c3e26, lx, 0.22, 0.28);
      });
      break;
    default: {
      hitType = 'block';
      const pax = createHumanNPC({
        skin: '#c2835b',
        topColor: SHIRT_COLORS[Math.floor(Math.random() * SHIRT_COLORS.length)],
        bottomColor: 0x263244,
        heightScale: 0.96,
      });
      g.add(pax);
      mk(new THREE.BoxGeometry(0.45, 0.55, 0.3), SUITCASE_COLORS[Math.floor(Math.random() * SUITCASE_COLORS.length)], 0.46, 0.38, 0);
      break;
    }
  }

  g.userData = { hitType, width, kind };
  return g;
}

/** Colourful glowing rotating 3D power-up pickups. */
export function createPowerupMesh(kind) {
  const g = new THREE.Group();
  const haloColor =
    kind === 'cutting_chai' ? 0xffc845 : kind === 'scooter' ? 0x2ec4b6 : kind === 'safety_pin' ? 0xffe875 : 0xff5fa2;

  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.05, 8, 28), new THREE.MeshBasicMaterial({ color: haloColor }));
  halo.position.y = 1.02;
  g.add(halo);

  const core = new THREE.Group();
  core.position.y = 1.02;
  if (kind === 'cutting_chai') {
    core.add(
      new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.15, 0.42, 10),
        new THREE.MeshStandardMaterial({ color: 0xe6922c, emissive: 0x804200, emissiveIntensity: 0.45, roughness: 0.25 })
      )
    );
  } else if (kind === 'scooter') {
    core.add(
      new THREE.Mesh(
        new THREE.BoxGeometry(0.44, 0.24, 0.64),
        new THREE.MeshStandardMaterial({ color: 0x2ec4b6, emissive: 0x0b5750, emissiveIntensity: 0.45 })
      )
    );
  } else if (kind === 'safety_pin') {
    const pin = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.045, 8, 20),
      new THREE.MeshStandardMaterial({ color: 0xffd54f, metalness: 0.85, roughness: 0.18 })
    );
    pin.scale.set(0.55, 1.35, 1);
    core.add(pin);
  } else {
    const swirl = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.56, 10),
      new THREE.MeshStandardMaterial({ color: 0xff70a6, emissive: 0x7a1240, emissiveIntensity: 0.45 })
    );
    swirl.rotation.z = Math.PI / 2;
    core.add(swirl);
  }
  g.add(core);
  g.userData = { kind, isPowerup: true, halo, core };
  return g;
}
