import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

function createBrushedMetalTex(base = '#26211d', scratch = '#6c5c46') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 460; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.09)';
    ctx.fillRect(0, Math.random() * 256, 256, 1 + Math.random() * 1.4);
  }
  ctx.strokeStyle = scratch;
  for (let i = 0; i < 52; i += 1) {
    ctx.globalAlpha = 0.08 + Math.random() * 0.16;
    ctx.lineWidth = 0.6 + Math.random() * 1.1;
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 65, y + (Math.random() - 0.5) * 34);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createFilmStripTex(accent = '#2ee58a') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0c0907';
  ctx.fillRect(0, 0, 256, 64);
  for (let x = 8; x < 256; x += 64) {
    ctx.fillStyle = '#2d231a';
    ctx.fillRect(x, 14, 48, 36);
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.42;
    ctx.fillRect(x + 2, 16, 44, 32);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,245,215,0.28)';
    ctx.fillRect(x + 15, 14, 2, 36);
  }
  ctx.fillStyle = '#ecdcb8';
  for (let x = 6; x < 256; x += 16) {
    ctx.fillRect(x, 4, 8, 6);
    ctx.fillRect(x, 54, 8, 6);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3.2, 1);
  return tex;
}

function createBeamGradientTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  // Smooth falloff from bright lens mouth (top) to soft dissipated wash (bottom)
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, 'rgba(255,255,255,0.92)');
  grad.addColorStop(0.22, 'rgba(255,255,255,0.52)');
  grad.addColorStop(0.65, 'rgba(255,255,255,0.18)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function createSmokeTex() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(220,212,200,0.75)');
  g.addColorStop(0.45, 'rgba(130,120,110,0.34)');
  g.addColorStop(1, 'rgba(18,14,12,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function createTachometerTex(accent = '#ff6a1a') {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#17120e';
  ctx.beginPath();
  ctx.arc(80, 80, 76, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c89b4b';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(80, 80, 56, -Math.PI * 0.15, Math.PI * 0.25);
  ctx.stroke();

  for (let i = 0; i <= 10; i += 1) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    ctx.lineWidth = i >= 8 ? 3.5 : 2;
    ctx.strokeStyle = i >= 8 ? accent : '#ebdcb9';
    ctx.beginPath();
    ctx.moveTo(80 + Math.cos(a) * 46, 80 + Math.sin(a) * 46);
    ctx.lineTo(80 + Math.cos(a) * 62, 80 + Math.sin(a) * 62);
    ctx.stroke();
  }
  ctx.fillStyle = '#ebdcb9';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('RPM', 80, 120);
  return new THREE.CanvasTexture(c);
}

function buildSpokedReel(outerR, hubR, thickness, discMat, rimMat, hubMat, boltMat) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
  const holeR = outerR * 0.245;
  const holeDist = outerR * 0.56;
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const hole = new THREE.Path();
    hole.absarc(Math.cos(a) * holeDist, Math.sin(a) * holeDist, holeR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }
  const centerHole = new THREE.Path();
  centerHole.absarc(0, 0, hubR * 0.45, 0, Math.PI * 2, true);
  shape.holes.push(centerHole);

  const flangeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 28,
  });

  const front = new THREE.Mesh(flangeGeo, discMat);
  front.position.z = thickness * 0.5;
  const back = new THREE.Mesh(flangeGeo, discMat);
  back.position.z = -thickness * 0.5 - 0.055;
  g.add(front, back);

  const filmPackGeo = new THREE.CylinderGeometry(outerR * 0.72, outerR * 0.72, thickness, 32);
  filmPackGeo.rotateX(Math.PI / 2);
  g.add(
    new THREE.Mesh(
      filmPackGeo,
      new THREE.MeshStandardMaterial({ color: 0x15110d, roughness: 0.44, metalness: 0.35 })
    )
  );

  const rimGeo = new THREE.TorusGeometry(outerR, 0.032, 10, 48);
  const rf = new THREE.Mesh(rimGeo, rimMat);
  rf.position.z = thickness * 0.5 + 0.038;
  const rb = new THREE.Mesh(rimGeo, rimMat);
  rb.position.z = -thickness * 0.5 - 0.038;
  g.add(rf, rb);

  const hubGeo = new THREE.CylinderGeometry(hubR, hubR, thickness + 0.2, 24);
  hubGeo.rotateX(Math.PI / 2);
  g.add(new THREE.Mesh(hubGeo, hubMat));

  const boltGeo = new THREE.CylinderGeometry(0.034, 0.034, 0.06, 8);
  boltGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const b = new THREE.Mesh(boltGeo, boltMat);
    b.position.set(Math.cos(a) * outerR * 0.87, Math.sin(a) * outerR * 0.87, thickness * 0.5 + 0.075);
    g.add(b);
  }
  return g;
}

function buildGear(radius, teeth, depth, mat) {
  const shape = new THREE.Shape();
  const outer = radius + 0.058;
  const inner = radius - 0.028;
  const steps = teeth * 2;
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    const r = i % 2 === 0 ? outer : inner;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0, radius * 0.34, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  return new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.008,
      bevelSegments: 1,
    }),
    mat
  );
}

// Sculpted brass hand-winding flywheel mounted prominently on the primary reel side
function buildWindingWheel(radius, brassMat, steelMat, gripColor) {
  const group = new THREE.Group();

  // Outer brass flywheel rim
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.068, 16, 48), brassMat);
  group.add(rim);

  // Subtle recessed inner steel ring
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.78, 0.022, 10, 40), steelMat);
  group.add(innerRing);

  // 6 tapered spokes
  for (let i = 0; i < 6; i += 1) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.88, 0.058, 0.048), brassMat);
    spoke.rotation.z = (i / 6) * Math.PI;
    if (i < 3) group.add(spoke);
  }

  // Central machined hub & hex cap
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.21, 0.18, 24).rotateX(Math.PI / 2),
    steelMat
  );
  group.add(hub);
  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 0.22, 6).rotateX(Math.PI / 2),
    brassMat
  );
  cap.position.z = 0.03;
  group.add(cap);

  // Rivet studs around outer rim
  const studGeo = new THREE.SphereGeometry(0.028, 10, 8);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const stud = new THREE.Mesh(studGeo, steelMat);
    stud.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0.062);
    group.add(stud);
  }

  // Prominent protruding crank arm & glowing mahogany/theme grip handle
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.095, 0.24), brassMat);
  arm.position.set(radius * 0.85, 0, 0.14);
  const knobGeo = new THREE.CylinderGeometry(0.105, 0.088, 0.34, 20);
  knobGeo.rotateX(Math.PI / 2);
  const knobMat = new THREE.MeshStandardMaterial({
    color: gripColor,
    emissive: gripColor,
    emissiveIntensity: 0.42,
    roughness: 0.24,
    metalness: 0.45,
  });
  const knob = new THREE.Mesh(knobGeo, knobMat);
  knob.position.set(radius * 0.85, 0, 0.36);
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 0.06, 16).rotateX(Math.PI / 2),
    brassMat
  );
  collar.position.set(radius * 0.85, 0, 0.2);
  group.add(arm, collar, knob);

  return group;
}

export default function VintageProjector3D({
  chapter,
  simRef,
  isBreakdown = false,
  onWheelBounds,
}) {
  const hostRef = useRef(null);
  const fallbackRef = useRef(null);
  const [webglUnavailable] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      const c = document.createElement('canvas');
      return !(c.getContext('webgl2') || c.getContext('webgl'));
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const container = hostRef.current;
    if (!container || webglUnavailable) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return undefined;
    }

    const pCfg = chapter.projector;
    const width = Math.max(260, container.clientWidth);
    const height = Math.max(260, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = pCfg.exposure;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    const baseCam = new THREE.Vector3(1.15, 0.82, 8.55);
    camera.position.copy(baseCam);
    camera.lookAt(0.32, 0.25, 0);

    // Dramatic cinema booth lighting
    scene.add(new THREE.HemisphereLight(0xf6e2b0, 0x161b24, 0.68));
    const keyLight = new THREE.DirectionalLight(0xffe8ba, 2.5);
    keyLight.position.set(4.5, 6.4, 5.8);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(pCfg.fillHex, 1.5);
    fillLight.position.set(-1.6, 2.6, 7.6);
    scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight(pCfg.accentHex, 1.65);
    rimLight.position.set(-5.2, 3.0, -3.5);
    scene.add(rimLight);
    const bulbLight = new THREE.PointLight(0xffb84d, 2.1, 10);
    bulbLight.position.set(0.3, -0.3, 1.0);
    scene.add(bulbLight);
    const fireLight = new THREE.PointLight(pCfg.secondaryHex, 0, 14);
    fireLight.position.set(0.85, 0.05, 1.65);
    scene.add(fireLight);

    const metalTex = createBrushedMetalTex('#2a2520', '#70604a');
    const bumpTex = createBrushedMetalTex('#686868', '#d6d6d6');
    const filmTex = createFilmStripTex(pCfg.accentCss);
    const tachTex = createTachometerTex(pCfg.accentCss);
    const beamTex = createBeamGradientTex();
    const smokeTex = createSmokeTex();

    const ironMat = new THREE.MeshStandardMaterial({
      color: 0x3e362e,
      map: metalTex,
      bumpMap: bumpTex,
      bumpScale: 0.032,
      roughness: 0.4,
      metalness: 0.8,
    });
    const castMat = new THREE.MeshStandardMaterial({
      color: 0x1b1714,
      map: metalTex,
      bumpMap: bumpTex,
      bumpScale: 0.042,
      roughness: 0.56,
      metalness: 0.72,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd0a252,
      bumpMap: bumpTex,
      bumpScale: 0.015,
      roughness: 0.23,
      metalness: 0.93,
    });
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0xbfc5cd,
      roughness: 0.2,
      metalness: 0.95,
    });
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0xfff6dd,
      emissive: pCfg.accentHex,
      emissiveIntensity: 0.38,
      roughness: 0.06,
      metalness: 0.85,
      transparent: true,
      opacity: 0.95,
    });

    const machine = new THREE.Group();
    machine.rotation.y = -0.24;
    machine.position.set(-0.22, -0.32, 0);
    scene.add(machine);

    // Pedestal base & brass plinth
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.28, 1.9), castMat);
    base.position.set(0.1, -1.56, 0);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.24, 1.44), brassMat);
    plinth.position.set(0.1, -1.32, 0);
    machine.add(base, plinth);

    // Heavy main projector body & curved lamphouse dome
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.58, 1.56, 1.28), ironMat);
    body.position.set(0.1, -0.45, 0);
    machine.add(body);
    const domeGeo = new THREE.CylinderGeometry(0.58, 0.62, 1.18, 24, 1, false, 0, Math.PI);
    domeGeo.rotateZ(Math.PI / 2);
    domeGeo.rotateY(Math.PI / 2);
    const dome = new THREE.Mesh(domeGeo, castMat);
    dome.position.set(-0.54, 0.33, 0);
    machine.add(dome);

    // Side recessed brass frame plate with corner screws/rivets
    const plate = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 0.06), brassMat);
    plate.position.set(0.1, -0.45, 0.65);
    const innerPlate = new THREE.Mesh(new THREE.BoxGeometry(2.04, 1.04, 0.05), castMat);
    innerPlate.position.set(0.1, -0.45, 0.68);
    machine.add(plate, innerPlate);
    const screwGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.06, 8).rotateX(Math.PI / 2);
    [[-0.92, 0.08], [1.12, 0.08], [-0.92, -0.98], [1.12, -0.98], [0.1, 0.08], [0.1, -0.98]].forEach(([sx, sy]) => {
      const sc = new THREE.Mesh(screwGeo, steelMat);
      sc.position.set(sx, sy, 0.7);
      machine.add(sc);
    });

    // Warm internal lamphouse vents
    const ventMat = new THREE.MeshStandardMaterial({
      color: 0xffb347,
      emissive: 0xff8c1a,
      emissiveIntensity: 0.65,
      roughness: 0.35,
    });
    for (let i = 0; i < 4; i += 1) {
      const v = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.055, 0.05), ventMat);
      v.position.set(-0.62, -0.18 - i * 0.145, 0.7);
      machine.add(v);
    }

    // Analog RPM / Energy Gauge
    const gauge = new THREE.Group();
    gauge.position.set(0.76, -0.12, 0.73);
    const gaugeFace = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.06, 28).rotateX(Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: tachTex })
    );
    const gaugeRing = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.026, 10, 28), brassMat);
    const needlePivot = new THREE.Group();
    needlePivot.position.z = 0.045;
    const needle = new THREE.Mesh(
      new THREE.BoxGeometry(0.024, 0.21, 0.015),
      new THREE.MeshBasicMaterial({ color: pCfg.accentCss })
    );
    needle.position.y = 0.085;
    needlePivot.add(needle);
    gauge.add(gaugeFace, gaugeRing, needlePivot);
    machine.add(gauge);

    // Reel mounting arms
    const feedArm = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.56, 0.22), castMat);
    feedArm.position.set(0.06, 0.94, 0.18);
    feedArm.rotation.z = -0.18;
    const takeupArm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.28, 0.18), castMat);
    takeupArm.position.set(-1.35, -0.08, 0.16);
    takeupArm.rotation.z = 0.52;
    machine.add(feedArm, takeupArm);

    // Two large spoked film reels
    const feedReel = buildSpokedReel(1.22, 0.26, 0.26, ironMat, brassMat, steelMat, brassMat);
    feedReel.position.set(0.18, 1.52, 0.36);
    machine.add(feedReel);

    const takeupReel = buildSpokedReel(0.84, 0.2, 0.22, castMat, brassMat, steelMat, brassMat);
    takeupReel.position.set(-1.82, 0.28, 0.34);
    machine.add(takeupReel);

    // Dedicated front-mounted mechanical WINDING WHEEL (user drags THIS in a circle!)
    const windingWheel = buildWindingWheel(0.92, brassMat, steelMat, pCfg.accentCss);
    windingWheel.position.set(0.18, 1.52, 0.68);
    machine.add(windingWheel);

    // Four interlocking machined gears
    const g1 = buildGear(0.32, 14, 0.08, brassMat);
    g1.position.set(0.06, -0.45, 0.72);
    const g2 = buildGear(0.22, 10, 0.08, steelMat);
    g2.position.set(0.46, -0.78, 0.72);
    const g3 = buildGear(0.17, 8, 0.08, brassMat);
    g3.position.set(-0.28, -0.82, 0.72);
    const g4 = buildGear(0.15, 7, 0.08, steelMat);
    g4.position.set(0.75, -0.64, 0.72);
    machine.add(g1, g2, g3, g4);

    // Guide rollers + scrolling 35mm film strip ribbon
    const rollerGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.32, 20).rotateX(Math.PI / 2);
    [[-0.55, 0.65, 0.56], [-0.96, 0.28, 0.56], [-0.42, -0.15, 0.56], [0.96, 0.22, 0.56]].forEach(([x, y, z]) => {
      const r = new THREE.Mesh(rollerGeo, steelMat);
      r.position.set(x, y, z);
      machine.add(r);
    });
    const filmCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 1.06, 0.42),
      new THREE.Vector3(-0.62, 0.68, 0.54),
      new THREE.Vector3(-1.05, 0.32, 0.54),
      new THREE.Vector3(-1.55, 0.42, 0.36),
    ]);
    const filmMat = new THREE.MeshStandardMaterial({
      map: filmTex,
      roughness: 0.32,
      metalness: 0.25,
      side: THREE.DoubleSide,
    });
    const filmMesh = new THREE.Mesh(new THREE.TubeGeometry(filmCurve, 30, 0.075, 4, false), filmMat);
    filmMesh.scale.set(1, 1, 2.25);
    machine.add(filmMesh);

    // Telescopic brass lens barrel + multi-element glass lens
    const barrelOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.96, 28), brassMat);
    barrelOuter.rotation.z = -Math.PI / 2;
    barrelOuter.position.set(1.68, -0.32, 0);
    const barrelHood = new THREE.Mesh(new THREE.TorusGeometry(0.415, 0.048, 12, 28), castMat);
    barrelHood.rotation.y = Math.PI / 2;
    barrelHood.position.set(1.92, -0.32, 0);
    const lensGlass = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 18), lensMat);
    lensGlass.scale.set(0.36, 1, 1);
    lensGlass.position.set(2.14, -0.32, 0);
    machine.add(barrelOuter, barrelHood, lensGlass);

    // Soft-feathered volumetric projection beam cone
    const beamGeo = new THREE.ConeGeometry(1.9, 6.2, 32, 1, true);
    beamGeo.rotateZ(Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: pCfg.accentHex,
      alphaMap: beamTex,
      transparent: true,
      opacity: 0.08,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const beamCone = new THREE.Mesh(beamGeo, beamMat);
    beamCone.position.set(5.2, -0.32, 0);
    machine.add(beamCone);

    // Dust motes floating inside projection beam
    const dustCount = 96;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) {
      const d = Math.random() * 5.2;
      const spread = 0.25 + d * 0.28;
      dustPos[i * 3] = 2.25 + d;
      dustPos[i * 3 + 1] = -0.32 + (Math.random() - 0.5) * spread * 2;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * spread * 2;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: pCfg.coreCss,
      size: 0.06,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    machine.add(new THREE.Points(dustGeo, dustMat));

    // Mechanical sparks erupting during overdrive & breakdown
    const sparkCount = 72;
    const sparkPos = new Float32Array(sparkCount * 3);
    const sparkVel = Array.from({ length: sparkCount }, () => new THREE.Vector3());
    const sparkLife = new Float32Array(sparkCount);
    for (let i = 0; i < sparkCount; i += 1) sparkPos[i * 3 + 1] = -99;
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const sparkMat = new THREE.PointsMaterial({
      color: pCfg.secondaryHex,
      size: 0.16,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    machine.add(new THREE.Points(sparkGeo, sparkMat));

    const spawnSpark = () => {
      const idx = Math.floor(Math.random() * sparkCount);
      sparkPos[idx * 3] = Math.random() < 0.5 ? -0.42 : 0.72;
      sparkPos[idx * 3 + 1] = Math.random() < 0.5 ? 0.36 : -0.32;
      sparkPos[idx * 3 + 2] = 0.82;
      sparkVel[idx].set((Math.random() - 0.5) * 4.2, 1.3 + Math.random() * 3.1, 0.5 + Math.random() * 2.2);
      sparkLife[idx] = 0.4 + Math.random() * 0.55;
    };

    // Billowing smoke sprites rising from lamphouse
    const smokeSprites = Array.from({ length: 28 }, () => {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: smokeTex,
          color: pCfg.smokeHex,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        })
      );
      sp.position.set(0, -99, 0);
      sp.userData = { life: 0, maxLife: 1, vx: 0, vy: 0, vz: 0, baseScale: 0.5 };
      machine.add(sp);
      return sp;
    });
    let smokeIdx = 0;
    const spawnSmoke = (heavy = false) => {
      const sp = smokeSprites[smokeIdx];
      smokeIdx = (smokeIdx + 1) % smokeSprites.length;
      sp.position.set(-0.55 + (Math.random() - 0.5) * 0.65, 0.62 + Math.random() * 0.25, (Math.random() - 0.5) * 0.32);
      sp.userData.maxLife = 1.0 + Math.random() * 0.65;
      sp.userData.life = sp.userData.maxLife;
      sp.userData.vx = (Math.random() - 0.5) * 0.45;
      sp.userData.vy = (heavy ? 1.55 : 0.95) + Math.random() * 0.55;
      sp.userData.vz = (Math.random() - 0.5) * 0.25;
      sp.userData.baseScale = heavy ? 0.92 : 0.55;
      sp.material.opacity = heavy ? 0.62 : 0.3;
    };

    // Compute exact projected 2D pixel position + radius of the winding wheel for WindingWheel overlay
    const centerWorld = new THREE.Vector3();
    const edgeWorld = new THREE.Vector3();
    const reportWheelBounds = () => {
      if (!onWheelBounds) return;
      const cw = Math.max(260, container.clientWidth);
      const ch = Math.max(260, container.clientHeight);
      scene.updateMatrixWorld(true);
      camera.updateMatrixWorld(true);
      camera.updateProjectionMatrix();
      windingWheel.getWorldPosition(centerWorld);
      edgeWorld.set(0.92, 0, 0);
      windingWheel.localToWorld(edgeWorld);
      centerWorld.project(camera);
      edgeWorld.project(camera);
      const rawCx = (centerWorld.x + 1) * 0.5 * cw;
      const rawCy = (-centerWorld.y + 1) * 0.5 * ch;
      const ex = (edgeWorld.x + 1) * 0.5 * cw;
      const ey = (-edgeWorld.y + 1) * 0.5 * ch;
      const cx = Number.isFinite(rawCx) ? rawCx : cw * 0.43;
      const cy = Number.isFinite(rawCy) ? rawCy : ch * 0.34;
      const rawR = Math.hypot(ex - cx, ey - cy);
      const radius = Number.isFinite(rawR) ? Math.max(66, Math.min(130, rawR)) : 90;
      onWheelBounds({ cx, cy, radius });
    };

    const onResize = () => {
      const w = Math.max(260, container.clientWidth);
      const h = Math.max(260, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      reportWheelBounds();
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let last = performance.now();
    let boundsAccum = 0;

    const animate = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = simRef.current;

      const rad = s.wheelAngle;
      const spd = s.speed || 0;
      const prog = Math.min(1, s.progress || 0);
      const breaking = Boolean(s.breaking);

      // Physical coupled mechanics
      windingWheel.rotation.z = -rad + (s.jamLunge || 0);
      feedReel.rotation.z = -rad + (s.jamLunge || 0);
      takeupReel.rotation.z = rad * 1.44 + (s.takeupCoast || 0);
      g1.rotation.z = -rad * 1.8;
      g2.rotation.z = rad * 2.52;
      g3.rotation.z = rad * 3.15;
      g4.rotation.z = -rad * 2.9;

      filmTex.offset.x = (rad * 0.45) % 1;
      filmMesh.position.y = breaking ? Math.sin(now * 0.1) * 0.068 : Math.sin(now * 0.04) * spd * 0.012;
      filmMesh.scale.y = breaking ? 1 + Math.sin(now * 0.14) * 0.28 : 1;

      const targetNeedle = 2.15 - Math.min(1, prog * 0.72 + spd * 0.38) * 4.15 + (breaking ? (Math.random() - 0.5) * 0.5 : 0);
      needlePivot.rotation.z += (targetNeedle - needlePivot.rotation.z) * 0.22;

      const flicker = breaking
        ? Math.random() > 0.32 ? 1.65 : 0.1
        : prog > 0.68
          ? 0.8 + Math.sin(now * 0.055) * 0.28 + Math.random() * 0.18
          : 1;
      const energy = (0.14 + prog * 0.62 + spd * 0.45) * flicker;
      lensMat.emissiveIntensity = 0.25 + energy * 2.8;
      ventMat.emissiveIntensity = 0.32 + energy * 1.8;
      bulbLight.intensity = 1.2 + energy * 3.4;
      beamMat.opacity = Math.min(0.48, (0.05 + energy * 0.25) * pCfg.beamBoost);
      dustMat.opacity = Math.min(0.9, 0.14 + energy * 0.66);

      if (breaking) {
        fireLight.intensity = 3.2 + Math.random() * 5.2;
        if (Math.random() < 0.96) {
          spawnSpark();
          spawnSpark();
        }
        if (Math.random() < 0.65) spawnSmoke(true);
      } else if (prog > 0.72) {
        fireLight.intensity = Math.random() * 1.8;
        if (Math.random() < 0.32) spawnSpark();
        if (Math.random() < 0.28) spawnSmoke(false);
      } else if (prog > 0.45 && spd > 0.1 && Math.random() < 0.12) {
        fireLight.intensity = 0;
        spawnSmoke(false);
      } else {
        fireLight.intensity = 0;
      }

      const dArr = dustGeo.attributes.position.array;
      for (let i = 0; i < dustCount; i += 1) {
        dArr[i * 3] += (0.38 + spd * 2.9 + prog * 0.8) * dt;
        dArr[i * 3 + 1] += Math.sin(now * 0.002 + i) * 0.006;
        if (dArr[i * 3] > 7.4) dArr[i * 3] = 2.25;
      }
      dustGeo.attributes.position.needsUpdate = true;

      const sArr = sparkGeo.attributes.position.array;
      for (let i = 0; i < sparkCount; i += 1) {
        if (sparkLife[i] <= 0) continue;
        sparkLife[i] -= dt;
        sparkVel[i].y -= 7.8 * dt;
        sArr[i * 3] += sparkVel[i].x * dt;
        sArr[i * 3 + 1] += sparkVel[i].y * dt;
        sArr[i * 3 + 2] += sparkVel[i].z * dt;
        if (sparkLife[i] <= 0) sArr[i * 3 + 1] = -99;
      }
      sparkGeo.attributes.position.needsUpdate = true;

      for (let i = 0; i < smokeSprites.length; i += 1) {
        const sp = smokeSprites[i];
        if (sp.userData.life <= 0) continue;
        sp.userData.life -= dt;
        if (sp.userData.life <= 0) {
          sp.material.opacity = 0;
          sp.position.y = -99;
          continue;
        }
        const f = sp.userData.life / sp.userData.maxLife;
        sp.position.x += sp.userData.vx * dt;
        sp.position.y += sp.userData.vy * dt;
        sp.position.z += sp.userData.vz * dt;
        const sc = sp.userData.baseScale * (1.2 + (1 - f) * 2.5);
        sp.scale.set(sc, sc, 1);
        sp.material.opacity = Math.max(0, f * 0.48);
      }

      const vib = breaking ? 0.14 : spd * 0.028 + Math.max(0, prog - 0.55) * 0.045;
      machine.position.x = -0.22 + (Math.random() - 0.5) * vib;
      machine.position.y = -0.32 + (Math.random() - 0.5) * vib;

      if (breaking) {
        camera.position.x = baseCam.x + (Math.random() - 0.5) * 0.24;
        camera.position.y = baseCam.y + (Math.random() - 0.5) * 0.2;
      } else {
        camera.position.x += (baseCam.x - camera.position.x) * 0.1;
        camera.position.y += (baseCam.y - camera.position.y) * 0.1;
      }

      boundsAccum += dt;
      if (boundsAccum > 0.35) {
        boundsAccum = 0;
        reportWheelBounds();
      }

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(animate);
    };

    reportWheelBounds();
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      metalTex.dispose();
      bumpTex.dispose();
      filmTex.dispose();
      tachTex.dispose();
      beamTex.dispose();
      smokeTex.dispose();
      renderer.dispose();
    };
  }, [chapter, simRef, onWheelBounds, webglUnavailable]);

  useEffect(() => {
    if (!webglUnavailable) return undefined;
    const container = hostRef.current;
    if (onWheelBounds && container) {
      const cw = container.clientWidth || 360;
      const ch = container.clientHeight || 360;
      onWheelBounds({ cx: cw * 0.5, cy: ch * 0.5, radius: 108 });
    }
    if (!fallbackRef.current) return undefined;
    let rafId = 0;
    const tick = () => {
      if (fallbackRef.current && simRef.current) {
        fallbackRef.current.style.transform = `rotate(${simRef.current.wheelAngle}rad)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [webglUnavailable, simRef, onWheelBounds]);

  if (webglUnavailable) {
    return (
      <div className="cp2-webgl-fallback" aria-label="Vintage 3D cinema projector">
        <div
          ref={fallbackRef}
          className={`cp2-fallback-reel${isBreakdown ? ' is-jammed' : ''}`}
          style={{ borderColor: chapter.projector.accentCss }}
        />
      </div>
    );
  }

  return <div ref={hostRef} className="cp2-three-host" />;
}
