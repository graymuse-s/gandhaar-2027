import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/** Procedural 35mm film-strip texture with crisp sprocket holes. */
function createFilmStripTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 64;
    const ctx = c.getContext("2d");

    ctx.fillStyle = "#160c0b";
    ctx.fillRect(0, 0, 256, 64);

    // Subtle celluloid frame bands
    for (let x = 0; x < 256; x += 64) {
        ctx.fillStyle = "rgba(242, 198, 112, 0.2)";
        ctx.fillRect(x + 6, 14, 52, 36);
        ctx.strokeStyle = "rgba(255, 224, 152, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 6, 14, 52, 36);

        // Top & bottom sprocket holes
        ctx.fillStyle = "#f2d492";
        for (let sx = x + 6; sx < x + 62; sx += 14) {
            ctx.fillRect(sx, 3, 7, 7);
            ctx.fillRect(sx, 54, 7, 7);
        }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(5, 1);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

/** Soft volumetric beam gradient texture for additive projector cone. */
function createBeamTexture() {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.0, "rgba(255, 244, 200, 0.92)");
    g.addColorStop(0.18, "rgba(255, 206, 112, 0.45)");
    g.addColorStop(0.6, "rgba(242, 168, 42, 0.14)");
    g.addColorStop(1.0, "rgba(242, 168, 42, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 256);
    const tex = new THREE.CanvasTexture(c);
    return tex;
}

/** Soft glowing circular particle sprite for dust motes & sparks. */
function createGlowSpriteTexture() {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    g.addColorStop(0, "rgba(255, 252, 232, 1)");
    g.addColorStop(0.35, "rgba(255, 210, 110, 0.72)");
    g.addColorStop(1, "rgba(255, 140, 24, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
}

/** Build a machined 3D vintage film reel with brass rim, spokes, and dynamic film coil. */
function buildFilmReel({ radius, brassMat, metalMat, darkMat, filmCoilMat }) {
    const root = new THREE.Group();
    const spin = new THREE.Group();
    root.add(spin);

    // Outer brass rim
    const rim = new THREE.Mesh(
        new THREE.TorusGeometry(radius, radius * 0.048, 12, 48),
        brassMat
    );
    rim.position.z = 0.08;
    spin.add(rim);

    const rimBack = rim.clone();
    rimBack.position.z = -0.08;
    spin.add(rimBack);

    // Back & front spoke plates
    [-0.075, 0.075].forEach((zOff) => {
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(radius * 0.18, radius * 0.96, 36),
            metalMat
        );
        ring.position.z = zOff;
        spin.add(ring);

        for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            const spoke = new THREE.Mesh(
                new THREE.BoxGeometry(radius * 0.085, radius * 0.78, 0.025),
                brassMat
            );
            spoke.position.set(
                Math.sin(a) * radius * 0.56,
                Math.cos(a) * radius * 0.56,
                zOff + (zOff > 0 ? 0.014 : -0.014)
            );
            spoke.rotation.z = -a;
            spin.add(spoke);

            // Recessed dark cutout windows between spokes
            const hole = new THREE.Mesh(
                new THREE.CylinderGeometry(radius * 0.17, radius * 0.17, 0.02, 18),
                darkMat
            );
            hole.rotation.x = Math.PI / 2;
            const ha = a + Math.PI / 6;
            hole.position.set(
                Math.sin(ha) * radius * 0.56,
                Math.cos(ha) * radius * 0.56,
                zOff + (zOff > 0 ? 0.008 : -0.008)
            );
            spin.add(hole);
        }
    });

    // Dynamic wound celluloid film roll in the middle (scales as visitor cranks!)
    const coil = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.8, radius * 0.8, 0.125, 36),
        filmCoilMat
    );
    coil.rotation.x = Math.PI / 2;
    spin.add(coil);

    // Center brass spindle hub
    const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.2, radius * 0.22, 0.26, 20),
        brassMat
    );
    hub.rotation.x = Math.PI / 2;
    spin.add(hub);

    const bolt = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.075, radius * 0.075, 0.31, 6),
        darkMat
    );
    bolt.rotation.x = Math.PI / 2;
    spin.add(bolt);

    return { root, spin, coil };
}

export default function ProjectorScene3D({
    simRef,
    phaseRef,
    revealSrc,
    crankHubElRef,
    onCrankHubScreenPos,
}) {
    const hostRef = useRef(null);
    const [webglFailed, setWebglFailed] = useState(false);

    useEffect(() => {
        const container = hostRef.current;
        if (!container) return undefined;

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({
                antialias: true,
                alpha: true,
                powerPreference: "high-performance",
            });
        } catch {
            const raf = window.requestAnimationFrame(() => setWebglFailed(true));
            return () => window.cancelAnimationFrame(raf);
        }

        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        let width = container.clientWidth || 800;
        let height = container.clientHeight || 520;
        renderer.setPixelRatio(dpr);
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.2;
        container.innerHTML = "";
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x140609, 0.058);

        const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
        camera.position.set(0.35, 1.05, 6.45);
        camera.lookAt(0.15, 0.48, 0);

        // ---------- Dramatic Cinema Booth Lighting ----------
        scene.add(new THREE.HemisphereLight(0xffe0a6, 0x240910, 0.55));

        const keyLight = new THREE.DirectionalLight(0xffcf7a, 2.2);
        keyLight.position.set(4.2, 5.2, 5.4);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xb82442, 1.55);
        rimLight.position.set(-5.0, 2.8, -2.5);
        scene.add(rimLight);

        const coolFill = new THREE.DirectionalLight(0x8bb2da, 1.45);
        coolFill.position.set(-3.2, 2.2, 5.2);
        scene.add(coolFill);

        const frontFill = new THREE.PointLight(0xffe1b5, 1.55, 10, 1.3);
        frontFill.position.set(0.15, 0.5, 4.1);
        scene.add(frontFill);

        const lensPoint = new THREE.PointLight(0xffd272, 3.2, 12, 1.5);
        lensPoint.position.set(1.9, 0.15, 0.35);
        scene.add(lensPoint);

        const overheatLight = new THREE.PointLight(0xff4016, 0, 7, 1.6);
        overheatLight.position.set(-0.35, 0.2, 0.95);
        scene.add(overheatLight);

        // ---------- Materials ----------
        const metalMat = new THREE.MeshStandardMaterial({
            color: 0x453632,
            metalness: 0.72,
            roughness: 0.34,
        });
        const darkMat = new THREE.MeshStandardMaterial({
            color: 0x12090a,
            metalness: 0.35,
            roughness: 0.72,
        });
        const brassMat = new THREE.MeshStandardMaterial({
            color: 0xe3a83e,
            metalness: 0.88,
            roughness: 0.24,
        });
        const filmCoilMat = new THREE.MeshStandardMaterial({
            color: 0x1a100f,
            metalness: 0.28,
            roughness: 0.58,
        });
        const knobMat = new THREE.MeshStandardMaterial({
            color: 0x9e1b32,
            metalness: 0.2,
            roughness: 0.28,
            emissive: 0x2b040c,
            emissiveIntensity: 0.7,
        });
        const ventGlowMat = new THREE.MeshBasicMaterial({ color: 0x1a0b09 });
        const lensCoreMat = new THREE.MeshStandardMaterial({
            color: 0xfff7dc,
            emissive: 0xffc754,
            emissiveIntensity: 1.6,
            roughness: 0.15,
            metalness: 0.08,
        });
        const tableMat = new THREE.MeshStandardMaterial({
            color: 0x230d12,
            metalness: 0.25,
            roughness: 0.5,
        });

        // ---------- Environment: Booth Table & Velvet Curtains ----------
        const table = new THREE.Mesh(new THREE.BoxGeometry(11, 0.35, 6), tableMat);
        table.position.set(0, -1.68, -0.2);
        scene.add(table);

        // Background subtle burgundy curtain folds
        const curtainGeo = new THREE.CylinderGeometry(0.45, 0.45, 8, 12);
        const curtainMat = new THREE.MeshStandardMaterial({
            color: 0x3b0c18,
            roughness: 0.88,
            metalness: 0.05,
        });
        for (let i = -7; i <= 7; i++) {
            const fold = new THREE.Mesh(curtainGeo, curtainMat);
            fold.position.set(i * 0.82, 1.4, -4.6 + Math.sin(i * 0.8) * 0.18);
            scene.add(fold);
        }

        // Background 3D cinema screen glowing behind projector
        const screenGroup = new THREE.Group();
        screenGroup.position.set(0, 0.95, -3.55);
        scene.add(screenGroup);

        const screenFrame = new THREE.Mesh(
            new THREE.BoxGeometry(6.8, 3.85, 0.12),
            darkMat
        );
        screenFrame.position.z = -0.06;
        screenGroup.add(screenFrame);

        const screenTrim = new THREE.Mesh(
            new THREE.BoxGeometry(6.95, 4.0, 0.06),
            brassMat
        );
        screenTrim.position.z = -0.1;
        screenGroup.add(screenTrim);

        const screenMat = new THREE.MeshBasicMaterial({
            color: 0x211114,
            transparent: true,
            opacity: 0.92,
        });
        const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(6.55, 3.62), screenMat);
        screenGroup.add(screenPlane);

        // Attempt cross-origin texture load for live 3D glimpses on the background screen
        let screenTex = null;
        if (revealSrc) {
            const loader = new THREE.TextureLoader();
            loader.setCrossOrigin("anonymous");
            loader.load(
                revealSrc,
                (tex) => {
                    tex.colorSpace = THREE.SRGBColorSpace;
                    screenTex = tex;
                    screenMat.map = tex;
                    screenMat.color.setHex(0x160a0d);
                    screenMat.needsUpdate = true;
                },
                undefined,
                () => {
                    // Graceful fallback if image host blocks CORS
                }
            );
        }

        // ---------- Hero 3D Vintage 35mm Projector ----------
        const projector = new THREE.Group();
        projector.position.set(-0.08, 0.05, 0.15);
        projector.rotation.y = -0.18;
        scene.add(projector);

        // Main gunmetal housing
        const body = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.38, 1.18), metalMat);
        body.position.set(0, 0.05, 0);
        projector.add(body);

        // Upper beveled cap
        const bodyCap = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 1.06), brassMat);
        bodyCap.position.set(0, 0.78, 0);
        projector.add(bodyCap);

        // Decorative brass front bezel & plate
        const frontPlate = new THREE.Mesh(
            new THREE.BoxGeometry(2.12, 1.14, 0.06),
            new THREE.MeshStandardMaterial({ color: 0x1c1415, metalness: 0.68, roughness: 0.42 })
        );
        frontPlate.position.set(0, 0.04, 0.6);
        projector.add(frontPlate);

        // Corner brass rivets
        [
            [-1.02, 0.56],
            [1.02, 0.56],
            [-1.02, -0.48],
            [1.02, -0.48],
        ].forEach(([rx, ry]) => {
            const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), brassMat);
            rivet.position.set(rx, ry, 0.635);
            projector.add(rivet);
        });

        // Glowing vent backdrop + metallic cooling louver slats
        const ventBack = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.74), ventGlowMat);
        ventBack.position.set(-0.56, 0.06, 0.632);
        projector.add(ventBack);
        for (let i = 0; i < 6; i++) {
            const slat = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.042, 0.055), metalMat);
            slat.position.set(-0.56, 0.36 - i * 0.125, 0.65);
            slat.rotation.x = 0.25;
            projector.add(slat);
        }

        // Pedestal base & sturdy cast-iron legs seated on the mahogany table
        const basePlate = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.16, 1.04), brassMat);
        basePlate.position.set(0, -0.72, 0);
        projector.add(basePlate);

        [
            [-0.58, -1.12, 0.26],
            [0.58, -1.12, -0.26],
        ].forEach(([lx, ly, tilt]) => {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.88, 0.22), metalMat);
            leg.position.set(lx, ly, 0);
            leg.rotation.z = tilt;
            projector.add(leg);
        });
        const footBar = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.12, 0.96), darkMat);
        footBar.position.set(0, -1.52, 0);
        projector.add(footBar);

        // Angled reel arms
        const armL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.48, 0.16), metalMat);
        armL.position.set(-0.76, 1.12, -0.18);
        armL.rotation.z = 0.48;
        projector.add(armL);

        const armR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.38, 0.16), metalMat);
        armR.position.set(0.72, 1.06, -0.18);
        armR.rotation.z = -0.44;
        projector.add(armR);

        // Two detailed 3D film reels
        const reelLeft = buildFilmReel({
            radius: 0.96,
            brassMat,
            metalMat,
            darkMat,
            filmCoilMat,
        });
        reelLeft.root.position.set(-1.12, 1.62, 0.04);
        projector.add(reelLeft.root);

        const reelRight = buildFilmReel({
            radius: 0.88,
            brassMat,
            metalMat,
            darkMat,
            filmCoilMat,
        });
        reelRight.root.position.set(1.06, 1.54, 0.04);
        projector.add(reelRight.root);

        // Traveling 35mm perforated film strip threaded through guide rollers
        const stripCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-1.35, 0.96, 0.12),
            new THREE.Vector3(-1.05, 0.56, 0.34),
            new THREE.Vector3(-0.32, 0.62, 0.45),
            new THREE.Vector3(0.45, 0.64, 0.42),
            new THREE.Vector3(1.02, 0.68, 0.28),
            new THREE.Vector3(1.18, 1.02, 0.12),
        ]);
        const stripTex = createFilmStripTexture();
        const stripMesh = new THREE.Mesh(
            new THREE.TubeGeometry(stripCurve, 44, 0.068, 6, false),
            new THREE.MeshStandardMaterial({
                map: stripTex,
                roughness: 0.45,
                metalness: 0.25,
            })
        );
        projector.add(stripMesh);

        // Multi-ring focusing lens barrel
        const barrel1 = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 0.58, 28), metalMat);
        barrel1.rotation.z = Math.PI / 2;
        barrel1.position.set(1.38, 0.1, 0.06);
        projector.add(barrel1);

        const barrelRing = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.51, 0.14, 28), brassMat);
        barrelRing.rotation.z = Math.PI / 2;
        barrelRing.position.set(1.68, 0.1, 0.06);
        projector.add(barrelRing);

        const barrelTip = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.48, 0.26, 28), metalMat);
        barrelTip.rotation.z = Math.PI / 2;
        barrelTip.position.set(1.86, 0.1, 0.06);
        projector.add(barrelTip);

        const lensGlass = new THREE.Mesh(
            new THREE.SphereGeometry(0.4, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
            lensCoreMat
        );
        lensGlass.rotation.z = -Math.PI / 2;
        lensGlass.position.set(1.82, 0.1, 0.06);
        projector.add(lensGlass);

        // ---------- Volumetric Projector Light Cone ----------
        const beamTex = createBeamTexture();
        const beamMat = new THREE.MeshBasicMaterial({
            map: beamTex,
            color: 0xffd170,
            transparent: true,
            opacity: 0.26,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
        });
        const beamCone = new THREE.Mesh(
            new THREE.ConeGeometry(1.95, 5.8, 32, 1, true),
            beamMat
        );
        beamCone.rotation.z = Math.PI / 2;
        beamCone.position.set(4.82, 0.1, 0.06);
        projector.add(beamCone);

        // ---------- Hero Interactive 3D Brass Crank Handle ----------
        const crankHub = new THREE.Group();
        crankHub.position.set(0.38, -0.1, 0.66);
        projector.add(crankHub);

        const hubDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.14, 24), brassMat);
        hubDisc.rotation.x = Math.PI / 2;
        crankHub.add(hubDisc);

        const crankArmGroup = new THREE.Group();
        crankHub.add(crankArmGroup);

        const crankBar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.64, 0.08), brassMat);
        crankBar.position.set(0, 0.3, 0.11);
        crankArmGroup.add(crankBar);

        const gripAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.22, 12), brassMat);
        gripAxle.rotation.x = Math.PI / 2;
        gripAxle.position.set(0, 0.58, 0.22);
        crankArmGroup.add(gripAxle);

        const gripKnob = new THREE.Mesh(new THREE.SphereGeometry(0.125, 20, 16), knobMat);
        gripKnob.scale.set(1, 1, 1.35);
        gripKnob.position.set(0, 0.58, 0.34);
        crankArmGroup.add(gripKnob);

        // Subtle inviting brass ring around the crank before first pull
        const inviteRingMat = new THREE.MeshBasicMaterial({
            color: 0xffc857,
            transparent: true,
            opacity: 0.72,
            side: THREE.DoubleSide,
        });
        const inviteRing = new THREE.Mesh(new THREE.RingGeometry(0.66, 0.72, 48), inviteRingMat);
        inviteRing.position.z = 0.08;
        crankHub.add(inviteRing);

        // ---------- 3D Floating Dust Motes ----------
        const spriteTex = createGlowSpriteTexture();
        const dustCount = 240;
        const dustPositions = new Float32Array(dustCount * 3);
        const dustSpeeds = new Float32Array(dustCount);
        for (let i = 0; i < dustCount; i++) {
            dustPositions[i * 3] = (Math.random() - 0.5) * 10;
            dustPositions[i * 3 + 1] = (Math.random() - 0.35) * 5.2;
            dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 6;
            dustSpeeds[i] = 0.25 + Math.random() * 0.65;
        }
        const dustGeo = new THREE.BufferGeometry();
        dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
        const dustMat = new THREE.PointsMaterial({
            map: spriteTex,
            color: 0xffe4a3,
            size: 0.095,
            transparent: true,
            opacity: 0.55,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });
        const dustPoints = new THREE.Points(dustGeo, dustMat);
        scene.add(dustPoints);

        // ---------- 3D Overheat Spark Burst ----------
        const sparkCount = 90;
        const sparkPos = new Float32Array(sparkCount * 3);
        const sparkVel = Array.from({ length: sparkCount }, () => new THREE.Vector3());
        const sparkLife = new Float32Array(sparkCount);
        const resetSpark = (i) => {
            sparkPos[i * 3] = -0.6 + (Math.random() - 0.5) * 0.9;
            sparkPos[i * 3 + 1] = 0.55 + Math.random() * 0.3;
            sparkPos[i * 3 + 2] = 0.55 + (Math.random() - 0.5) * 0.3;
            sparkVel[i].set(
                (Math.random() - 0.5) * 3.2,
                1.8 + Math.random() * 2.8,
                (Math.random() - 0.3) * 2.0
            );
            sparkLife[i] = 0.4 + Math.random() * 0.8;
        };
        for (let i = 0; i < sparkCount; i++) resetSpark(i);
        const sparkGeo = new THREE.BufferGeometry();
        sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
        const sparkMat = new THREE.PointsMaterial({
            map: spriteTex,
            color: 0xffa630,
            size: 0.16,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });
        const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
        scene.add(sparkPoints);

        // ---------- Pointer Parallax ----------
        const pointer = { x: 0, y: 0 };
        const onPointerMove = (ev) => {
            const rect = container.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
            pointer.y = ((ev.clientY - rect.top) / rect.height) * 2 - 1;
        };
        window.addEventListener("pointermove", onPointerMove, { passive: true });

        // ---------- Resize Handler ----------
        const onResize = () => {
            width = container.clientWidth || 800;
            height = container.clientHeight || 520;
            camera.aspect = width / height;
            // Pull back slightly on tall narrow mobile screens so the entire projector fits cleanly
            camera.fov = width < 520 ? 50 : 39;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height);
        };
        onResize();
        window.addEventListener("resize", onResize);

        // ---------- Main 3D Render Loop ----------
        const hubWorldPos = new THREE.Vector3();
        let rafId = null;
        let lastTime = performance.now();
        let elapsed = 0;
        let lastHubX = -1;
        let lastHubY = -1;

        const animate = (now) => {
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            elapsed += dt;

            const s = simRef.current;
            const p = phaseRef.current;
            const prog = s.progress || 0;

            // Crank arm rotation (gentle inviting sway while waiting!)
            if (p === "waiting" && !reduced) {
                crankArmGroup.rotation.z = Math.sin(elapsed * 2.1) * 0.24;
                inviteRing.visible = true;
                const ringScale = 0.88 + ((elapsed * 0.7) % 1) * 0.42;
                inviteRing.scale.set(ringScale, ringScale, 1);
                inviteRingMat.opacity = (1 - ((elapsed * 0.7) % 1)) * 0.75;
            } else {
                crankArmGroup.rotation.z = -s.angle;
                inviteRing.visible = false;
            }

            // Reels rotate at live crank speed & film coils physically transfer!
            reelLeft.spin.rotation.z = -s.angle * 0.92;
            reelRight.spin.rotation.z = -s.angle * 0.92 + 0.4;
            const leftScale = Math.max(0.42, 1.0 - prog * 0.44);
            const rightScale = 0.44 + prog * 0.52;
            reelLeft.coil.scale.set(leftScale, 1, leftScale);
            reelRight.coil.scale.set(rightScale, 1, rightScale);

            // Film strip sprocket scrolling
            stripTex.offset.x = -s.stripOffset * 0.012;

            // Dynamic beam, lens glow & cooling vent overheat heat
            const isOver = p === "overheating";
            const isJammed = p === "jammed";
            const flicker = reduced ? 1 : 0.9 + Math.sin(elapsed * 32) * 0.05 + Math.cos(elapsed * 19) * 0.05;

            const beamIntensity = isOver ? 0.56 : isJammed ? 0.34 : 0.2 + prog * 0.34;
            beamMat.opacity = beamIntensity * flicker;
            beamMat.color.setHex(isOver ? 0xff7733 : 0xffd170);
            lensPoint.intensity = (isOver ? 6.5 : 2.6 + prog * 3.4) * flicker;
            lensCoreMat.emissiveIntensity = isOver ? 3.2 : 1.3 + prog * 1.6;
            lensCoreMat.emissive.setHex(isOver ? 0xff6222 : 0xffc754);

            // Vent heat glow
            if (isOver || isJammed) {
                ventGlowMat.color.setRGB(1, 0.28 + Math.sin(elapsed * 28) * 0.14, 0.08);
                overheatLight.intensity = 4.2 + Math.sin(elapsed * 34) * 1.8;
            } else if (prog > 0.55) {
                const heat = (prog - 0.55) / 0.45;
                ventGlowMat.color.setRGB(0.2 + heat * 0.8, 0.06 + heat * 0.2, 0.04);
                overheatLight.intensity = heat * 1.9;
            } else {
                ventGlowMat.color.setHex(0x1a0b09);
                overheatLight.intensity = 0;
            }

            // Background 3D cinema screen progressive glimpses
            if (screenTex) {
                if (isOver) {
                    screenMat.color.setRGB(0.95, 0.58, 0.38);
                } else if (isJammed) {
                    const jf = Math.sin(elapsed * 45) > 0 ? 1 : 0.45;
                    screenMat.color.setRGB(jf, jf * 0.72, jf * 0.52);
                } else if (prog > 0.14) {
                    const vis = (prog - 0.14) / 0.86;
                    const pulse = 0.2 + Math.abs(Math.sin(elapsed * (3 + prog * 8))) * 0.42;
                    const g = Math.min(0.85, vis * pulse);
                    screenMat.color.setRGB(g * 1.1, g * 0.85, g * 0.6);
                } else {
                    screenMat.color.setHex(0x180b0d);
                }
            }

            // Projector physical shake / jam recoil
            if (isOver && !reduced) {
                projector.position.x = -0.08 + (Math.random() - 0.5) * 0.14;
                projector.position.y = 0.05 + (Math.random() - 0.5) * 0.12;
                projector.rotation.z = (Math.random() - 0.5) * 0.045;
            } else if (isJammed && !reduced) {
                projector.position.x = -0.08 + Math.sin(elapsed * 55) * 0.03;
                projector.position.y = 0.05;
                projector.rotation.z = -0.025;
            } else {
                projector.position.x += (-0.08 - projector.position.x) * 0.15;
                projector.position.y += (0.05 - projector.position.y) * 0.15;
                projector.rotation.z *= 0.85;
            }

            // Lively floating dust motes
            if (!reduced) {
                const posArr = dustGeo.attributes.position.array;
                const boost = 1 + prog * 2.2 + (isOver ? 4 : 0);
                for (let i = 0; i < dustCount; i++) {
                    posArr[i * 3 + 1] += dustSpeeds[i] * dt * 0.28 * boost;
                    posArr[i * 3] += Math.sin(elapsed * 0.6 + i) * dt * 0.08;
                    if (posArr[i * 3 + 1] > 3.2) {
                        posArr[i * 3 + 1] = -1.6;
                    }
                }
                dustGeo.attributes.position.needsUpdate = true;
            }

            // Overheat spark fountain
            if ((isOver || isJammed || prog > 0.8) && !reduced) {
                sparkMat.opacity = isOver ? 0.95 : isJammed ? 0.65 : (prog - 0.8) * 3.0;
                const sArr = sparkGeo.attributes.position.array;
                for (let i = 0; i < sparkCount; i++) {
                    sparkLife[i] -= dt * 1.4;
                    if (sparkLife[i] <= 0) {
                        resetSpark(i);
                    } else {
                        sparkVel[i].y -= 7.2 * dt;
                        sArr[i * 3] += sparkVel[i].x * dt;
                        sArr[i * 3 + 1] += sparkVel[i].y * dt;
                        sArr[i * 3 + 2] += sparkVel[i].z * dt;
                    }
                }
                sparkGeo.attributes.position.needsUpdate = true;
            } else {
                sparkMat.opacity = 0;
            }

            // Smooth camera breathing + pointer parallax + gentle push-in with crank progress
            const baseZ = (width < 520 ? 10.2 : 8.6) - prog * 0.65 - (isOver ? 0.35 : 0);
            const targetCamX = 0.25 + (reduced ? 0 : pointer.x * 0.42 + Math.sin(elapsed * 0.55) * 0.08);
            const targetCamY = 1.05 + (reduced ? 0 : -pointer.y * 0.22 + Math.cos(elapsed * 0.45) * 0.05);
            camera.position.x += (targetCamX - camera.position.x) * 0.06;
            camera.position.y += (targetCamY - camera.position.y) * 0.06;
            camera.position.z += (baseZ - camera.position.z) * 0.06;
            camera.lookAt(0.08, 0.72, 0);

            renderer.render(scene, camera);

            // Project the 3D crank hub to exact 2D screen coordinates so the drag target hugs it perfectly!
            crankHub.getWorldPosition(hubWorldPos);
            hubWorldPos.project(camera);
            const sx = (hubWorldPos.x * 0.5 + 0.5) * width;
            const sy = (-hubWorldPos.y * 0.5 + 0.5) * height;
            if (Math.abs(sx - lastHubX) > 0.5 || Math.abs(sy - lastHubY) > 0.5) {
                lastHubX = sx;
                lastHubY = sy;
                if (crankHubElRef?.current) {
                    crankHubElRef.current.style.left = `${sx.toFixed(1)}px`;
                    crankHubElRef.current.style.top = `${sy.toFixed(1)}px`;
                }
                onCrankHubScreenPos?.(sx, sy);
            }

            rafId = window.requestAnimationFrame(animate);
        };

        rafId = window.requestAnimationFrame(animate);

        return () => {
            if (rafId) window.cancelAnimationFrame(rafId);
            window.removeEventListener("pointermove", onPointerMove);
            window.removeEventListener("resize", onResize);
            scene.traverse((obj) => {
                if (obj.geometry) obj.geometry.dispose();
                if (obj.material) {
                    if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
                    else obj.material.dispose();
                }
            });
            stripTex.dispose();
            beamTex.dispose();
            spriteTex.dispose();
            if (screenTex) screenTex.dispose();
            renderer.dispose();
        };
    }, [simRef, phaseRef, revealSrc, crankHubElRef, onCrankHubScreenPos]);

    if (webglFailed) {
        return (
            <div className="pj-webgl-fallback" aria-hidden="true">
                <div className="pj-fallback-lens" />
            </div>
        );
    }

    return <div ref={hostRef} className="pj-three-host" />;
}
