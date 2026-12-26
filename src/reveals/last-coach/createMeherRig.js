import * as THREE from 'three';

const SKIN = 0xc98a63;
const HAIR = 0x1d1115;
const LEHENGA = 0xc81d4e;
const LEHENGA_GOLD = 0xf4c443;
const DUPATTA = 0x0ea5a1;

/**
 * Stylized articulated 3D college girl Meher.
 * Features: flowing lehenga skirt, real-time animated dupatta ribbon,
 * single swinging golden jhumka (left ear), white sneakers peeking underneath,
 * college sling bag, ponytail, and expressive eyes/mouth.
 */
export function createMeherRig() {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: HAIR, roughness: 0.55 });
  const lehengaMat = new THREE.MeshStandardMaterial({ color: LEHENGA, roughness: 0.52, metalness: 0.08 });
  const goldMat = new THREE.MeshStandardMaterial({ color: LEHENGA_GOLD, roughness: 0.3, metalness: 0.65 });
  const sneakerMat = new THREE.MeshStandardMaterial({ color: 0xfbfaf6, roughness: 0.45 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0xe3406b, roughness: 0.6 });
  const dupattaMat = new THREE.MeshStandardMaterial({
    color: DUPATTA,
    emissive: 0x063d3b,
    emissiveIntensity: 0.25,
    roughness: 0.45,
    side: THREE.DoubleSide,
  });

  // Legs + white sneakers peeking out beneath the lehenga
  const makeLeg = (xOffset) => {
    const hip = new THREE.Group();
    hip.position.set(xOffset, 0.88, 0);
    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.66, 8), skinMat);
    calf.position.y = -0.35;
    hip.add(calf);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.14, 0.34), sneakerMat);
    shoe.position.set(0, -0.74, -0.05);
    shoe.castShadow = true;
    hip.add(shoe);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.35), soleMat);
    sole.position.set(0, -0.81, -0.05);
    hip.add(sole);
    return hip;
  };
  const leftLeg = makeLeg(-0.17);
  const rightLeg = makeLeg(0.17);
  bodyPivot.add(leftLeg, rightLeg);

  // Flared pleated lehenga skirt with golden border
  const skirtPivot = new THREE.Group();
  skirtPivot.position.y = 1.12;
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.62, 0.96, 16, 1, false), lehengaMat);
  skirt.position.y = -0.44;
  skirt.castShadow = true;
  skirtPivot.add(skirt);

  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.585, 0.045, 8, 24), goldMat);
  hem.rotation.x = Math.PI / 2;
  hem.position.y = -0.86;
  skirtPivot.add(hem);

  const midTrim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.025, 6, 20), goldMat);
  midTrim.rotation.x = Math.PI / 2;
  midTrim.position.y = -0.52;
  skirtPivot.add(midTrim);
  bodyPivot.add(skirtPivot);

  // Fitted festive choli (blouse)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.18, 0.44, 12), lehengaMat);
  torso.position.y = 1.3;
  torso.castShadow = true;
  bodyPivot.add(torso);

  // Small college sling bag strap & pouch
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.022, 6, 18), goldMat);
  strap.position.set(0, 1.32, 0.02);
  strap.rotation.set(0.3, 0.5, 0.72);
  bodyPivot.add(strap);
  const bag = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.24, 0.26),
    new THREE.MeshStandardMaterial({ color: 0x6b3526, roughness: 0.7 })
  );
  bag.position.set(0.32, 1.05, 0.08);
  bag.castShadow = true;
  bodyPivot.add(bag);

  // Golden waist belt (dori shimmer!)
  const waist = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.028, 6, 18), goldMat);
  waist.rotation.x = Math.PI / 2;
  waist.position.y = 1.11;
  bodyPivot.add(waist);

  // Articulated arms
  const makeArm = (xOffset) => {
    const sh = new THREE.Group();
    sh.position.set(xOffset, 1.44, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.18, 8), lehengaMat);
    sleeve.position.y = -0.07;
    sh.add(sleeve);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.48, 8), skinMat);
    arm.position.y = -0.32;
    sh.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 8), skinMat);
    hand.position.y = -0.58;
    sh.add(hand);
    // Cute golden bangles
    const bangle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 6, 12), goldMat);
    bangle.rotation.x = Math.PI / 2;
    bangle.position.y = -0.49;
    sh.add(bangle);
    return sh;
  };
  const leftArm = makeArm(-0.27);
  const rightArm = makeArm(0.27);
  bodyPivot.add(leftArm, rightArm);

  // Head + expressive face
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.72, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 14), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  // Hair cap
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.242, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
  hairCap.rotation.x = 0.25;
  hairCap.position.y = 0.025;
  headGroup.add(hairCap);

  // Flowing multi-segment ponytail trailing backward (+Z is behind camera)
  const ponytailPivot = new THREE.Group();
  ponytailPivot.position.set(0, 0.08, 0.2);
  const pony1 = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.44, 10), hairMat);
  pony1.rotation.x = Math.PI * 0.68;
  pony1.position.set(0, -0.1, 0.16);
  ponytailPivot.add(pony1);
  headGroup.add(ponytailPivot);

  // SINGLE swinging golden jhumka on her LEFT ear (other ear visibly missing!)
  const jhumkaPivot = new THREE.Group();
  jhumkaPivot.position.set(-0.235, -0.02, -0.02);
  const jBell = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.1, 10), goldMat);
  jBell.position.y = -0.07;
  jhumkaPivot.add(jBell);
  const jDrop = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), goldMat);
  jDrop.position.y = -0.125;
  jhumkaPivot.add(jDrop);
  headGroup.add(jhumkaPivot);

  // Glossy eyes on front (-Z faces down the track away from camera; visible on side camera angles!)
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1c0d14 });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
  eyeL.position.set(-0.08, 0.02, -0.21);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.08;
  headGroup.add(eyeL, eyeR);

  // Cute tiny bindi
  const bindi = new THREE.Mesh(new THREE.CircleGeometry(0.018, 10), new THREE.MeshBasicMaterial({ color: 0xd91b4a }));
  bindi.position.set(0, 0.095, -0.227);
  bindi.rotation.y = Math.PI;
  headGroup.add(bindi);

  bodyPivot.add(headGroup);

  // Flowing procedural DUPATTA ribbon strip (vertex-animated every frame!)
  const dupSegs = 8;
  const dupGeo = new THREE.PlaneGeometry(0.38, 1.55, 2, dupSegs);
  dupGeo.translate(0, -0.775, 0);
  const dupattaMesh = new THREE.Mesh(dupGeo, dupattaMat);
  dupattaMesh.position.set(-0.18, 1.48, 0.14);
  dupattaMesh.castShadow = true;
  bodyPivot.add(dupattaMesh);

  // Cutting-chai golden aura ring (shown during boost)
  const boostRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.88, 0.055, 8, 32),
    new THREE.MeshBasicMaterial({ color: 0xffd046, transparent: true, opacity: 0.85 })
  );
  boostRing.rotation.x = Math.PI / 2;
  boostRing.position.y = 0.9;
  boostRing.visible = false;
  root.add(boostRing);

  // Safety-pin golden shield shimmer
  const shieldSphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.18, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xffe47a, transparent: true, opacity: 0.16, wireframe: true })
  );
  shieldSphere.position.y = 1.05;
  shieldSphere.visible = false;
  root.add(shieldSphere);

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
    } = state;

    const rate = chaiBoost ? 19 : heroine ? 6.5 : Math.max(8, speed * 0.72);
    const phase = t * rate;

    boostRing.visible = chaiBoost;
    if (chaiBoost) {
      boostRing.rotation.z = t * 5;
      boostRing.scale.setScalar(1 + Math.sin(t * 14) * 0.08);
    }
    shieldSphere.visible = Boolean(state.hasShield);
    if (shieldSphere.visible) shieldSphere.rotation.y = t * 1.4;

    if (onScooter) {
      bodyPivot.position.y = 0.42 + Math.sin(t * 18) * 0.03;
      bodyPivot.rotation.set(-0.08, 0, lean * 0.2);
      leftLeg.rotation.x = -0.8;
      rightLeg.rotation.x = -0.8;
      leftArm.rotation.x = -1.25;
      rightArm.rotation.x = -1.25;
      skirtPivot.rotation.x = 0.45;
    } else if (sliding) {
      bodyPivot.position.y = -0.42;
      bodyPivot.rotation.set(0.55, 0, lean * 0.18);
      leftLeg.rotation.x = -1.2;
      rightLeg.rotation.x = 0.2;
      leftArm.rotation.x = 0.7;
      rightArm.rotation.x = -0.5;
      skirtPivot.rotation.x = -0.35;
    } else if (reaching) {
      bodyPivot.position.y = 0.05 + Math.sin(phase) * 0.04;
      bodyPivot.rotation.set(-0.28, -0.35, -0.14);
      leftLeg.rotation.x = Math.sin(phase) * 0.85;
      rightLeg.rotation.x = -Math.sin(phase) * 0.85;
      leftArm.rotation.set(-1.55, 0, -0.55); // stretches heroically toward the left-side last coach!
      rightArm.rotation.set(0.65, 0, 0.22);
      skirtPivot.rotation.x = 0.2;
    } else if (stumbling) {
      bodyPivot.position.y = Math.abs(Math.sin(t * 22)) * 0.08;
      bodyPivot.rotation.set(0.28, Math.sin(t * 16) * 0.18, Math.sin(t * 20) * 0.24);
      leftArm.rotation.x = -0.9;
      rightArm.rotation.x = -0.9;
      leftLeg.rotation.x = 0.3;
      rightLeg.rotation.x = -0.3;
    } else if (jumping) {
      bodyPivot.position.y = 0.08;
      bodyPivot.rotation.set(-0.18, 0, lean * 0.22);
      leftLeg.rotation.x = -0.55;
      rightLeg.rotation.x = 0.42;
      leftArm.rotation.set(-0.85, 0, -0.3);
      rightArm.rotation.set(-0.65, 0, 0.3);
      skirtPivot.rotation.x = 0.22;
      skirtPivot.scale.set(1.16, 0.94, 1.16);
    } else {
      bodyPivot.position.y = Math.abs(Math.sin(phase)) * 0.14;
      bodyPivot.rotation.set(-0.11, Math.sin(phase) * 0.05, lean * 0.26);
      leftLeg.rotation.x = Math.sin(phase) * 0.78;
      rightLeg.rotation.x = -Math.sin(phase) * 0.78;
      leftArm.rotation.set(-Math.sin(phase) * 0.68, 0, -0.1);
      rightArm.rotation.set(Math.sin(phase) * 0.68, 0, 0.1);
      skirtPivot.rotation.set(Math.sin(phase) * 0.08 + 0.12, 0, Math.cos(phase) * 0.08);
      skirtPivot.scale.set(1, 1, 1);
    }

    // Swinging single jhumka + ponytail bounce
    jhumkaPivot.rotation.z = Math.sin(phase * 1.1) * 0.42 + lean * 0.35;
    jhumkaPivot.rotation.x = Math.cos(phase) * 0.24;
    ponytailPivot.rotation.x = Math.sin(phase * 1.4) * 0.2 + (heroine ? 0.48 : 0.08);
    ponytailPivot.rotation.y = Math.sin(t * 6) * (heroine ? 0.28 : 0.12);

    // Real-time cloth wave animation for Meher's dupatta ribbon
    const pos = dupGeo.attributes.position;
    const billow = heroine ? 2.1 : onScooter ? 1.75 : chaiBoost ? 1.45 : 1.0;
    for (let i = 0; i < pos.count; i += 1) {
      const row = Math.floor(i / 3);
      const col = i % 3;
      const frac = row / dupSegs;
      const y = -frac * 0.18 * (heroine ? 0.4 : 1) + Math.sin(t * 9 - frac * 5) * 0.06 * frac * billow;
      const z = frac * (1.28 * billow) + Math.cos(t * 8 - frac * 4.5) * 0.08 * frac;
      const x = (col - 1) * (0.19 + frac * 0.08) + Math.sin(t * 10 - frac * 6) * 0.14 * frac * billow - lean * 0.28 * frac;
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
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x2ec4b6, roughness: 0.28, metalness: 0.35 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1b1920, roughness: 0.7 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x4b2b1d, roughness: 0.75 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xb97b56, roughness: 0.65 });
  const topMat = new THREE.MeshStandardMaterial({ color: 0xffc845, roughness: 0.55 });

  // Deck + rear fairing + front shield
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.2, 1.85), bodyMat);
  deck.position.set(0, 0.46, 0.05);
  deck.castShadow = true;
  g.add(deck);

  const rear = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.55, 0.85), bodyMat);
  rear.position.set(0, 0.72, 0.56);
  rear.castShadow = true;
  g.add(rear);

  const front = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.98, 0.28), bodyMat);
  front.position.set(0, 0.92, -0.78);
  front.rotation.x = -0.18;
  g.add(front);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 1.05), seatMat);
  seat.position.set(0, 1.02, 0.32);
  g.add(seat);

  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.82, 8), darkMat);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(0, 1.44, -0.82);
  g.add(handle);

  const headlight = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xfff5c0 })
  );
  headlight.position.set(0, 1.24, -0.92);
  g.add(headlight);

  const wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.16, 14);
  const wFront = new THREE.Mesh(wheelGeo, darkMat);
  wFront.rotation.z = Math.PI / 2;
  wFront.position.set(0, 0.28, -0.72);
  const wRear = wFront.clone();
  wRear.position.z = 0.74;
  g.add(wFront, wRear);

  // Best friend driving at front!
  const fTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.56, 10), topMat);
  fTorso.position.set(0, 1.38, -0.22);
  const fHead = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skinMat);
  fHead.position.set(0, 1.82, -0.22);
  const fHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65),
    new THREE.MeshStandardMaterial({ color: 0x1a1114 })
  );
  fHair.position.set(0, 1.85, -0.18);
  g.add(fTorso, fHead, fHair);

  g.userData.wheels = [wFront, wRear];
  return g;
}

/** Stylized obstacle builders covering all 4 stages. */
export function createObstacleMesh(kind) {
  const g = new THREE.Group();
  let hitType;
  let width = 1.45;

  const mk = (geo, color, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.62 }));
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };

  switch (kind) {
    case 'suitcase':
      hitType = 'low';
      mk(new THREE.BoxGeometry(1.15, 0.68, 0.58), 0x8d3b2f, 0, 0.34, 0);
      mk(new THREE.BoxGeometry(1.18, 0.08, 0.61), 0xf2c14e, 0, 0.34, 0);
      mk(new THREE.TorusGeometry(0.14, 0.03, 6, 12, Math.PI), 0x261714, 0, 0.68, 0);
      break;
    case 'dog':
      hitType = 'low';
      // Adorable sleeping Indian indie dog curled across the lane
      mk(new THREE.CapsuleGeometry(0.24, 0.72, 6, 10), 0xc48b52, 0, 0.24, 0, 0, 0, Math.PI / 2);
      mk(new THREE.SphereGeometry(0.22, 10, 8), 0xb87c43, -0.45, 0.28, 0.08);
      mk(new THREE.ConeGeometry(0.08, 0.16, 6), 0x6b4322, -0.54, 0.44, 0.05, 0, 0, 0.4);
      break;
    case 'bench':
      hitType = 'low';
      width = 1.85;
      mk(new THREE.BoxGeometry(1.85, 0.12, 0.62), 0x7b4528, 0, 0.54, 0);
      mk(new THREE.BoxGeometry(0.12, 0.54, 0.54), 0x2e2e36, -0.78, 0.27, 0);
      mk(new THREE.BoxGeometry(0.12, 0.54, 0.54), 0x2e2e36, 0.78, 0.27, 0);
      break;
    case 'chai_stall':
      hitType = 'block';
      width = 1.75;
      mk(new THREE.BoxGeometry(1.65, 1.08, 1.05), 0x9b5526, 0, 0.54, 0);
      mk(new THREE.BoxGeometry(1.85, 0.12, 1.25), 0xd9382e, 0, 2.2, 0);
      mk(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 6), 0x3b261c, -0.75, 1.6, -0.45);
      mk(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 6), 0x3b261c, 0.75, 1.6, -0.45);
      // Brass kettle
      mk(new THREE.SphereGeometry(0.22, 10, 8), 0xe6be5c, -0.25, 1.25, 0);
      break;
    case 'cup_arch':
      hitType = 'high'; // SLIDE UNDER!
      width = 1.8;
      mk(new THREE.CylinderGeometry(0.06, 0.06, 2.55, 6), 0x452b1f, -0.88, 1.28, 0);
      mk(new THREE.CylinderGeometry(0.06, 0.06, 2.55, 6), 0x452b1f, 0.88, 1.28, 0);
      mk(new THREE.BoxGeometry(1.9, 0.52, 0.22), 0xf6bd28, 0, 1.98, 0);
      [-0.5, 0, 0.5].forEach((cx) => {
        mk(new THREE.CylinderGeometry(0.08, 0.06, 0.18, 8), 0xfff3df, cx, 1.54, 0);
      });
      break;
    case 'table':
    case 'flying_cup':
      hitType = 'low';
      mk(new THREE.BoxGeometry(1.25, 0.1, 0.72), 0x8f4e2a, 0, 0.62, 0);
      mk(new THREE.CylinderGeometry(0.04, 0.04, 0.62, 6), 0x2e2e36, -0.5, 0.31, -0.25);
      mk(new THREE.CylinderGeometry(0.04, 0.04, 0.62, 6), 0x2e2e36, 0.5, 0.31, -0.25);
      mk(new THREE.CylinderGeometry(0.08, 0.06, 0.22, 8), 0xffffff, 0.15, 0.78, 0);
      break;
    case 'aunty': {
      hitType = 'block';
      const sariColor = Math.random() < 0.5 ? 0xe6672b : 0x8a2be2;
      mk(new THREE.CylinderGeometry(0.24, 0.44, 1.15, 10), sariColor, 0, 0.58, 0);
      mk(new THREE.SphereGeometry(0.21, 10, 8), 0xb87a52, 0, 1.38, 0);
      mk(new THREE.SphereGeometry(0.14, 8, 8), 0x1a1216, 0, 1.48, 0.12); // classic aunty bun
      // Handbag!
      mk(new THREE.BoxGeometry(0.28, 0.32, 0.18), 0x3b1f2c, 0.42, 0.72, 0);
      break;
    }
    case 'aunty_bag':
      hitType = 'low';
      mk(new THREE.BoxGeometry(0.88, 0.64, 0.46), 0xff4f93, -0.22, 0.32, 0);
      mk(new THREE.BoxGeometry(0.76, 0.56, 0.42), 0xffc845, 0.32, 0.28, 0.08);
      break;
    case 'cart':
      hitType = 'block';
      width = 1.6;
      mk(new THREE.BoxGeometry(1.52, 0.22, 1.9), 0x5c3621, 0, 0.46, 0);
      mk(new THREE.BoxGeometry(0.92, 0.58, 0.8), 0x265d9c, -0.18, 0.86, 0.1);
      mk(new THREE.BoxGeometry(0.75, 0.48, 0.7), 0xd43b3b, 0.22, 1.38, -0.05);
      mk(new THREE.BoxGeometry(0.12, 1.15, 0.12), 0x222228, -0.68, 0.9, 0.85);
      mk(new THREE.BoxGeometry(0.12, 1.15, 0.12), 0x222228, 0.68, 0.9, 0.85);
      break;
    case 'porter':
      hitType = 'block';
      // Classic Indian red-kurta coolie carrying a trunk on his head!
      mk(new THREE.CylinderGeometry(0.26, 0.24, 0.78, 10), 0xc8222a, 0, 0.98, 0);
      mk(new THREE.CylinderGeometry(0.18, 0.22, 0.62, 8), 0xf3efe6, 0, 0.32, 0);
      mk(new THREE.SphereGeometry(0.19, 10, 8), 0x9c623d, 0, 1.56, 0);
      mk(new THREE.BoxGeometry(0.96, 0.46, 0.56), 0x43678c, 0, 1.98, 0);
      break;
    case 'goat':
      hitType = 'low';
      // Cute mischievous wandering goat!
      mk(new THREE.CapsuleGeometry(0.26, 0.68, 6, 8), 0xf5efe2, 0, 0.62, 0, Math.PI / 2, 0, 0);
      mk(new THREE.SphereGeometry(0.18, 8, 8), 0x9c6e49, 0, 0.88, -0.44);
      mk(new THREE.ConeGeometry(0.04, 0.22, 5), 0x3b2a1e, -0.08, 1.06, -0.42, -0.4, 0, 0.2);
      mk(new THREE.ConeGeometry(0.04, 0.22, 5), 0x3b2a1e, 0.08, 1.06, -0.42, -0.4, 0, -0.2);
      [-0.16, 0.16].forEach((lx) => {
        mk(new THREE.CylinderGeometry(0.05, 0.04, 0.45, 6), 0x5c3e26, lx, 0.22, -0.28);
        mk(new THREE.CylinderGeometry(0.05, 0.04, 0.45, 6), 0x5c3e26, lx, 0.22, 0.28);
      });
      break;
    default: // passenger walking with luggage
      hitType = 'block';
      mk(new THREE.CylinderGeometry(0.24, 0.26, 0.9, 8), 0x2f6b8f, 0, 0.88, 0);
      mk(new THREE.CylinderGeometry(0.16, 0.18, 0.56, 8), 0x2d2c36, 0, 0.28, 0);
      mk(new THREE.SphereGeometry(0.19, 10, 8), 0xb87e58, 0, 1.5, 0);
      mk(new THREE.BoxGeometry(0.45, 0.55, 0.3), 0x9b662f, 0.44, 0.38, 0);
      break;
  }

  g.userData = { hitType, width, kind };
  return g;
}

/** Glowing rotating 3D power-up icons. */
export function createPowerupMesh(kind) {
  const g = new THREE.Group();
  const haloColor =
    kind === 'cutting_chai'
      ? 0xffc845
      : kind === 'scooter'
      ? 0x34d1bf
      : kind === 'safety_pin'
      ? 0xffe875
      : 0xff70a6;

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.54, 0.045, 8, 24),
    new THREE.MeshBasicMaterial({ color: haloColor })
  );
  halo.position.y = 0.98;
  g.add(halo);

  const core = new THREE.Group();
  core.position.y = 0.98;
  if (kind === 'cutting_chai') {
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.15, 0.42, 10),
      new THREE.MeshStandardMaterial({ color: 0xe6922c, emissive: 0x703900, emissiveIntensity: 0.45, roughness: 0.25 })
    );
    core.add(cup);
  } else if (kind === 'scooter') {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.24, 0.62),
      new THREE.MeshStandardMaterial({ color: 0x2ec4b6, emissive: 0x0b5750, emissiveIntensity: 0.5 })
    );
    core.add(body);
  } else if (kind === 'safety_pin') {
    const pin = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.045, 8, 20),
      new THREE.MeshStandardMaterial({ color: 0xffd54f, metalness: 0.85, roughness: 0.18 })
    );
    pin.scale.set(0.55, 1.35, 1);
    core.add(pin);
  } else {
    const swirl = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.56, 8),
      new THREE.MeshStandardMaterial({ color: 0xff80b5, emissive: 0x7a1240, emissiveIntensity: 0.45 })
    );
    swirl.rotation.z = Math.PI / 2;
    core.add(swirl);
  }
  g.add(core);
  g.userData = { kind, isPowerup: true, halo, core };
  return g;
}
