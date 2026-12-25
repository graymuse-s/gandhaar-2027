import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { PAINT_LAYERS } from "./paintLayers";

const TEX_W = 512;
const TEX_H = 288;

/** Warm twilight Indian cinema street sky gradient. */
function createSkyTexture() {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 512;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0.0, "#120618");
    g.addColorStop(0.32, "#3c0f22");
    g.addColorStop(0.62, "#872420");
    g.addColorStop(0.84, "#c95b1e");
    g.addColorStop(1.0, "#2a100c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 512);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

/** Soft glowing circular sprite for 3D paint droplets & bokeh street dust. */
function createDotTexture() {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.55, "rgba(255,255,255,0.85)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
}

/** Build the initial primed hoarding surface with hand-drawn ink sketch outlines! */
function drawUnderdrawing(ctx, layerMap, edgeMap) {
    // Warm primed cotton hoarding canvas
    const g = ctx.createLinearGradient(0, 0, TEX_W, TEX_H);
    g.addColorStop(0, "#f5ebd2");
    g.addColorStop(0.5, "#ede0be");
    g.addColorStop(1, "#e5cf9f");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, TEX_W, TEX_H);

    // Subtle canvas weave
    ctx.fillStyle = "rgba(150, 114, 68, 0.06)";
    for (let y = 0; y < TEX_H; y += 6) ctx.fillRect(0, y, TEX_W, 2);

    // Faint paint-by-colour contour regions if source photo was sampled
    if (layerMap && edgeMap) {
        const img = ctx.getImageData(0, 0, TEX_W, TEX_H);
        const d = img.data;
        for (let i = 0; i < TEX_W * TEX_H; i++) {
            const p = i * 4;
            if (edgeMap[i]) {
                // Hand-drawn charcoal contour outline!
                d[p] = 74;
                d[p + 1] = 44;
                d[p + 2] = 36;
                d[p + 3] = 255;
            } else {
                // Very soft tinted chalk wash hinting which colour belongs there
                const rgb = PAINT_LAYERS[layerMap[i]].rgb;
                d[p] = Math.round(d[p] * 0.9 + rgb[0] * 0.1);
                d[p + 1] = Math.round(d[p + 1] * 0.9 + rgb[1] * 0.1);
                d[p + 2] = Math.round(d[p + 2] * 0.9 + rgb[2] * 0.1);
            }
        }
        ctx.putImageData(img, 0, 0);
    }

    // Painter's faint guide grid
    ctx.strokeStyle = "rgba(130, 78, 42, 0.14)";
    ctx.lineWidth = 1;
    ctx.setLineDash([8, 8]);
    for (let x = TEX_W / 4; x < TEX_W; x += TEX_W / 4) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, TEX_H);
        ctx.stroke();
    }
    for (let y = TEX_H / 3; y < TEX_H; y += TEX_H / 3) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(TEX_W, y);
        ctx.stroke();
    }
    ctx.setLineDash([]);
}

export default function HoardingScene3D({
    revealSrc,
    activeLayer,
    phaseRef,
    controllerRef,
    onStrokeProgress,
    onOutsideSplash,
}) {
    const hostRef = useRef(null);
    const activeLayerRef = useRef(activeLayer);
    useEffect(() => {
        activeLayerRef.current = activeLayer;
    }, [activeLayer]);

    const callbacksRef = useRef({ onStrokeProgress, onOutsideSplash });
    useEffect(() => {
        callbacksRef.current = { onStrokeProgress, onOutsideSplash };
    }, [onStrokeProgress, onOutsideSplash]);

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
        let width = container.clientWidth || 900;
        let height = container.clientHeight || 540;
        renderer.setPixelRatio(dpr);
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        container.innerHTML = "";
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x280d14, 0.032);

        const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
        camera.position.set(0, 0.25, 7.6);
        camera.lookAt(0, 0.08, 0);

        // ---------- Warm Twilight Lighting ----------
        scene.add(new THREE.HemisphereLight(0xffd89c, 0x2b0b12, 0.72));

        const keyLight = new THREE.DirectionalLight(0xffcf7a, 1.85);
        keyLight.position.set(4, 5, 6);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xd9384a, 1.2);
        rimLight.position.set(-5, 3, -3);
        scene.add(rimLight);

        // Warm footlights shining UP onto the billboard artwork
        [-2.2, 0, 2.2].forEach((lx) => {
            const spot = new THREE.PointLight(0xffbe55, 2.1, 7, 1.6);
            spot.position.set(lx, -1.65, 1.05);
            scene.add(spot);
        });

        // Sky backdrop plane
        const skyTex = createSkyTexture();
        const sky = new THREE.Mesh(
            new THREE.PlaneGeometry(34, 18),
            new THREE.MeshBasicMaterial({ map: skyTex, fog: false })
        );
        sky.position.set(0, 1.5, -9);
        scene.add(sky);

        // Silhouette cinema rooftop skyline far behind the hoarding
        const roofMat = new THREE.MeshBasicMaterial({ color: 0x18070b });
        [
            [-6.5, -2.5, 3.2, 4.2],
            [-3.8, -2.8, 2.6, 3.6],
            [4.8, -2.6, 3.4, 4.4],
            [7.2, -3.0, 2.4, 3.2],
        ].forEach(([bx, by, bw, bh]) => {
            const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.4), roofMat);
            b.position.set(bx, by, -5.2);
            scene.add(b);
        });

        // ---------- 3D Festoon String Lights swaying overhead ----------
        const festoonGroup = new THREE.Group();
        festoonGroup.position.set(0, 2.55, 0.6);
        scene.add(festoonGroup);
        const wireCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-6.2, 0.45, 0),
            new THREE.Vector3(-3.0, 0.05, 0.15),
            new THREE.Vector3(0, -0.1, 0.2),
            new THREE.Vector3(3.0, 0.05, 0.15),
            new THREE.Vector3(6.2, 0.45, 0),
        ]);
        festoonGroup.add(
            new THREE.Mesh(
                new THREE.TubeGeometry(wireCurve, 32, 0.025, 6, false),
                new THREE.MeshBasicMaterial({ color: 0x160a08 })
            )
        );
        const bulbs = [];
        for (let i = 1; i <= 11; i++) {
            const pt = wireCurve.getPoint(i / 12);
            const bMat = new THREE.MeshBasicMaterial({ color: 0xffdf80 });
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), bMat);
            bulb.position.set(pt.x, pt.y - 0.12, pt.z);
            festoonGroup.add(bulb);
            bulbs.push(bMat);
        }

        // ---------- Live 4-Color Paint-By-Number Canvas ----------
        const paintCanvas = document.createElement("canvas");
        paintCanvas.width = TEX_W;
        paintCanvas.height = TEX_H;
        const pctx = paintCanvas.getContext("2d", { willReadFrequently: true });

        const paintTex = new THREE.CanvasTexture(paintCanvas);
        paintTex.colorSpace = THREE.SRGBColorSpace;
        paintTex.minFilter = THREE.LinearFilter;

        // Layer classification maps sampled from actual revealSrc photograph
        let layerMap = null;
        let edgeMap = null;
        let totalPerLayer = [1, 1, 1, 1];
        let paintedMask = new Uint8Array(TEX_W * TEX_H); // bitmask of painted pixels per layer
        let paintedCount = [0, 0, 0, 0];
        let sourceImg = null;
        let realPhotoTex = null;

        drawUnderdrawing(pctx, null, null);
        paintTex.needsUpdate = true;

        // ---------- Hero 3D Billboard Hoarding Group ----------
        const hoardingGroup = new THREE.Group();
        hoardingGroup.position.set(0, 0.12, 0);
        scene.add(hoardingGroup);

        const boardW = 5.6;
        const boardH = 3.15;

        // Wooden backing plank frame
        const frameMat = new THREE.MeshStandardMaterial({
            color: 0x3b1f12,
            roughness: 0.72,
            metalness: 0.15,
        });
        const backing = new THREE.Mesh(
            new THREE.BoxGeometry(boardW + 0.34, boardH + 0.34, 0.22),
            frameMat
        );
        backing.position.z = -0.12;
        hoardingGroup.add(backing);

        // Front artwork plane (interactive raycast target!)
        const artMat = new THREE.MeshStandardMaterial({
            map: paintTex,
            roughness: 0.42,
            metalness: 0.06,
        });
        const artPlane = new THREE.Mesh(new THREE.PlaneGeometry(boardW, boardH), artMat);
        artPlane.position.z = 0.01;
        hoardingGroup.add(artPlane);

        // Crisp high-res reveal photo mounted on the BACK of the billboard (3D flip reveal!)
        // MeshBasicMaterial keeps the unveiled photograph true-to-color and vibrant!
        const backPhotoMat = new THREE.MeshBasicMaterial({
            color: 0x1a0c0e,
        });
        const backPhotoPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(boardW, boardH),
            backPhotoMat
        );
        backPhotoPlane.position.z = -0.24;
        backPhotoPlane.rotation.y = Math.PI;
        hoardingGroup.add(backPhotoPlane);

        // Marigold inner trim molding
        const trimMat = new THREE.MeshStandardMaterial({
            color: 0xf2b01e,
            metalness: 0.7,
            roughness: 0.3,
        });
        [
            [0, boardH / 2 + 0.05, boardW + 0.2, 0.1],
            [0, -boardH / 2 - 0.05, boardW + 0.2, 0.1],
            [-boardW / 2 - 0.05, 0, 0.1, boardH + 0.2],
            [boardW / 2 + 0.05, 0, 0.1, boardH + 0.2],
        ].forEach(([tx, ty, tw, th]) => {
            const bar = new THREE.Mesh(new THREE.BoxGeometry(tw, th, 0.08), trimMat);
            bar.position.set(tx, ty, 0.03);
            hoardingGroup.add(bar);
        });

        // 3D Bamboo Scaffolding Poles & Jute Rope Lashings
        const bambooMat = new THREE.MeshStandardMaterial({
            color: 0xb88948,
            roughness: 0.62,
            metalness: 0.08,
        });
        const ropeMat = new THREE.MeshStandardMaterial({
            color: 0x5c3618,
            roughness: 0.9,
        });
        [-boardW / 2 - 0.28, boardW / 2 + 0.28].forEach((bx) => {
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 4.4, 12), bambooMat);
            pole.position.set(bx, -0.35, 0.14);
            hoardingGroup.add(pole);

            // Rope tie knots
            [-boardH / 2 - 0.12, boardH / 2 + 0.12].forEach((ky) => {
                const knot = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 16), ropeMat);
                knot.position.set(bx, ky, 0.14);
                knot.rotation.x = Math.PI / 2;
                hoardingGroup.add(knot);
            });
        });

        // Cross horizontal bamboo rails + scaffolding plank
        [boardH / 2 + 0.14, -boardH / 2 - 0.14].forEach((by) => {
            const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, boardW + 1.15, 12), bambooMat);
            rail.rotation.z = Math.PI / 2;
            rail.position.set(0, by, 0.16);
            hoardingGroup.add(rail);
        });

        const plank = new THREE.Mesh(new THREE.BoxGeometry(boardW + 1.1, 0.14, 0.72), frameMat);
        plank.position.set(0, -boardH / 2 - 0.28, 0.36);
        hoardingGroup.add(plank);

        // 4 Real 3D Open Paint Buckets sitting on the scaffolding plank!
        const bucketMeshes = [];
        const tinMat = new THREE.MeshStandardMaterial({ color: 0xbcb5a8, metalness: 0.72, roughness: 0.35 });
        PAINT_LAYERS.forEach((layer, i) => {
            const bg = new THREE.Group();
            const x = -1.75 + i * 1.16;
            bg.position.set(x, -boardH / 2 - 0.03, 0.42);
            const tin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.19, 0.36, 18), tinMat);
            bg.add(tin);
            const paintTop = new THREE.Mesh(
                new THREE.CylinderGeometry(0.2, 0.2, 0.04, 18),
                new THREE.MeshStandardMaterial({
                    color: layer.hex,
                    emissive: layer.hex,
                    emissiveIntensity: 0.2,
                    roughness: 0.22,
                })
            );
            paintTop.position.y = 0.17;
            bg.add(paintTop);
            hoardingGroup.add(bg);
            bucketMeshes.push({ group: bg, paintTop, baseY: bg.position.y });
        });

        // ---------- 3D Flying Paint Droplet Physics System ----------
        const dropletCount = 140;
        const dropGeo = new THREE.BufferGeometry();
        const dropPos = new Float32Array(dropletCount * 3);
        const dropCol = new Float32Array(dropletCount * 3);
        const dropVel = Array.from({ length: dropletCount }, () => new THREE.Vector3());
        const dropLife = new Float32Array(dropletCount);
        for (let i = 0; i < dropletCount; i++) {
            dropPos[i * 3 + 1] = -999;
        }
        dropGeo.setAttribute("position", new THREE.BufferAttribute(dropPos, 3));
        dropGeo.setAttribute("color", new THREE.BufferAttribute(dropCol, 3));
        const dotTex = createDotTexture();
        const dropMat = new THREE.PointsMaterial({
            map: dotTex,
            size: 0.24,
            vertexColors: true,
            transparent: true,
            opacity: 0.95,
            depthWrite: false,
        });
        const droplets = new THREE.Points(dropGeo, dropMat);
        scene.add(droplets);

        let dropCursor = 0;
        const spawnSplash = (worldPt, hex, count = 12, power = 1) => {
            if (reduced) return;
            const c = new THREE.Color(hex);
            for (let k = 0; k < count; k++) {
                const i = dropCursor % dropletCount;
                dropCursor += 1;
                dropPos[i * 3] = worldPt.x + (Math.random() - 0.5) * 0.22;
                dropPos[i * 3 + 1] = worldPt.y + (Math.random() - 0.5) * 0.22;
                dropPos[i * 3 + 2] = worldPt.z + 0.12;
                dropCol[i * 3] = c.r;
                dropCol[i * 3 + 1] = c.g;
                dropCol[i * 3 + 2] = c.b;
                dropVel[i].set(
                    (Math.random() - 0.5) * 3.8 * power,
                    (1.2 + Math.random() * 2.8) * power,
                    (0.8 + Math.random() * 2.4) * power
                );
                dropLife[i] = 0.45 + Math.random() * 0.55;
            }
            dropGeo.attributes.position.needsUpdate = true;
            dropGeo.attributes.color.needsUpdate = true;
        };

        // ---------- Sample Actual Star Photograph into 4 Posterized Paint Layers ----------
        const loadAndSampleSource = () => {
            if (!revealSrc) return;
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => {
                sourceImg = img;
                // Put crisp real photo onto the back side of the 3D billboard!
                const rTex = new THREE.Texture(img);
                rTex.colorSpace = THREE.SRGBColorSpace;
                rTex.needsUpdate = true;
                realPhotoTex = rTex;
                backPhotoMat.map = rTex;
                backPhotoMat.color.setHex(0xffffff);
                backPhotoMat.needsUpdate = true;

                try {
                    const off = document.createElement("canvas");
                    off.width = TEX_W;
                    off.height = TEX_H;
                    const octx = off.getContext("2d", { willReadFrequently: true });
                    // Cover-crop focal region slightly upper-center
                    const imgAsp = img.naturalWidth / img.naturalHeight;
                    const boxAsp = TEX_W / TEX_H;
                    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
                    if (imgAsp > boxAsp) {
                        sw = img.naturalHeight * boxAsp;
                        sx = (img.naturalWidth - sw) * 0.5;
                    } else {
                        sh = img.naturalWidth / boxAsp;
                        sy = (img.naturalHeight - sh) * 0.25;
                    }
                    octx.drawImage(img, sx, sy, sw, sh, 0, 0, TEX_W, TEX_H);
                    const data = octx.getImageData(0, 0, TEX_W, TEX_H).data;

                    const lum = new Float32Array(TEX_W * TEX_H);
                    const sampleBins = new Uint32Array(256);
                    for (let i = 0; i < TEX_W * TEX_H; i++) {
                        const r = data[i * 4] / 255;
                        const g = data[i * 4 + 1] / 255;
                        const b = data[i * 4 + 2] / 255;
                        const l = Math.min(0.999, 0.299 * r + 0.587 * g + 0.114 * b);
                        lum[i] = l;
                        sampleBins[Math.floor(l * 255)] += 1;
                    }
                    // Adaptive quantile thresholds so ANY dark or bright photo builds 4 balanced pop-art layers!
                    const totalPx = TEX_W * TEX_H;
                    const quantiles = [0.28, 0.56, 0.8];
                    const cutoffs = [0.25, 0.5, 0.75];
                    let acc = 0;
                    let qi = 0;
                    for (let b = 0; b < 256 && qi < 3; b++) {
                        acc += sampleBins[b];
                        if (acc / totalPx >= quantiles[qi]) {
                            cutoffs[qi] = b / 255;
                            qi += 1;
                        }
                    }

                    const lMap = new Uint8Array(TEX_W * TEX_H);
                    const counts = [0, 0, 0, 0];
                    for (let i = 0; i < totalPx; i++) {
                        const l = lum[i];
                        let band = 0;
                        if (l >= cutoffs[2]) band = 3;
                        else if (l >= cutoffs[1]) band = 2;
                        else if (l >= cutoffs[0]) band = 1;
                        lMap[i] = band;
                        counts[band] += 1;
                    }

                    // Simple crisp edge detector for authentic charcoal contour sketch
                    const eMap = new Uint8Array(TEX_W * TEX_H);
                    for (let y = 1; y < TEX_H - 1; y++) {
                        for (let x = 1; x < TEX_W - 1; x++) {
                            const idx = y * TEX_W + x;
                            if (lMap[idx] !== lMap[idx + 1] || lMap[idx] !== lMap[idx + TEX_W]) {
                                eMap[idx] = 1;
                            }
                        }
                    }

                    layerMap = lMap;
                    edgeMap = eMap;
                    totalPerLayer = counts.map((c) => Math.max(1, c));

                    // Only redraw underdrawing if visitor hasn't started painting yet
                    if (paintedCount.every((c) => c === 0)) {
                        drawUnderdrawing(pctx, layerMap, edgeMap);
                        paintTex.needsUpdate = true;
                    }
                } catch {
                    // Graceful fallback if CORS prevents reading pixels
                    layerMap = null;
                    edgeMap = null;
                }
            };
            img.src = revealSrc;
        };
        loadAndSampleSource();

        // ---------- Real Paint-By-Colour Stamp Routine ----------
        const emitProgress = () => {
            const pcts = PAINT_LAYERS.map((_, i) =>
                Math.min(100, Math.round((paintedCount[i] / totalPerLayer[i]) * 100))
            );
            callbacksRef.current.onStrokeProgress?.(pcts);
        };

        const fillEntireLayer = (layerId) => {
            const layer = PAINT_LAYERS[layerId];
            if (!layer) return;
            const img = pctx.getImageData(0, 0, TEX_W, TEX_H);
            const d = img.data;
            const rgb = layer.rgb;
            if (layerMap) {
                for (let i = 0; i < TEX_W * TEX_H; i++) {
                    if (layerMap[i] === layerId) {
                        const p = i * 4;
                        // Subtle hand-painted brushstroke grain
                        const grain = ((i * 13) % 11) - 5;
                        d[p] = Math.max(0, Math.min(255, rgb[0] + grain));
                        d[p + 1] = Math.max(0, Math.min(255, rgb[1] + grain));
                        d[p + 2] = Math.max(0, Math.min(255, rgb[2] + grain));
                        d[p + 3] = 255;
                        paintedMask[i] = paintedMask[i] | (1 << layerId);
                    }
                }
            } else if (sourceImg) {
                pctx.drawImage(sourceImg, 0, 0, TEX_W, TEX_H);
            }
            pctx.putImageData(img, 0, 0);
            paintTex.needsUpdate = true;
            paintedCount[layerId] = totalPerLayer[layerId];

            // Big celebratory 3D splash right off the matching bucket!
            const bm = bucketMeshes[layerId];
            const wp = new THREE.Vector3();
            bm.group.getWorldPosition(wp);
            spawnSplash(wp, layer.hex, 28, 1.35);
            emitProgress();
        };

        const stampPaintAtUV = (u, v, layerId, worldPt = null, radiusPx = 56) => {
            const layer = PAINT_LAYERS[layerId];
            if (!layer) return;
            const cx = Math.floor(u * TEX_W);
            const cy = Math.floor((1 - v) * TEX_H);
            const x0 = Math.max(0, cx - radiusPx);
            const y0 = Math.max(0, cy - radiusPx);
            const x1 = Math.min(TEX_W - 1, cx + radiusPx);
            const y1 = Math.min(TEX_H - 1, cy + radiusPx);
            const w = x1 - x0 + 1;
            const h = y1 - y0 + 1;
            if (w <= 0 || h <= 0) return;

            const img = pctx.getImageData(x0, y0, w, h);
            const d = img.data;
            const rgb = layer.rgb;
            const r2 = radiusPx * radiusPx;
            const bit = 1 << layerId;

            if (layerMap) {
                for (let py = y0; py <= y1; py++) {
                    for (let px = x0; px <= x1; px++) {
                        const dx = px - cx;
                        const dy = py - cy;
                        if (dx * dx + dy * dy > r2) continue;
                        const idx = py * TEX_W + px;
                        const local = ((py - y0) * w + (px - x0)) * 4;
                        if (layerMap[idx] === layerId) {
                            if (!(paintedMask[idx] & bit)) {
                                paintedMask[idx] |= bit;
                                paintedCount[layerId] += 1;
                            }
                            const grain = ((px * 7 + py * 13) % 13) - 6;
                            d[local] = Math.max(0, Math.min(255, rgb[0] + grain));
                            d[local + 1] = Math.max(0, Math.min(255, rgb[1] + grain));
                            d[local + 2] = Math.max(0, Math.min(255, rgb[2] + grain));
                            d[local + 3] = 255;
                        }
                    }
                }
                pctx.putImageData(img, x0, y0);
            } else {
                // Fallback paint tinting when image host blocks pixel reads
                pctx.fillStyle = layer.hex;
                pctx.globalAlpha = 0.6;
                pctx.beginPath();
                pctx.arc(cx, cy, radiusPx * 0.7, 0, Math.PI * 2);
                pctx.fill();
                pctx.globalAlpha = 1;
                paintedCount[layerId] = Math.min(totalPerLayer[layerId], paintedCount[layerId] + 120);
            }

            paintTex.needsUpdate = true;
            if (worldPt) {
                spawnSplash(worldPt, layer.hex, 7, 0.85);
            }
            emitProgress();
        };

        // Expose imperatively to TheatreRevealPage buttons (Splat Bomb, Fill Layer, Reset, Instant Reveal)
        if (controllerRef) {
            controllerRef.current = {
                splashLayer: (layerId) => fillEntireLayer(layerId),
                splatBomb: (layerId) => {
                    for (let k = 0; k < 4; k++) {
                        const u = 0.16 + Math.random() * 0.68;
                        const v = 0.16 + Math.random() * 0.68;
                        const wp = new THREE.Vector3((u - 0.5) * boardW, (v - 0.5) * boardH, 0.15);
                        stampPaintAtUV(u, v, layerId, wp, 68);
                    }
                },
                burstAllColors: () => {
                    PAINT_LAYERS.forEach((l, i) => {
                        spawnSplash(new THREE.Vector3(-1.8 + i * 1.2, 0.2, 0.6), l.hex, 30, 1.8);
                    });
                },
                revealNow: () => {
                    PAINT_LAYERS.forEach((_, i) => fillEntireLayer(i));
                },
                reset: () => {
                    paintedMask = new Uint8Array(TEX_W * TEX_H);
                    paintedCount = [0, 0, 0, 0];
                    hoardingGroup.rotation.set(0, 0, 0);
                    drawUnderdrawing(pctx, layerMap, edgeMap);
                    paintTex.needsUpdate = true;
                    emitProgress();
                },
            };
        }

        // ---------- Interactive 3D Raycasting (Drag or Click Directly on Billboard!) ----------
        const raycaster = new THREE.Raycaster();
        const ndc = new THREE.Vector2();
        let isPainting = false;
        const pointerParallax = { x: 0, y: 0 };

        const updateNDC = (ev) => {
            const rect = renderer.domElement.getBoundingClientRect();
            ndc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
            ndc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
            pointerParallax.x = ndc.x;
            pointerParallax.y = ndc.y;
        };

        const raycastPaint = (ev, isClickOutsideCheck = false) => {
            if (phaseRef.current !== "painting") return;
            updateNDC(ev);
            raycaster.setFromCamera(ndc, camera);
            const hits = raycaster.intersectObject(artPlane);
            if (hits.length > 0 && hits[0].uv) {
                stampPaintAtUV(hits[0].uv.x, hits[0].uv.y, activeLayerRef.current, hits[0].point, 62);
            } else if (isClickOutsideCheck) {
                const missPt = new THREE.Vector3();
                raycaster.ray.at(6.5, missPt);
                spawnSplash(missPt, PAINT_LAYERS[activeLayerRef.current].hex, 14, 1.1);
                callbacksRef.current.onOutsideSplash?.();
            }
        };

        const onDown = (ev) => {
            if (phaseRef.current !== "painting") return;
            if (ev.pointerType === "mouse" && ev.button !== 0) return;
            isPainting = true;
            raycastPaint(ev, true);
        };
        const onMove = (ev) => {
            updateNDC(ev);
            if (isPainting && phaseRef.current === "painting") {
                raycastPaint(ev, false);
            }
        };
        const onUp = () => {
            isPainting = false;
        };

        renderer.domElement.addEventListener("pointerdown", onDown);
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);

        const onResize = () => {
            width = container.clientWidth || 900;
            height = container.clientHeight || 540;
            camera.aspect = width / height;
            camera.fov = width < 520 ? 54 : 42;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height);
        };
        onResize();
        window.addEventListener("resize", onResize);

        // ---------- Main 3D Render Loop ----------
        let rafId = null;
        let last = performance.now();
        let elapsed = 0;
        let flipRot = 0;

        const animate = (now) => {
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            elapsed += dt;

            const p = phaseRef.current;

            // Gentle swaying festoon lights
            if (!reduced) {
                festoonGroup.rotation.z = Math.sin(elapsed * 0.9) * 0.015;
                bulbs.forEach((b, i) => {
                    const pulse = 0.72 + Math.sin(elapsed * 3.5 + i * 0.8) * 0.28;
                    b.color.setRGB(1 * pulse, 0.86 * pulse, 0.45 * pulse);
                });
            }

            // Highlight active 3D paint bucket on the scaffolding plank
            bucketMeshes.forEach((bm, i) => {
                const isAct = i === activeLayerRef.current && p === "painting";
                const ty = bm.baseY + (isAct ? 0.14 + Math.sin(elapsed * 4) * 0.03 : 0);
                bm.group.position.y += (ty - bm.group.position.y) * 0.15;
                bm.paintTop.material.emissiveIntensity = isAct ? 0.65 : 0.16;
            });

            // Phase choreography: frantic shake -> 3D flip unveiling real photo!
            if (p === "frantic" && !reduced) {
                hoardingGroup.rotation.z = Math.sin(elapsed * 38) * 0.045;
                hoardingGroup.position.x = Math.sin(elapsed * 44) * 0.12;
                flipRot = 0;
            } else if (p === "revealed") {
                hoardingGroup.position.x += (0 - hoardingGroup.position.x) * 0.14;
                hoardingGroup.rotation.z *= 0.86;
                // Flip billboard 180deg smoothly to show the crisp high-resolution actual photograph!
                flipRot += (Math.PI - flipRot) * (reduced ? 1 : 0.09);
                hoardingGroup.rotation.y = flipRot;
            } else {
                hoardingGroup.position.x += (0 - hoardingGroup.position.x) * 0.14;
                hoardingGroup.rotation.z *= 0.86;
                flipRot += (0 - flipRot) * 0.12;
                hoardingGroup.rotation.y = flipRot;
            }

            // Simulate flying 3D paint droplets with gravity
            let anyMoved = false;
            for (let i = 0; i < dropletCount; i++) {
                if (dropLife[i] > 0) {
                    dropLife[i] -= dt;
                    dropVel[i].y -= 6.8 * dt;
                    dropPos[i * 3] += dropVel[i].x * dt;
                    dropPos[i * 3 + 1] += dropVel[i].y * dt;
                    dropPos[i * 3 + 2] += dropVel[i].z * dt;
                    if (dropLife[i] <= 0) dropPos[i * 3 + 1] = -999;
                    anyMoved = true;
                }
            }
            if (anyMoved) dropGeo.attributes.position.needsUpdate = true;

            // Smooth 3D camera parallax & gentle zoom during reveal
            const baseZ = width < 520 ? 12.6 : p === "revealed" ? 6.4 : 7.8;
            const targetX = reduced ? 0 : pointerParallax.x * 0.65;
            const targetY = 0.25 + (reduced ? 0 : -pointerParallax.y * 0.28);
            camera.position.x += (targetX - camera.position.x) * 0.06;
            camera.position.y += (targetY - camera.position.y) * 0.06;
            camera.position.z += (baseZ - camera.position.z) * 0.06;
            camera.lookAt(0, 0.05, 0);

            renderer.render(scene, camera);
            rafId = window.requestAnimationFrame(animate);
        };

        rafId = window.requestAnimationFrame(animate);

        return () => {
            if (rafId) window.cancelAnimationFrame(rafId);
            renderer.domElement.removeEventListener("pointerdown", onDown);
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
            window.removeEventListener("pointercancel", onUp);
            window.removeEventListener("resize", onResize);
            scene.traverse((obj) => {
                if (obj.geometry) obj.geometry.dispose();
                if (obj.material) {
                    if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
                    else obj.material.dispose();
                }
            });
            skyTex.dispose();
            paintTex.dispose();
            dotTex.dispose();
            if (realPhotoTex) realPhotoTex.dispose();
            renderer.dispose();
        };
    }, [revealSrc, phaseRef, controllerRef]);

    if (webglFailed) {
        return <div className="hp3-fallback" aria-hidden="true" />;
    }

    return <div ref={hostRef} className="hp3-three-host" />;
}
