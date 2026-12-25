import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Draw dynamic frames onto the 3D cinema screen CanvasTexture depending on current phase.
 */
function paintScreenCanvas(ctx, w, h, phase, time, whackCount, starImg, starName) {
  ctx.save();
  ctx.clearRect(0, 0, w, h);

  if (phase === "ready") {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, w * 0.65);
    g.addColorStop(0, "#3b151a");
    g.addColorStop(1, "#0f0709");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(255, 196, 86, 0.55)";
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.strokeStyle = "rgba(255, 196, 86, 0.25)";
    ctx.lineWidth = 2;
    ctx.strokeRect(32, 32, w - 64, h - 64);

    ctx.fillStyle = "#ffbe55";
    ctx.textAlign = "center";
    ctx.font = '700 22px "Courier Prime", monospace';
    ctx.fillText("GANDHAAR TALKIES PRESENTS", w / 2, h * 0.36);

    ctx.fillStyle = "#fff3d1";
    ctx.font = '700 54px "Oswald", sans-serif';
    ctx.fillText("SPECIAL FEATURE", w / 2, h * 0.54);

    ctx.fillStyle = "rgba(255, 224, 156, 0.72)";
    ctx.font = '600 18px "Courier Prime", monospace';
    ctx.fillText("REEL 05 • STAND BY FOR REVEAL", w / 2, h * 0.69);
  } else if (phase === "frozen") {
    // Classic retro SMPTE-ish muted technical difficulty screen
    const bars = ["#8c8c8c", "#9e8f38", "#3e8b8d", "#3e8a4c", "#8c4287", "#9b3c3c", "#38509b"];
    const bw = w / bars.length;
    bars.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(i * bw, 0, bw + 1, h * 0.2);
    });
    ctx.fillStyle = "#19191b";
    ctx.fillRect(0, h * 0.2, w, h * 0.8);

    // Subtle dead horizontal scanlines
    ctx.fillStyle = "rgba(255,255,255,0.03)";
    for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 2);

    ctx.strokeStyle = "#d8d0bc";
    ctx.lineWidth = 3;
    ctx.strokeRect(38, h * 0.3, w - 76, h * 0.56);

    ctx.fillStyle = "#efe8d6";
    ctx.textAlign = "center";
    ctx.font = '700 40px "Courier Prime", monospace';
    ctx.fillText("TECHNICAL DIFFICULTIES", w / 2, h * 0.52);

    ctx.fillStyle = "#bdb6a4";
    ctx.font = '400 19px "Courier Prime", monospace';
    ctx.fillText("PLEASE STAND BY...", w / 2, h * 0.65);

    const blink = Math.floor(time * 2.5) % 2 === 0;
    ctx.fillStyle = blink ? "#e4573d" : "#444";
    ctx.beginPath();
    ctx.arc(w / 2 - 80, h * 0.76, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#9b968a";
    ctx.font = '600 15px "Courier Prime", monospace';
    ctx.fillText("SIGNAL LOST", w / 2 + 10, h * 0.775);
  } else if (phase === "chaos") {
    // Wild glitch snow + torn RGB slices + bouncing alert text
    ctx.fillStyle = Math.sin(time * 32) > 0.2 ? "#1e070b" : "#0b060a";
    ctx.fillRect(0, 0, w, h);

    // Horizontal glitch bars
    for (let i = 0; i < 18; i++) {
      const y = ((i * 37 + time * 260) % h);
      const bh = 4 + ((i * 13) % 18);
      ctx.fillStyle =
        i % 3 === 0
          ? "rgba(255, 65, 54, 0.55)"
          : i % 3 === 1
          ? "rgba(255, 196, 64, 0.45)"
          : "rgba(96, 224, 255, 0.32)";
      ctx.fillRect(((Math.sin(time * 40 + i) * 0.2) * w), y, w * 0.9, bh);
    }

    // Static snow specks
    ctx.fillStyle = "rgba(255, 244, 220, 0.38)";
    for (let i = 0; i < 120; i++) {
      const sx = (Math.sin(i * 12.9898 + time * 17) * 0.5 + 0.5) * w;
      const sy = (Math.cos(i * 78.233 + time * 23) * 0.5 + 0.5) * h;
      ctx.fillRect(sx, sy, 6, 3);
    }

    // Tilted warning stamp
    ctx.save();
    ctx.translate(w / 2 + Math.sin(time * 36) * 14, h / 2 + Math.cos(time * 28) * 10);
    ctx.rotate(Math.sin(time * 18) * 0.08);
    ctx.fillStyle = "#ff4438";
    ctx.textAlign = "center";
    ctx.font = '700 46px "Oswald", sans-serif';
    ctx.fillText("⚠ REEL JAMMED! ⚠", 0, -6);
    ctx.fillStyle = "#ffe596";
    ctx.font = '700 22px "Courier Prime", monospace';
    ctx.fillText("ABORT! ABORT! CALL THE PROJECTIONIST!", 0, 32);
    ctx.restore();
  } else if (phase === "dark" || phase === "repair") {
    // Mostly dead screen with tiny flickering teaser flashes on each whack!
    ctx.fillStyle = "#080608";
    ctx.fillRect(0, 0, w, h);

    const flashPower =
      phase === "repair" && whackCount > 0
        ? Math.max(0, Math.sin(time * (14 + whackCount * 6)) * (0.28 + whackCount * 0.22))
        : 0;

    if (flashPower > 0.08 && starImg && starImg.complete && starImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.82, flashPower);
      drawCoverImage(ctx, starImg, w, h);
      ctx.fillStyle = "rgba(255, 196, 86, 0.22)";
      ctx.fillRect(0, 0, w, h);
      ctx.restore();

      // Film gate scratch lines
      ctx.fillStyle = "rgba(255,255,255,0.2)";
      ctx.fillRect(w * (0.25 + (Math.sin(time * 19) * 0.5 + 0.5) * 0.5), 0, 2, h);
    } else {
      ctx.fillStyle = "rgba(255, 224, 156, 0.14)";
      ctx.textAlign = "center";
      ctx.font = '700 20px "Courier Prime", monospace';
      ctx.fillText(
        phase === "dark" ? "[ NO SIGNAL — FIND THE BOOTH ]" : `[ ATTEMPT ${whackCount}/3 — HIT IT AGAIN! ]`,
        w / 2,
        h / 2
      );
    }
  } else if (phase === "reveal") {
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.65);
    g.addColorStop(0, "#ffe4a1");
    g.addColorStop(0.5, "#6b1b24");
    g.addColorStop(1, "#1c090e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    if (starImg && starImg.complete && starImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.94;
      drawCoverImage(ctx, starImg, w, h);
      ctx.restore();
      const tint = ctx.createLinearGradient(0, h * 0.52, 0, h);
      tint.addColorStop(0, "rgba(18, 6, 8, 0)");
      tint.addColorStop(1, "rgba(18, 6, 8, 0.85)");
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = "#fff5d6";
    ctx.textAlign = "center";
    ctx.font = '700 42px "Oswald", sans-serif';
    ctx.fillText(String(starName || "STAR REVEAL").toUpperCase(), w / 2, h - 38);
  }

  ctx.restore();
}

function drawCoverImage(ctx, img, w, h) {
  const ir = img.naturalWidth / img.naturalHeight;
  const cr = w / h;
  let dw;
  let dh;
  let dx = 0;
  let dy = 0;
  if (ir > cr) {
    dh = h;
    dw = h * ir;
    dx = (w - dw) / 2;
  } else {
    dw = w;
    dh = w / ir;
    dy = (h - dh) / 2;
  }
  ctx.drawImage(img, dx, dy, dw, dh);
}

/** Build a vintage 35mm film reel mesh (rim + spokes + glossy hub + dark film roll). */
function createReel(radius = 0.62, metalMat, filmMat, brassMat) {
  const group = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.045, 10, 32), metalMat);
  const innerRoll = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.72, radius * 0.72, 0.14, 24), filmMat);
  innerRoll.rotation.x = Math.PI / 2;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 16), brassMat);
  hub.rotation.x = Math.PI / 2;
  group.add(rim, innerRoll, hub);

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.055, radius * 1.9, 0.05), metalMat);
    spoke.rotation.z = angle;
    group.add(spoke);
  }
  return group;
}

export default function MalfunctionStage3D({
  phase,
  whackCount,
  whackPulse,
  revealSrc,
  starName,
  onFindSilhouette,
  onWhackProjector,
  onFallback,
}) {
  const mountRef = useRef(null);
  const propsRef = useRef({ phase, whackCount, whackPulse, starName, onFindSilhouette, onWhackProjector });
  useEffect(() => {
    propsRef.current = { phase, whackCount, whackPulse, starName, onFindSilhouette, onWhackProjector };
  }, [phase, whackCount, whackPulse, starName, onFindSilhouette, onWhackProjector]);

  const starImgRef = useRef(null);
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = revealSrc;
    starImgRef.current = img;
  }, [revealSrc]);

  // Trigger recoil & spark burst whenever whackPulse increments
  const burstTriggerRef = useRef(0);
  useEffect(() => {
    if (whackPulse > 0) burstTriggerRef.current = whackPulse;
  }, [whackPulse]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      onFallback?.();
      return undefined;
    }

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 800, container.clientHeight || 480);
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#10060a");
    scene.fog = new THREE.FogExp2("#14070c", 0.055);

    const camera = new THREE.PerspectiveCamera(
      46,
      (container.clientWidth || 800) / Math.max(1, container.clientHeight || 480),
      0.1,
      80
    );
    camera.position.set(0, 1.35, 9.6);

    // ----- Lighting -----
    const ambient = new THREE.AmbientLight("#ffcf9e", 0.42);
    scene.add(ambient);

    const warmHouseLight = new THREE.PointLight("#ffad47", 22, 24, 1.4);
    warmHouseLight.position.set(0, 4.4, 4.5);
    scene.add(warmHouseLight);

    const boothRimLight = new THREE.PointLight("#ff5244", 10, 14, 1.5);
    boothRimLight.position.set(-4.2, 3.2, -1.6);
    scene.add(boothRimLight);

    const revealGoldKey = new THREE.PointLight("#ffe08a", 0, 26, 1.3);
    revealGoldKey.position.set(2.2, 2.8, 3.8);
    scene.add(revealGoldKey);

    // Player-controlled 3D Flashlight Spotlight
    const flashlightTarget = new THREE.Object3D();
    flashlightTarget.position.set(-2.3, 1.1, 0.2);
    scene.add(flashlightTarget);

    const flashlight = new THREE.SpotLight("#fff5d4", 0, 22, 0.34, 0.55, 1.15);
    flashlight.position.set(0.5, 1.6, 8.6);
    flashlight.target = flashlightTarget;
    scene.add(flashlight);

    // Visible volumetric flashlight beam cone (+Z forward so lookAt aims cone straight at booth!)
    const flashConeGeo = new THREE.ConeGeometry(1.15, 7.2, 24, 1, true);
    flashConeGeo.translate(0, -3.6, 0);
    flashConeGeo.rotateX(-Math.PI / 2);
    const flashConeMat = new THREE.MeshBasicMaterial({
      color: "#fff0bf",
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const flashCone = new THREE.Mesh(flashConeGeo, flashConeMat);
    flashCone.position.copy(flashlight.position);
    scene.add(flashCone);

    // ----- Materials -----
    const burgundyMat = new THREE.MeshStandardMaterial({ color: "#4e111b", roughness: 0.85, metalness: 0.1 });
    const darkWallMat = new THREE.MeshStandardMaterial({ color: "#1c0a0f", roughness: 0.9, metalness: 0.12 });
    const brassMat = new THREE.MeshStandardMaterial({ color: "#d6a046", roughness: 0.32, metalness: 0.82 });
    const ironMat = new THREE.MeshStandardMaterial({ color: "#2d2829", roughness: 0.48, metalness: 0.72 });
    const filmMat = new THREE.MeshStandardMaterial({ color: "#0b0809", roughness: 0.7, metalness: 0.35 });
    const bulbMat = new THREE.MeshStandardMaterial({
      color: "#ffdf99",
      emissive: "#ffae36",
      emissiveIntensity: 1.8,
      roughness: 0.25,
    });

    // ----- Auditorium Shell & Stage Floor -----
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 22), new THREE.MeshStandardMaterial({ color: "#17090d", roughness: 0.92 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.1;
    scene.add(floor);

    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), darkWallMat);
    backWall.position.set(0, 2.5, -3.2);
    scene.add(backWall);

    // Velvet auditorium columns left & right
    const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 9.5, 1.4), burgundyMat);
    leftPillar.position.set(-6.4, 2.2, -1.6);
    const rightPillar = leftPillar.clone();
    rightPillar.position.x = 6.4;
    scene.add(leftPillar, rightPillar);

    // Curved auditorium seat rows in lower foreground for depth
    const seatMat = new THREE.MeshStandardMaterial({ color: "#5e1522", roughness: 0.9 });
    for (let r = 0; r < 2; r++) {
      const count = 11;
      for (let i = 0; i < count; i++) {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.32), seatMat);
        const x = (i - (count - 1) / 2) * 0.95;
        seat.position.set(x, -1.85 + r * 0.14, 3.6 + r * 1.15 - Math.abs(x) * 0.04);
        seat.rotation.y = -x * 0.03;
        scene.add(seat);
      }
    }

    // ----- Top Marquee Arch & Flickering Bulbs -----
    const archBar = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.65, 0.7), burgundyMat);
    archBar.position.set(0, 4.15, -1.4);
    const archTrim = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.12, 0.8), brassMat);
    archTrim.position.set(0, 3.82, -1.35);
    scene.add(archBar, archTrim);

    const bulbs = [];
    for (let i = 0; i < 19; i++) {
      const mat = bulbMat.clone();
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), mat);
      b.position.set(-5.7 + i * 0.63, 4.15, -0.95);
      scene.add(b);
      bulbs.push({ mesh: b, mat, seed: i * 1.7 + Math.random() * 5 });
    }

    // ----- Giant 3D Cinema Screen (Right-Center) -----
    const screenCanvas = document.createElement("canvas");
    screenCanvas.width = 768;
    screenCanvas.height = 432;
    const screenCtx = screenCanvas.getContext("2d");
    const screenTexture = new THREE.CanvasTexture(screenCanvas);
    screenTexture.colorSpace = THREE.SRGBColorSpace;

    const screenGroup = new THREE.Group();
    screenGroup.position.set(1.9, 1.05, -2.2);
    const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(6.7, 3.95, 0.28), brassMat);
    const screenInner = new THREE.Mesh(
      new THREE.PlaneGeometry(6.2, 3.48),
      new THREE.MeshBasicMaterial({ map: screenTexture })
    );
    screenInner.position.z = 0.16;
    screenGroup.add(screenFrame, screenInner);
    scene.add(screenGroup);

    // ----- 3D Vintage Film Projector Booth (Left Foreground) -----
    const projectorGroup = new THREE.Group();
    projectorGroup.position.set(-2.95, -0.35, 0.15);
    projectorGroup.rotation.y = 0.42;

    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.0, 0.9), ironMat);
    pedestal.position.y = -0.75;
    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.16, 1.15), brassMat);
    basePlate.position.y = -1.72;
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.95, 0.72), ironMat);
    body.position.set(0, 0.55, 0);
    const lampHouse = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.62), burgundyMat);
    lampHouse.position.set(-0.62, 0.58, 0);
    const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.55, 18), brassMat);
    lensBarrel.rotation.z = Math.PI / 2;
    lensBarrel.position.set(0.76, 0.58, 0);
    const lensGlass = new THREE.Mesh(
      new THREE.CircleGeometry(0.18, 18),
      new THREE.MeshBasicMaterial({ color: "#fff1c2" })
    );
    lensGlass.rotation.y = Math.PI / 2;
    lensGlass.position.set(1.04, 0.58, 0);

    const reelTop = createReel(0.58, ironMat, filmMat, brassMat);
    reelTop.position.set(-0.18, 1.48, 0.08);
    const reelRear = createReel(0.46, ironMat, filmMat, brassMat);
    reelRear.position.set(0.35, 1.32, 0.1);

    // Volumetric projector beam cone shooting from lens to cinema screen
    const beamLen = 6.2;
    const beamGeo = new THREE.ConeGeometry(1.75, beamLen, 28, 1, true);
    beamGeo.translate(0, -beamLen / 2, 0);
    beamGeo.rotateZ(Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: "#ffd078",
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const projectorBeam = new THREE.Mesh(beamGeo, beamMat);
    projectorBeam.position.set(1.04, 0.58, 0);

    projectorGroup.add(pedestal, basePlate, body, lampHouse, lensBarrel, lensGlass, reelTop, reelRear, projectorBeam);
    scene.add(projectorGroup);

    // ----- Mysterious Silhouetted Projectionist Behind The Projector -----
    const silhouetteMat = new THREE.MeshStandardMaterial({
      color: "#1a1116",
      roughness: 0.65,
      metalness: 0.25,
      emissive: "#21070d",
      emissiveIntensity: 0.35,
    });
    const starFigureGroup = new THREE.Group();
    starFigureGroup.position.set(-3.75, -0.45, -0.95);

    const figTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.44, 1.45, 16), silhouetteMat);
    figTorso.position.y = 0.25;
    const figHead = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 16), silhouetteMat);
    figHead.position.y = 1.24;
    // Stylish cinema hat brim / superstar silhouette flair
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.05, 18), silhouetteMat);
    hatBrim.position.y = 1.42;
    const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.28, 16), silhouetteMat);
    hatTop.position.y = 1.56;

    // Articulated right arm holding wrench/tapping projector
    const armPivot = new THREE.Group();
    armPivot.position.set(0.36, 0.72, 0.14);
    const armMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.92, 10), silhouetteMat);
    armMesh.position.set(0.34, 0.02, 0.12);
    armMesh.rotation.z = -1.25;
    const wrench = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.08), brassMat);
    wrench.position.set(0.84, 0.12, 0.14);
    wrench.rotation.z = 0.45;
    armPivot.add(armMesh, wrench);

    // Subtle rim halo behind silhouette (intensifies during reveal!)
    const haloMat = new THREE.MeshBasicMaterial({
      color: "#ffcf66",
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const figHalo = new THREE.Mesh(new THREE.CircleGeometry(1.4, 24), haloMat);
    figHalo.position.set(0, 0.95, -0.35);

    starFigureGroup.add(figTorso, figHead, hatBrim, hatTop, armPivot, figHalo);
    scene.add(starFigureGroup);

    // ----- Decorative Hanging Props That Physically Fall Off During Chaos! -----
    const fallingProps = [];
    const makeProp = (mesh, startX, startY, startZ, triggerDelay, spin) => {
      mesh.position.set(startX, startY, startZ);
      scene.add(mesh);
      fallingProps.push({
        mesh,
        start: new THREE.Vector3(startX, startY, startZ),
        vel: new THREE.Vector3(),
        spin,
        triggerDelay,
        dropped: false,
      });
    };

    // Golden 3D star ornament
    const starOrn = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), brassMat);
    makeProp(starOrn, -4.6, 3.45, -1.0, 0.25, new THREE.Vector3(3.2, 4.5, 2.8));

    // Red "EXIT" / "INTERVAL" plaque
    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.42, 0.1),
      new THREE.MeshStandardMaterial({ color: "#b5212c", emissive: "#5e0e14", emissiveIntensity: 0.8 })
    );
    makeProp(plaque, 4.9, 3.35, -1.1, 0.75, new THREE.Vector3(1.6, -2.1, 2.5));

    // Loose marquee globe bulb
    const looseBulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), bulbMat.clone());
    makeProp(looseBulb, -1.4, 3.7, -0.9, 1.15, new THREE.Vector3(4, 2, -3.5));

    // Tiny film canister
    const canister = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.14, 18), brassMat);
    canister.rotation.x = Math.PI / 2;
    makeProp(canister, 2.8, 3.55, -1.05, 1.55, new THREE.Vector3(-2.5, 3.8, 2.2));

    // ----- Sparks & Dust Particles -----
    const PARTICLE_COUNT = 160;
    const pPos = new Float32Array(PARTICLE_COUNT * 3);
    const pVel = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 11;
      pPos[i * 3 + 1] = Math.random() * 5 - 1.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 5;
      pVel.push({ x: (Math.random() - 0.5) * 0.25, y: 0.15 + Math.random() * 0.25, life: Math.random(), spark: false });
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: "#ffcf73",
      size: 0.11,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const spawnSparks = (originX, originY, originZ, amount = 34) => {
      let spawned = 0;
      for (let i = 0; i < PARTICLE_COUNT && spawned < amount; i++) {
        if (!pVel[i].spark || Math.random() < 0.35) {
          pPos[i * 3] = originX;
          pPos[i * 3 + 1] = originY;
          pPos[i * 3 + 2] = originZ;
          pVel[i].x = (Math.random() - 0.5) * 4.8;
          pVel[i].y = 1.6 + Math.random() * 4.2;
          pVel[i].z = (Math.random() - 0.5) * 2.8;
          pVel[i].life = 0.65 + Math.random() * 0.75;
          pVel[i].spark = true;
          spawned += 1;
        }
      }
      pGeo.attributes.position.needsUpdate = true;
    };

    // ----- Pointer Tracking & Raycasting for Interactive Flashlight + Whacking -----
    const pointerNdc = new THREE.Vector2(0, 0);
    const smoothPointer = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    let silhouetteFoundSent = false;

    const updatePointer = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
    };

    const onPointerMove = (e) => {
      updatePointer(e.clientX, e.clientY);
      const curPhase = propsRef.current.phase;
      if (curPhase === "dark" && !silhouetteFoundSent) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects([figTorso, figHead, hatBrim, body, reelTop], true);
        if (hits.length > 0) {
          silhouetteFoundSent = true;
          propsRef.current.onFindSilhouette?.();
        }
      }
    };

    const onPointerDown = (e) => {
      updatePointer(e.clientX, e.clientY);
      const curPhase = propsRef.current.phase;
      if (curPhase === "dark") {
        silhouetteFoundSent = true;
        propsRef.current.onFindSilhouette?.();
      } else if (curPhase === "repair") {
        propsRef.current.onWhackProjector?.();
      }
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);

    // ----- Resize Handling -----
    const ro = new ResizeObserver(() => {
      const w = container.clientWidth || 800;
      const h = Math.max(260, container.clientHeight || 480);
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    });
    ro.observe(container);

    // ----- Animation Loop -----
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let phaseStart = 0;
    let lastPhase = propsRef.current.phase;
    let lastBurstSeen = 0;
    let recoil = 0;
    let lastScreenPaint = 0;

    const tick = (now) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      const { phase: curPhase, whackCount: curWhacks, starName: curStar } = propsRef.current;

      if (curPhase !== lastPhase) {
        lastPhase = curPhase;
        phaseStart = elapsed;
        if (curPhase === "ready") {
          silhouetteFoundSent = false;
          fallingProps.forEach((fp) => {
            fp.dropped = false;
            fp.mesh.position.copy(fp.start);
            fp.mesh.rotation.set(0, 0, 0);
            fp.vel.set(0, 0, 0);
          });
        }
        if (curPhase === "chaos") {
          spawnSparks(-2.7, 0.9, 0.35, 48);
        }
        if (curPhase === "reveal") {
          spawnSparks(-2.2, 0.8, 0.35, 64);
          spawnSparks(1.8, 2.2, -1.6, 40);
        }
      }

      if (burstTriggerRef.current !== lastBurstSeen) {
        lastBurstSeen = burstTriggerRef.current;
        recoil = 1.0;
        spawnSparks(-2.45, 0.72, 0.45, 42);
      }

      recoil = Math.max(0, recoil - dt * 3.8);
      smoothPointer.lerp(pointerNdc, Math.min(1, dt * 8.5));
      const pElapsed = elapsed - phaseStart;

      // Update dynamic 3D screen texture (~20fps for crispness without hogging CPU)
      if (now - lastScreenPaint > 48) {
        lastScreenPaint = now;
        paintScreenCanvas(
          screenCtx,
          screenCanvas.width,
          screenCanvas.height,
          curPhase,
          elapsed,
          curWhacks,
          starImgRef.current,
          curStar
        );
        screenTexture.needsUpdate = true;
      }

      // Phase-specific lighting, reels, silhouette & camera choreography
      let reelSpeed = 0.65;
      let targetCamPos = new THREE.Vector3(0, 1.3, 9.5);
      let targetLook = new THREE.Vector3(0, 0.95, -0.8);

      if (curPhase === "ready") {
        ambient.intensity = 0.48;
        warmHouseLight.intensity = 22;
        revealGoldKey.intensity = 0;
        beamMat.opacity = 0.14;
        flashlight.intensity = 0;
        flashConeMat.opacity = 0;
        haloMat.opacity = 0;
        starFigureGroup.rotation.y = 0.38;
        armPivot.rotation.z = 0;
        bulbs.forEach((b) => {
          b.mat.emissiveIntensity = 1.3 + Math.sin(elapsed * 3.2 + b.seed) * 0.45;
        });
      } else if (curPhase === "frozen") {
        reelSpeed = 0.0;
        ambient.intensity = 0.32;
        warmHouseLight.intensity = 10;
        revealGoldKey.intensity = 0;
        beamMat.opacity = 0.05;
        flashlight.intensity = 0;
        flashConeMat.opacity = 0;
        haloMat.opacity = 0;
        targetCamPos.set(0.75, 1.15, 8.7);
        targetLook.set(0.9, 1.0, -1.6);
        bulbs.forEach((b) => {
          b.mat.emissiveIntensity = 0.35;
        });
      } else if (curPhase === "chaos") {
        reelSpeed = 16.5;
        const flicker = Math.sin(elapsed * 42) > -0.15 ? 1 : 0.12;
        ambient.intensity = 0.25 + flicker * 0.25;
        warmHouseLight.intensity = flicker * 26;
        revealGoldKey.intensity = 0;
        beamMat.opacity = 0.08 + flicker * 0.26;
        flashlight.intensity = 0;
        flashConeMat.opacity = 0;
        haloMat.opacity = 0.18 * flicker;
        if (Math.random() < 0.22) spawnSparks(-2.7 + (Math.random() - 0.5) * 0.7, 0.85, 0.35, 6);

        if (!prefersReduced) {
          targetCamPos.set(Math.sin(elapsed * 26) * 0.28, 1.25 + Math.cos(elapsed * 21) * 0.22, 8.85);
          targetLook.set(Math.sin(elapsed * 19) * 0.22, 0.9, -0.9);
          camera.rotation.z = Math.sin(elapsed * 18) * 0.035;
        }

        bulbs.forEach((b) => {
          const pop = Math.sin(elapsed * 28 + b.seed) > 0.1;
          b.mat.emissiveIntensity = pop ? 3.2 : 0.08;
        });

        // Drop decorative props sequentially!
        fallingProps.forEach((fp) => {
          if (!fp.dropped && pElapsed >= fp.triggerDelay) {
            fp.dropped = true;
            fp.vel.set((Math.random() - 0.5) * 1.4, 0.4, 0.75 + Math.random() * 0.6);
          }
        });
      } else if (curPhase === "dark" || curPhase === "repair") {
        reelSpeed = curPhase === "repair" ? 0.3 + curWhacks * 2.2 : 0;
        ambient.intensity = curPhase === "repair" ? 0.18 + curWhacks * 0.08 : 0.08;
        warmHouseLight.intensity = curPhase === "repair" && recoil > 0.2 ? 22 : 1.5;
        revealGoldKey.intensity = 0;
        beamMat.opacity = recoil > 0.15 ? 0.38 : 0.02 + curWhacks * 0.05;

        // Player-aimed 3D Flashlight!
        const aimX = smoothPointer.x * 4.8 - 0.9;
        const aimY = smoothPointer.y * 2.6 + 1.0;
        flashlightTarget.position.set(aimX, aimY, -0.6);
        flashlight.intensity = curPhase === "dark" ? 48 : 34;
        flashConeMat.opacity = curPhase === "dark" ? 0.12 : 0.08;
        flashCone.lookAt(flashlightTarget.position);

        // Silhouette mystery pose & arm whack animation
        starFigureGroup.rotation.y = 0.42;
        armPivot.rotation.z =
          curPhase === "repair"
            ? Math.sin(elapsed * 12) * 0.25 - recoil * 0.9
            : Math.sin(elapsed * 3.5) * 0.18;
        haloMat.opacity = curPhase === "repair" ? 0.16 + curWhacks * 0.12 : 0.08;

        targetCamPos.set(-1.35 + smoothPointer.x * 0.45, 1.15 + smoothPointer.y * 0.2, 7.6);
        targetLook.set(-1.75, 0.85, -0.5);

        bulbs.forEach((b) => {
          b.mat.emissiveIntensity = Math.sin(elapsed * 4 + b.seed) > 0.85 ? 0.7 : 0.04;
        });
      } else if (curPhase === "reveal") {
        reelSpeed = 2.6;
        ambient.intensity = 0.62;
        warmHouseLight.intensity = 28;
        revealGoldKey.intensity = 38;
        beamMat.opacity = 0.28 + Math.sin(elapsed * 4.5) * 0.04;
        flashlight.intensity = 0;
        flashConeMat.opacity = 0;
        // Silhouette dramatically turns around to face the crowd!
        starFigureGroup.rotation.y += (0 - starFigureGroup.rotation.y) * Math.min(1, dt * 6);
        armPivot.rotation.z = -0.85;
        haloMat.opacity = 0.55 + Math.sin(elapsed * 5) * 0.12;

        targetCamPos.set(0.55 + smoothPointer.x * 0.4, 1.35 + smoothPointer.y * 0.25, 9.2);
        targetLook.set(0.55, 1.0, -1.2);
        bulbs.forEach((b, i) => {
          b.mat.emissiveIntensity = 1.9 + Math.sin(elapsed * 7 - i * 0.45) * 0.65;
        });
      }

      // Spin reels + recoil shake projector (guaranteed upright!)
      reelTop.rotation.z -= dt * reelSpeed;
      reelRear.rotation.z -= dt * reelSpeed * 1.35;
      const shakeAmt = (curPhase === "chaos" ? 0.08 : 0) + recoil * 0.14;
      projectorGroup.position.x = -2.95 + (Math.random() - 0.5) * shakeAmt;
      projectorGroup.position.y = -0.35 + (Math.random() - 0.5) * shakeAmt * 0.7;
      projectorGroup.rotation.set(0, 0.42, (Math.random() - 0.5) * shakeAmt * 0.35);

      // Physics for falling props
      fallingProps.forEach((fp) => {
        if (!fp.dropped) return;
        fp.vel.y -= 9.8 * dt;
        fp.mesh.position.addScaledVector(fp.vel, dt);
        fp.mesh.rotation.x += fp.spin.x * dt;
        fp.mesh.rotation.y += fp.spin.y * dt;
        fp.mesh.rotation.z += fp.spin.z * dt;
        if (fp.mesh.position.y < -1.88) {
          fp.mesh.position.y = -1.88;
          fp.vel.y *= -0.36;
          fp.vel.x *= 0.78;
          fp.vel.z *= 0.78;
          fp.spin.multiplyScalar(0.84);
        }
      });

      // Update sparks & dust
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const pv = pVel[i];
        if (pv.spark) {
          pv.life -= dt;
          pv.y -= 8.4 * dt;
          pPos[i * 3] += pv.x * dt;
          pPos[i * 3 + 1] += pv.y * dt;
          pPos[i * 3 + 2] += (pv.z || 0) * dt;
          if (pv.life <= 0 || pPos[i * 3 + 1] < -2.1) {
            pv.spark = false;
            pPos[i * 3] = (Math.random() - 0.5) * 11;
            pPos[i * 3 + 1] = Math.random() * 5 - 1.5;
            pPos[i * 3 + 2] = (Math.random() - 0.5) * 5;
            pv.x = (Math.random() - 0.5) * 0.25;
            pv.y = 0.15 + Math.random() * 0.25;
          }
        } else {
          pPos[i * 3] += pv.x * dt;
          pPos[i * 3 + 1] += Math.sin(elapsed + i) * 0.08 * dt;
          if (pPos[i * 3] > 6) pPos[i * 3] = -6;
          if (pPos[i * 3] < -6) pPos[i * 3] = 6;
        }
      }
      pGeo.attributes.position.needsUpdate = true;

      // Damped camera move + playful dutch-tilt during chaos (applied after lookAt)
      camera.position.lerp(targetCamPos, Math.min(1, dt * (curPhase === "chaos" ? 12 : 4.2)));
      camera.lookAt(targetLook);
      if (curPhase === "chaos" && !prefersReduced) {
        camera.rotation.z += Math.sin(elapsed * 18) * 0.04;
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      screenTexture.dispose();
      pGeo.dispose();
      pMat.dispose();
      beamGeo.dispose();
      beamMat.dispose();
      flashConeGeo.dispose();
      flashConeMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onFallback]);

  return <div ref={mountRef} className="td-three-canvas" aria-hidden="true" />;
}
