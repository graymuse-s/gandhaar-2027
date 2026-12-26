import * as THREE from 'three';

const SKIN = 0xd39268;
const HAIR = 0x1b1014;
const GOLD = 0xf4c443;

/**
 * Upgraded semi-realistic, anatomically proportioned 3D human rig for Meher!
 * Built from sculpted LatheGeometry contours (torso, waist, hips, sculpted thighs/calves,
 * neck, oval head with painted PBR face texture), elbows/wrists/hands with thumbs,
 * layered flowing hair locks, embroidered Zari lehenga, translucent teal-gold dupatta
 * cloth ribbon, single swinging golden jhumka (left ear), white sneakers with laces,
 * and leather college sling bag.
 */
export function createMeherRig(textures) {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.56, metalness: 0.04 });
  const faceMat = new THREE.MeshStandardMaterial({
    map: textures?.faceMap || null,
    color: textures?.faceMap ? 0xffffff : SKIN,
    roughness: 0.52,
  });
  const hairMat = new THREE.MeshStandardMaterial({ color: HAIR, roughness: 0.42, metalness: 0.14 });
  const lehengaMat = new THREE.MeshStandardMaterial({
    map: textures?.lehengaMap || null,
    color: 0xffffff,
    roughness: 0.58,
    metalness: 0.12,
    side: THREE.DoubleSide,
  });
  const choliMat = new THREE.MeshStandardMaterial({ color: 0xb81646, roughness: 0.52, metalness: 0.1 });
  const goldMat = new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.25, metalness: 0.78 });
  const sneakerMat = new THREE.MeshStandardMaterial({ color: 0xfbfaf6, roughness: 0.42 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0xe3406b, roughness: 0.55 });
  const dupattaMat = new THREE.MeshStandardMaterial({
    map: textures?.dupattaMap || null,
    color: 0xffffff,
    roughness: 0.42,
    metalness: 0.1,
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
  });

  // Ground contact shadow disc (always keeps Meher firmly anchored!)
  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 24),
    new THREE.MeshBasicMaterial({ color: 0x16121a, transparent: true, opacity: 0.34, depthWrite: false })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.015;
  root.add(contactShadow);

  // Anatomically sculpted leg (thigh -> knee -> calf -> ankle -> detailed white sneaker!)
  const makeLeg = (xOffset) => {
    const hip = new THREE.Group();
    hip.position.set(xOffset, 0.92, 0);

    const thighProfile = [
      new THREE.Vector2(0.068, -0.42),
      new THREE.Vector2(0.088, -0.22),
      new THREE.Vector2(0.112, 0),
    ];
    const thigh = new THREE.Mesh(new THREE.LatheGeometry(thighProfile, 12), skinMat);
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.set(0, -0.42, 0);
    const calfProfile = [
      new THREE.Vector2(0.044, -0.38),
      new THREE.Vector2(0.072, -0.18),
      new THREE.Vector2(0.066, 0),
    ];
    const calf = new THREE.Mesh(new THREE.LatheGeometry(calfProfile, 12), skinMat);
    calf.castShadow = true;
    knee.add(calf);

    // Detailed white sneaker peeking out underneath lehenga!
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -0.43, -0.06);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.16, 6, 10), sneakerMat);
    upper.rotation.x = Math.PI / 2;
    upper.scale.set(1.1, 1, 0.72);
    upper.castShadow = true;
    shoeGroup.add(upper);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.036, 0.3), soleMat);
    sole.position.y = -0.048;
    shoeGroup.add(sole);
    const laceBand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.09), new THREE.MeshStandardMaterial({ color: 0xe6e6ec }));
    laceBand.position.set(0, 0.042, 0.01);
    shoeGroup.add(laceBand);
    knee.add(shoeGroup);

    hip.add(knee);
    return { hip, knee };
  };
  const leftLeg = makeLeg(-0.155);
  const rightLeg = makeLeg(0.155);
  bodyPivot.add(leftLeg.hip, rightLeg.hip);

  // Sculpted natural human pelvis/waist/torso profile using LatheGeometry
  const torsoProfile = [
    new THREE.Vector2(0.19, 0.9),
    new THREE.Vector2(0.22, 1.04),
    new THREE.Vector2(0.155, 1.18), // slim natural waist
    new THREE.Vector2(0.195, 1.38),
    new THREE.Vector2(0.215, 1.52), // shoulders curve
    new THREE.Vector2(0.075, 1.62), // collarbone into neck
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoProfile, 18), choliMat);
  torso.scale.set(1.12, 1, 0.76);
  torso.castShadow = true;
  bodyPivot.add(torso);

  // Delicate bare midriff hint & sculpted neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.16, 12), skinMat);
  neck.position.y = 1.67;
  bodyPivot.add(neck);

  // Layered festive pleated lehenga skirt (embroidered Zari texture + animated volume!)
  const skirtPivot = new THREE.Group();
  skirtPivot.position.y = 1.12;
  const skirtProfile = [
    new THREE.Vector2(0.64, -0.94),
    new THREE.Vector2(0.54, -0.62),
    new THREE.Vector2(0.39, -0.32),
    new THREE.Vector2(0.205, 0),
  ];
  const skirt = new THREE.Mesh(new THREE.LatheGeometry(skirtProfile, 26), lehengaMat);
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  skirtPivot.add(skirt);

  // Sculpted gold waistband (dori shimmer!)
  const waistBelt = new THREE.Mesh(new THREE.TorusGeometry(0.202, 0.022, 8, 24), goldMat);
  waistBelt.rotation.x = Math.PI / 2;
  waistBelt.scale.set(1.06, 0.84, 1);
  skirtPivot.add(waistBelt);
  bodyPivot.add(skirtPivot);

  // Stylish college sling bag across shoulder
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.016, 6, 20), goldMat);
  strap.position.set(0, 1.34, 0.01);
  strap.rotation.set(0.25, 0.48, 0.7);
  bodyPivot.add(strap);
  const bag = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.22, 0.26),
    new THREE.MeshStandardMaterial({ color: 0x3f242c, roughness: 0.55, metalness: 0.12 })
  );
  bag.position.set(0.31, 1.06, 0.08);
  bag.castShadow = true;
  bodyPivot.add(bag);
  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.06), goldMat);
  clasp.position.set(0.38, 1.09, 0.08);
  bodyPivot.add(clasp);

  // Anatomically articulated arm (shoulder -> upper arm -> elbow -> forearm -> wrist + hand + fingers!)
  const makeArm = (side) => {
    const sh = new THREE.Group();
    sh.position.set(side * 0.26, 1.49, 0);

    const sleeve = new THREE.Mesh(new THREE.SphereGeometry(0.082, 10, 10), choliMat);
    sleeve.scale.set(0.95, 1.2, 0.95);
    sh.add(sleeve);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, 0.28, 10), skinMat);
    upperArm.position.y = -0.15;
    upperArm.castShadow = true;
    sh.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.29, 0);
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.032, 0.25, 10), skinMat);
    forearm.position.y = -0.125;
    elbow.add(forearm);

    // Golden bangles stack!
    [-0.19, -0.215].forEach((by) => {
      const bangle = new THREE.Mesh(new THREE.TorusGeometry(0.037, 0.008, 6, 14), goldMat);
      bangle.rotation.x = Math.PI / 2;
      bangle.position.y = by;
      elbow.add(bangle);
    });

    // Sculpted palm + thumb + grouped fingers
    const hand = new THREE.Group();
    hand.position.set(0, -0.27, 0);
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), skinMat);
    palm.scale.set(0.65, 1.1, 0.95);
    hand.add(palm);
    const fingers = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.068, 0.056), skinMat);
    fingers.position.y = -0.052;
    hand.add(fingers);
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.028, 4, 6), skinMat);
    thumb.position.set(0, -0.022, -0.044);
    thumb.rotation.x = -0.5;
    hand.add(thumb);
    elbow.add(hand);

    sh.add(elbow);
    return { sh, elbow };
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  bodyPivot.add(leftArm.sh, rightArm.sh);

  // Naturally proportioned human head with painted PBR face texture!
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.85, 0);
  // Rotate sphere so face texture u=0.5 faces -Z (forward down the platform!)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.185, 22, 18), faceMat);
  head.scale.set(0.9, 1.06, 0.94);
  head.rotation.y = Math.PI / 2;
  head.castShadow = true;
  headGroup.add(head);

  // Sculpted cute nose tip
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.048, 8), skinMat);
  nose.rotation.x = -Math.PI / 2;
  nose.position.set(0, -0.01, -0.185);
  headGroup.add(nose);

  // Layered flowing hair crown + curved side locks framing her face
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.198, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.scale.set(0.92, 1.04, 0.98);
  hairCap.rotation.x = 0.22;
  hairCap.position.set(0, 0.025, 0.01);
  headGroup.add(hairCap);

  [-0.145, 0.145].forEach((sx) => {
    const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.22, 6, 8), hairMat);
    lock.position.set(sx, -0.04, 0.02);
    lock.rotation.z = sx > 0 ? -0.16 : 0.16;
    headGroup.add(lock);
  });

  // Flowing multi-strand long ponytail behind head (+Z trails backward!)
  const ponytailPivot = new THREE.Group();
  ponytailPivot.position.set(0, 0.06, 0.17);
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 12), goldMat);
  ponytailPivot.add(tie);
  const ponyMain = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.48, 12), hairMat);
  ponyMain.rotation.x = Math.PI * 0.65;
  ponyMain.position.set(0, -0.14, 0.18);
  ponytailPivot.add(ponyMain);
  const ponyTip = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.28, 10), hairMat);
  ponyTip.rotation.x = Math.PI * 0.72;
  ponyTip.position.set(0, -0.28, 0.34);
  ponytailPivot.add(ponyTip);
  headGroup.add(ponytailPivot);

  // Subtle sculpted ears (LEFT ear holds her single swinging golden jhumka; RIGHT ear bare!)
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), skinMat);
  earL.position.set(-0.165, -0.02, -0.01);
  earL.scale.set(0.45, 0.9, 0.7);
  const earR = earL.clone();
  earR.position.x = 0.165;
  headGroup.add(earL, earR);

  const jhumkaPivot = new THREE.Group();
  jhumkaPivot.position.set(-0.178, -0.045, -0.01);
  const jStud = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), goldMat);
  const jBell = new THREE.Mesh(new THREE.ConeGeometry(0.046, 0.085, 12), goldMat);
  jBell.position.y = -0.055;
  const jPearls = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.008, 6, 12), sneakerMat);
  jPearls.rotation.x = Math.PI / 2;
  jPearls.position.y = -0.095;
  jhumkaPivot.add(jStud, jBell, jPearls);
  headGroup.add(jhumkaPivot);

  // Animated eyelids for realistic blinking!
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

  // Real-time cloth-animated translucent teal & gold DUPATTA ribbon!
  const dupSegs = 10;
  const dupGeo = new THREE.PlaneGeometry(0.42, 1.75, 2, dupSegs);
  dupGeo.translate(0, -0.875, 0);
  const dupattaMesh = new THREE.Mesh(dupGeo, dupattaMat);
  dupattaMesh.position.set(-0.16, 1.54, 0.14);
  dupattaMesh.castShadow = true;
  bodyPivot.add(dupattaMesh);

  // Cutting-chai golden aura ring
  const boostRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.9, 0.05, 8, 32),
    new THREE.MeshBasicMaterial({ color: 0xffd046, transparent: true, opacity: 0.88 })
  );
  boostRing.rotation.x = Math.PI / 2;
  boostRing.position.y = 0.85;
  boostRing.visible = false;
  root.add(boostRing);

  // Safety-pin golden shield shimmer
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
      lean = 0,
      speed = 15,
      heightY = 0,
    } = state;

    const rate = chaiBoost ? 17 : heroine ? 6.2 : Math.max(8.5, speed * 0.68);
    const phase = t * rate;

    // Ground contact shadow shrinks gently with jump height
    contactShadow.position.y = -heightY + 0.018;
    const sc = Math.max(0.45, 1 - heightY * 0.25);
    contactShadow.scale.setScalar(sc);

    // Natural eye blinking
    if (t > nextBlink) {
      blinkAmt = 1;
      nextBlink = t + 2.6 + Math.random() * 2.8;
    }
    if (blinkAmt > 0) blinkAmt = Math.max(0, blinkAmt - dt * 8.5);
    const lidScale = Math.sin(blinkAmt * Math.PI);
    lidL.scale.y = lidScale;
    lidR.scale.y = lidScale;

    boostRing.visible = chaiBoost;
    if (chaiBoost) {
      boostRing.rotation.z = t * 5;
      boostRing.scale.setScalar(1 + Math.sin(t * 14) * 0.07);
    }
    shieldSphere.visible = Boolean(state.hasShield);
    if (shieldSphere.visible) shieldSphere.rotation.y = t * 1.4;

    if (onScooter) {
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
      bodyPivot.position.y = 0.12 + Math.sin(phase) * 0.04;
      bodyPivot.rotation.set(-0.34, -0.42, -0.18);
      leftLeg.hip.rotation.x = Math.sin(phase) * 0.72;
      leftLeg.knee.rotation.x = Math.max(0, -Math.cos(phase) * 0.7);
      rightLeg.hip.rotation.x = -Math.sin(phase) * 0.72;
      rightLeg.knee.rotation.x = Math.max(0, Math.cos(phase) * 0.7);
      leftArm.sh.rotation.set(-1.62, 0, -0.58);
      leftArm.elbow.rotation.x = -0.08;
      rightArm.sh.rotation.set(0.55, 0, 0.24);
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
      // Natural opposite leg/arm stride with realistic knee & elbow bends!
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

    // Swinging single jhumka + flowing ponytail
    jhumkaPivot.rotation.z = Math.sin(phase * 1.15) * 0.46 + lean * 0.35;
    jhumkaPivot.rotation.x = Math.cos(phase) * 0.25;
    ponytailPivot.rotation.x = Math.sin(phase * 1.4) * 0.18 + (heroine ? 0.55 : 0.12);
    ponytailPivot.rotation.y = Math.sin(t * 5.8) * (heroine ? 0.3 : 0.12);

    // Smooth vertex-animated dupatta cloth ribbon trailing behind Meher
    const pos = dupGeo.attributes.position;
    const billow = heroine ? 2.1 : onScooter ? 1.8 : chaiBoost ? 1.48 : reaching ? 1.65 : 1.05;
    for (let i = 0; i < pos.count; i += 1) {
      const row = Math.floor(i / 3);
      const col = i % 3;
      const frac = row / dupSegs;
      const lift = jumping ? 0.25 * frac : sliding ? -0.18 * frac : 0;
      const y = -frac * 0.12 + lift + Math.sin(t * 8.5 - frac * 5.2) * 0.075 * frac * billow;
      const z = frac * (1.42 * billow) + Math.cos(t * 7.2 - frac * 4.5) * 0.09 * frac;
      const x = (col - 1) * (0.21 + frac * 0.08) + Math.sin(t * 9.5 - frac * 6.0) * 0.17 * frac * billow - lean * 0.32 * frac;
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
    dupGeo.computeVertexNormals();
  };

  return { root, animate, headGroup };
}

/** Mint-blue retro scooter + Meher's best friend driving! */
export function createScooterAndFriend() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2ec4b6, roughness: 0.26, metalness: 0.4 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1b1920, roughness: 0.65 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x5c3424, roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc2835b, roughness: 0.58 });
  const topMat = new THREE.MeshStandardMaterial({ color: 0xffc845, roughness: 0.5 });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 1.9), bodyMat);
  deck.position.set(0, 0.46, 0.05);
  deck.castShadow = true;
  g.add(deck);
  const rear = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.58, 0.88), bodyMat);
  rear.position.set(0, 0.72, 0.58);
  rear.castShadow = true;
  g.add(rear);
  const front = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.0, 0.3), bodyMat);
  front.position.set(0, 0.94, -0.78);
  front.rotation.x = -0.18;
  g.add(front);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 1.08), seatMat);
  seat.position.set(0, 1.04, 0.34);
  g.add(seat);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.86, 8), darkMat);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(0, 1.46, -0.82);
  g.add(handle);
  const headlight = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfff8cf }));
  headlight.position.set(0, 1.24, -0.94);
  g.add(headlight);

  const wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.16, 14);
  const wFront = new THREE.Mesh(wheelGeo, darkMat);
  wFront.rotation.z = Math.PI / 2;
  wFront.position.set(0, 0.28, -0.72);
  const wRear = wFront.clone();
  wRear.position.z = 0.76;
  g.add(wFront, wRear);

  // Best friend driving
  const fTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.58, 12), topMat);
  fTorso.position.set(0, 1.4, -0.22);
  const fHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), skinMat);
  fHead.position.set(0, 1.84, -0.22);
  const fHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.195, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
    new THREE.MeshStandardMaterial({ color: 0x1a1114 })
  );
  fHair.position.set(0, 1.87, -0.18);
  g.add(fTorso, fHead, fHair);

  g.userData.wheels = [wFront, wRear];
  return g;
}

const SUITCASE_COLORS = [0xd9383a, 0x1c7ed6, 0x20a486, 0xf2a918, 0x843b8c];
const SHIRT_COLORS = [0x1c7ed6, 0xe8590c, 0x2b8a3e, 0xd6336c, 0xf59f00, 0x5c7cfa];

/** Colourful, varied obstacle builders covering all 4 stages. */
export function createObstacleMesh(kind, textures) {
  const g = new THREE.Group();
  let hitType;
  let width = 1.45;

  const mk = (geo, color, x, y, z, rx = 0, ry = 0, rz = 0, rough = 0.58, metal = 0.08) => {
    const m = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal })
    );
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
      break;
    }
    case 'cup_arch':
      hitType = 'high'; // SLIDE UNDER!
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
      const sariColor = [0xe8590c, 0x8e24aa, 0x00897b, 0xd81b60][Math.floor(Math.random() * 4)];
      mk(new THREE.CylinderGeometry(0.22, 0.44, 1.18, 12), sariColor, 0, 0.59, 0);
      mk(new THREE.SphereGeometry(0.19, 12, 10), 0xc2835b, 0, 1.4, 0);
      mk(new THREE.SphereGeometry(0.12, 8, 8), 0x1a1216, 0, 1.5, 0.12);
      mk(new THREE.BoxGeometry(0.28, 0.32, 0.18), 0xf6c945, 0.42, 0.74, 0);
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
    case 'porter':
      hitType = 'block';
      mk(new THREE.CylinderGeometry(0.25, 0.23, 0.78, 12), 0xd6242c, 0, 0.98, 0);
      mk(new THREE.CylinderGeometry(0.17, 0.21, 0.62, 10), 0xf8f6f0, 0, 0.32, 0);
      mk(new THREE.SphereGeometry(0.18, 12, 10), 0xa86b44, 0, 1.56, 0);
      mk(new THREE.BoxGeometry(0.96, 0.46, 0.56), 0x1d6fb8, 0, 1.98, 0);
      break;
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
      const shirt = SHIRT_COLORS[Math.floor(Math.random() * SHIRT_COLORS.length)];
      mk(new THREE.CylinderGeometry(0.23, 0.25, 0.88, 10), shirt, 0, 0.88, 0);
      mk(new THREE.CylinderGeometry(0.16, 0.18, 0.56, 10), 0x263244, 0, 0.28, 0);
      mk(new THREE.SphereGeometry(0.18, 10, 8), 0xc2835b, 0, 1.5, 0);
      mk(new THREE.BoxGeometry(0.45, 0.55, 0.3), SUITCASE_COLORS[Math.floor(Math.random() * SUITCASE_COLORS.length)], 0.44, 0.38, 0);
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
    kind === 'cutting_chai'
      ? 0xffc845
      : kind === 'scooter'
      ? 0x2ec4b6
      : kind === 'safety_pin'
      ? 0xffe875
      : 0xff5fa2;

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.05, 8, 28),
    new THREE.MeshBasicMaterial({ color: haloColor })
  );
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
