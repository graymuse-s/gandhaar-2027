import * as THREE from "three";

/* =========================================================
   GANDHAAR CINEMATIC CITY
   Rooftop → Descent → Five connected streets
   Four turns → Four-corner illuminated intersections
   ========================================================= */

// 1. SCENE AND RENDERER

const stage = document.getElementById("stage");
const fade = document.getElementById("fade");

if (!stage || !fade) {
  throw new Error("Missing #stage or #fade in index.html");
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080d17);
scene.fog = new THREE.FogExp2(0x111723, 0.0045);

const camera = new THREE.PerspectiveCamera(
  70,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: false,
  powerPreference: "high-performance"
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

stage.insertBefore(renderer.domElement, fade);

// 2. LIGHTING

scene.add(new THREE.HemisphereLight(0x91a4c3, 0x15151c, 1.15));
scene.add(new THREE.AmbientLight(0x8191a9, 0.4));

const moonLight = new THREE.DirectionalLight(0x9db8d7, 1.1);
moonLight.position.set(-35, 65, 30);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(1024, 1024);
moonLight.shadow.camera.left = -65;
moonLight.shadow.camera.right = 65;
moonLight.shadow.camera.top = 75;
moonLight.shadow.camera.bottom = -75;
moonLight.shadow.camera.near = 1;
moonLight.shadow.camera.far = 180;
moonLight.shadow.bias = -0.00025;
scene.add(moonLight);

const horizonLight = new THREE.PointLight(0xffa86c, 22, 165, 1.8);
horizonLight.position.set(0, 18, -390);
scene.add(horizonLight);

// 3. HELPERS

let seed = 2187;

function random() {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
}

function range(min, max) {
  return min + (max - min) * random();
}

function choose(array) {
  return array[Math.floor(random() * array.length)];
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function smooth(value) {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}

const geometryCache = new Map();

function boxGeometry(w, h, d) {
  const key = `${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}`;

  if (!geometryCache.has(key)) {
    geometryCache.set(key, new THREE.BoxGeometry(w, h, d));
  }

  return geometryCache.get(key);
}

function addBox(parent, w, h, d, material, position, castShadow = true) {
  const mesh = new THREE.Mesh(boxGeometry(w, h, d), material);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addGround(parent, width, length, material, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, length),
    material
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// 4. MATERIALS

const wallColors = [
  0x252d39, 0x30323a, 0x34353a, 0x3b4148, 0x292e38, 0x414047
];

const trimMaterial = new THREE.MeshStandardMaterial({
  color: 0x55525a, roughness: 0.78, metalness: 0.28
});

const darkMetal = new THREE.MeshStandardMaterial({
  color: 0x111720, roughness: 0.55, metalness: 0.62
});

const roadMaterial = new THREE.MeshPhysicalMaterial({
  color: 0x111923,
  roughness: 0.30,
  metalness: 0.42,
  clearcoat: 0.45,
  clearcoatRoughness: 0.35
});

const sidewalkMaterial = new THREE.MeshStandardMaterial({
  color: 0x53535a, roughness: 0.93
});

const laneMaterial = new THREE.MeshStandardMaterial({
  color: 0xb0a58d,
  roughness: 0.9,
  emissive: 0x292116,
  emissiveIntensity: 0.12
});

const darkWindowMaterial = new THREE.MeshStandardMaterial({
  color: 0x101a27, roughness: 0.55, metalness: 0.22
});

const windowMaterials = [
  new THREE.MeshStandardMaterial({
    color: 0x283b50, emissive: 0x426084, emissiveIntensity: 0.32
  }),
  new THREE.MeshStandardMaterial({
    color: 0x59432f, emissive: 0xffb96f, emissiveIntensity: 0.75
  }),
  new THREE.MeshStandardMaterial({
    color: 0x303f4c, emissive: 0x718ea9, emissiveIntensity: 0.42
  }),
  new THREE.MeshStandardMaterial({
    color: 0x4c3929, emissive: 0xd58a4d, emissiveIntensity: 0.62
  })
];

const neonMaterials = [
  new THREE.MeshStandardMaterial({
    color: 0x21d4f2, emissive: 0x0799c4, emissiveIntensity: 1.8,
    metalness: 0.35, roughness: 0.3
  }),
  new THREE.MeshStandardMaterial({
    color: 0xf348ad, emissive: 0xc31b78, emissiveIntensity: 1.7,
    metalness: 0.3, roughness: 0.3
  }),
  new THREE.MeshStandardMaterial({
    color: 0xffc16c, emissive: 0xc77a27, emissiveIntensity: 1.5,
    metalness: 0.35, roughness: 0.3
  }),
  new THREE.MeshStandardMaterial({
    color: 0xe6edff, emissive: 0x809bc9, emissiveIntensity: 1.3,
    metalness: 0.4, roughness: 0.3
  })
];

const posterFrameMaterial = new THREE.MeshStandardMaterial({
  color: 0x10151d, roughness: 0.42, metalness: 0.76
});

const posterEdgeMaterial = new THREE.MeshStandardMaterial({
  color: 0x7d674e,
  roughness: 0.42,
  metalness: 0.72,
  emissive: 0x382412,
  emissiveIntensity: 0.22
});

const posterScreenMaterial = new THREE.MeshBasicMaterial({
  color: 0x14263b
});

const posterGlowMaterials = [
  0x19bfe8, 0xf03b9b, 0xffa64b, 0x8c91ff
].map(color => new THREE.MeshBasicMaterial({
  color,
  transparent: true,
  opacity: 0.19,
  blending: THREE.AdditiveBlending,
  side: THREE.DoubleSide,
  depthWrite: false,
  toneMapped: false
}));

const lampMaterial = new THREE.MeshStandardMaterial({
  color: 0xffd39a, emissive: 0xffad5c, emissiveIntensity: 3.4
});

const roadReflectionMaterials = [
  0x1ab9d5, 0xe63c91, 0xffa45e, 0xb6c9ed
].map(color => new THREE.MeshBasicMaterial({
  color,
  transparent: true,
  opacity: 0.075,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  toneMapped: false
}));

const poleMaterial = new THREE.MeshStandardMaterial({
  color: 0x20262e, roughness: 0.52, metalness: 0.72
});

// 5. POSTER REGISTRY

const posterScreens = new Map();
let posterCounter = 0;

// 6. REUSABLE POSTER DISPLAY

function createPosterPanel(parent, position, rotationY, orientation) {
  const slotId = String(++posterCounter).padStart(2, "0");

  const dimensions = {
    portrait: [4.1, 5.8],
    landscape: [6.5, 4.05],
    hero: [8.3, 4.8]
  };

  const [w, h] = dimensions[orientation];

  const frame = new THREE.Group();
  frame.position.set(position[0], position[1], position[2]);
  frame.rotation.y = rotationY;

  const accent = choose(neonMaterials);
  const glow = choose(posterGlowMaterials);

  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(w + 1.1, h + 0.9),
    glow
  );
  halo.position.z = 0.145;
  frame.add(halo);

  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.38, h + 0.38, 0.24),
    posterFrameMaterial
  );
  backing.position.z = 0.02;
  backing.castShadow = true;
  frame.add(backing);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    posterScreenMaterial.clone()
  );
  screen.position.z = 0.18;
  screen.userData.slotId = slotId;
  frame.add(screen);
  posterScreens.set(slotId, screen);

  const t = 0.14;
  const d = 0.15;
  const z = 0.24;

  const rails = [
    [w + 0.5, t, d, 0, h / 2 + 0.20],
    [w + 0.5, t, d, 0, -h / 2 - 0.20],
    [t, h + 0.4, d, -w / 2 - 0.20, 0],
    [t, h + 0.4, d, w / 2 + 0.20, 0]
  ];

  rails.forEach(([rw, rh, rd, x, y]) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(rw, rh, rd), accent);
    rail.position.set(x, y, z);
    frame.add(rail);
  });

  const topLight = new THREE.Mesh(
    new THREE.BoxGeometry(Math.min(w * 0.65, 4.5), 0.10, 0.30),
    lampMaterial
  );
  topLight.position.set(0, h / 2 + 0.42, 0.20);
  frame.add(topLight);
  parent.add(frame);

  return slotId;
}

// 7. REGULAR BUILDING POSTERS

function addPosterFrame(group, side, width, localZ, localY, orientation) {
  const innerFace = -side * width / 2;
  const rotationY = side === -1 ? Math.PI / 2 : -Math.PI / 2;

  return createPosterPanel(
    group,
    [innerFace - side * 0.20, localY, localZ],
    rotationY,
    orientation
  );
}

// 8. BUILDING WINDOWS

function addWindows(group, side, width, depth, height, density = 1) {
  const innerFace = -side * width / 2;
  const wallOffset = -side * 0.095;
  const floors = Math.floor((height - 2.5) / 3.15);
  const columns = Math.max(3, Math.floor((depth - 3) / 2.8));
  const startZ = -depth / 2 + 2;
  const spacing = (depth - 4) / Math.max(1, columns - 1);

  const buckets = new Map();
  const dummy = new THREE.Object3D();
  const geometry = boxGeometry(0.14, 1.68, 1.25);

  for (let floor = 0; floor < floors; floor++) {
    const y = 2 + floor * 3.15;

    for (let col = 0; col < columns; col++) {
      if (random() > density) continue;

      const z = startZ + col * spacing;
      const material = random() < 0.46
        ? choose(windowMaterials)
        : darkWindowMaterial;

      if (!buckets.has(material)) {
        buckets.set(material, []);
      }

      buckets.get(material).push([innerFace + wallOffset, y, z]);
    }
  }

  for (const [material, positions] of buckets.entries()) {
    const instances = new THREE.InstancedMesh(
      geometry,
      material,
      positions.length
    );

    positions.forEach((p, index) => {
      dummy.position.set(p[0], p[1], p[2]);
      dummy.updateMatrix();
      instances.setMatrixAt(index, dummy.matrix);
    });

    instances.instanceMatrix.needsUpdate = true;
    instances.castShadow = false;
    instances.receiveShadow = true;
    group.add(instances);
  }
}

// 9. NEON FACADE DETAILS

function addNeonFacadeDetails(group, side, width, depth, height, index) {
  if (index % 5 === 2) return;

  const frontX = -side * width / 2 - side * 0.16;
  const primary = neonMaterials[index % neonMaterials.length];
  const secondary = neonMaterials[(index + 2) % neonMaterials.length];

  for (const edge of [-1, 1]) {
    addBox(
      group, 0.13, height * 0.90, 0.15, primary,
      [frontX, height * 0.46, edge * (depth / 2 - 0.35)],
      false
    );
  }

  let floor = 0;

  for (let y = 7; y < height - 3; y += 9.5) {
    if ((floor + index) % 3 === 0) {
      addBox(
        group, 0.09, 0.07, depth * 0.88, secondary,
        [frontX, y, 0], false
      );
    }
    floor++;
  }
}

// 10. ROOFTOP TERRACE

function addRooftop(group, width, depth, height) {
  const topY = height;
  const parapet = 1.05;
  const parapetThickness = 0.32;

  const roofSurface = new THREE.MeshStandardMaterial({
    color: 0x414047, roughness: 0.94
  });

  addBox(
    group, width + 0.5, 0.32, depth + 0.5, roofSurface,
    [0, topY + 0.02, 0]
  );

  const walls = [
    [width, parapet, parapetThickness, 0, topY + parapet / 2, -depth / 2],
    [width, parapet, parapetThickness, 0, topY + parapet / 2, depth / 2],
    [parapetThickness, parapet, depth, -width / 2, topY + parapet / 2, 0],
    [parapetThickness, parapet, depth, width / 2, topY + parapet / 2, 0]
  ];

  walls.forEach(([w, h, d, x, y, z]) => {
    addBox(group, w, h, d, trimMaterial, [x, y, z]);
  });

  const serviceMaterial = new THREE.MeshStandardMaterial({
    color: 0x252b34, roughness: 0.86
  });

  addBox(
    group, 4.6, 2.5, 5.2, serviceMaterial,
    [-width * 0.19, topY + 1.25, -depth * 0.24]
  );
  addBox(
    group, 1.9, 1.1, 1.8, darkMetal,
    [width * 0.18, topY + 0.7, depth * 0.18]
  );
  addBox(
    group, 1.5, 0.9, 1.4, darkMetal,
    [width * 0.31, topY + 0.6, -depth * 0.15]
  );
}

// 11. REGULAR BUILDING GENERATOR

function createBuilding(
  parent,
  {
    side, width, depth, height,
    distance = 0, centerZ = 0, starter = false, index = 0
  }
) {
  const group = new THREE.Group();

  group.position.set(
    side * (12.2 + width / 2),
    0,
    starter ? centerZ : -distance
  );

  const wallMaterial = new THREE.MeshStandardMaterial({
    color: starter ? 0x343a45 : choose(wallColors),
    roughness: 0.88,
    metalness: 0.17
  });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    wallMaterial
  );
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  for (const edge of [-1, 1]) {
    addBox(
      group, 0.32, height, 0.38, trimMaterial,
      [edge * (width / 2 - 0.18), height / 2, -depth / 2 + 0.12]
    );
    addBox(
      group, 0.32, height, 0.38, trimMaterial,
      [edge * (width / 2 - 0.18), height / 2, depth / 2 - 0.12]
    );
  }

  addWindows(group, side, width, depth, height, starter ? 0.88 : 0.82);
  addNeonFacadeDetails(group, side, width, depth, height, index);

  const posterCount = starter ? 2 : index % 4 === 0 ? 3 : 2;

  const posterZPositions = posterCount === 3
    ? [-depth * 0.31, 0, depth * 0.31]
    : [-depth * 0.22, depth * 0.22];

  const yLevels = posterCount === 3 ? [8.2, 13, 8.2] : [8.5, 13];

  posterZPositions.forEach((localZ, posterIndex) => {
    const y = starter
      ? (posterIndex === 0 ? height * 0.42 : height * 0.70)
      : Math.min(yLevels[posterIndex], height - 6.8);

    let orientation;

    if (starter) {
      orientation = posterIndex === 0 ? "hero" : "portrait";
    } else if (posterCount === 3) {
      orientation = posterIndex === 1 ? "portrait" : "landscape";
    } else if (index % 5 === 0 && posterIndex === 0) {
      orientation = "hero";
    } else {
      orientation = (index + posterIndex) % 4 === 0
        ? "portrait"
        : "landscape";
    }

    addPosterFrame(group, side, width, localZ, y, orientation);
  });

  if (starter) {
    addRooftop(group, width, depth, height);
  } else {
    addBox(
      group, width + 0.25, 0.35, depth + 0.25, trimMaterial,
      [0, height + 0.16, 0]
    );
  }

  parent.add(group);
  return group;
}

// 12. STARTING ROOFTOP BUILDING

createBuilding(scene, {
  side: -1,
  width: 16,
  depth: 28,
  height: 43,
  centerZ: -3,
  starter: true,
  index: 0
});

// 13. STREETLIGHT GENERATOR

function createStreetLamp(parent, side, localZ, addGlow) {
  const x = side * 14.1;

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.12, 7.4, 8),
    poleMaterial
  );
  pole.position.set(x, 3.7, localZ);
  pole.castShadow = true;
  parent.add(pole);

  const arm = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.09, 0.12),
    poleMaterial
  );
  arm.position.set(x - side * 0.65, 7.25, localZ);
  parent.add(arm);

  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.18, 0.48),
    lampMaterial
  );
  head.position.set(x - side * 1.25, 7.17, localZ);
  parent.add(head);

  if (addGlow) {
    const light = new THREE.PointLight(0xffbd79, 10, 23, 1.8);
    light.position.set(x - side * 1.25, 6.9, localZ);
    parent.add(light);
  }
}

// 14. FOUR-CORNER CHOWK BUILDINGS

function createChowkPoster(group, position, rotationY, orientation) {
  return createPosterPanel(group, position, rotationY, orientation);
}

function createChowkWindow(group, face, position, material) {
  if (face === "x") {
    addBox(group, 0.14, 1.45, 1.2, material, position, false);
  } else {
    addBox(group, 1.2, 1.45, 0.14, material, position, false);
  }
}

function createChowkCorner(cx, cz, sx, sz, index) {
  const group = new THREE.Group();
  const W = 15;
  const D = 15;
  const H = range(29, 38);

  group.position.set(cx + sx * 21.5, 0, cz + sz * 21.5);

  const wall = new THREE.MeshStandardMaterial({
    color: choose(wallColors), roughness: 0.86, metalness: 0.2
  });

  const building = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), wall);
  building.position.y = H / 2;
  building.castShadow = true;
  building.receiveShadow = true;
  group.add(building);

  addBox(
    group, W + 0.4, 0.38, D + 0.4, trimMaterial,
    [0, H + 0.18, 0]
  );

  const normalX = -sx;
  const normalZ = -sz;
  const faceX = -sx * W / 2;
  const faceZ = -sz * D / 2;

  // First poster faces the X-direction road.
  createChowkPoster(
    group,
    [faceX + normalX * 0.18, 11.5, 0],
    normalX * Math.PI / 2,
    index % 3 === 0 ? "hero" : "landscape"
  );

  // Second poster faces the Z-direction road.
  createChowkPoster(
    group,
    [0, 11.5, faceZ + normalZ * 0.18],
    normalZ > 0 ? 0 : Math.PI,
    index % 2 === 0 ? "portrait" : "landscape"
  );

  // Windows on both inward-facing walls.
  const windowLevels = [3.6, 6.8, 17, 20.5, 24];

  windowLevels.forEach(y => {
    for (const z of [-4.5, 4.5]) {
      createChowkWindow(
        group, "x",
        [faceX + normalX * 0.10, y, z],
        random() < 0.5 ? choose(windowMaterials) : darkWindowMaterial
      );
    }

    for (const x of [-4.5, 4.5]) {
      createChowkWindow(
        group, "z",
        [x, y, faceZ + normalZ * 0.10],
        random() < 0.5 ? choose(windowMaterials) : darkWindowMaterial
      );
    }
  });

  // Neon strips.
  const neon = neonMaterials[index % neonMaterials.length];

  for (const z of [-6.3, 6.3]) {
    addBox(
      group, 0.12, H * 0.88, 0.13, neon,
      [faceX + normalX * 0.12, H * 0.46, z], false
    );
  }

  for (const x of [-6.3, 6.3]) {
    addBox(
      group, 0.13, H * 0.88, 0.12, neon,
      [x, H * 0.46, faceZ + normalZ * 0.12], false
    );
  }

  scene.add(group);
}

// 15. FOUR-WAY CHOWK

function createChowk(cx, cz, index) {
  const junction = new THREE.Group();
  junction.position.set(cx, 0, cz);
  scene.add(junction);

  // Square intersection.
  addGround(junction, 44, 44, roadMaterial, 0, -0.17, 0);

  // Zebra crossings.
  for (let i = -4; i <= 4; i++) {
    const offset = i * 0.72;

    for (const sign of [-1, 1]) {
      addBox(
        junction, 24, 0.025, 0.48, laneMaterial,
        [0, -0.105, sign * 16 + offset], false
      );
      addBox(
        junction, 0.48, 0.025, 24, laneMaterial,
        [sign * 16 + offset, -0.105, 0], false
      );
    }
  }

  // Four corner buildings.
  let cornerIndex = index * 4;

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      createChowkCorner(cx, cz, sx, sz, cornerIndex);
      cornerIndex++;
    }
  }
}

// 16. BACKGROUND TOWERS

function addBackgroundTowers(parent, length) {
  const materials = [
    0x171f2d, 0x202633, 0x242733, 0x192332
  ].map(color => new THREE.MeshStandardMaterial({
    color, roughness: 0.95
  }));

  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const width = range(9, 17);
      const height = range(34, 80);
      const depth = range(12, 20);

      const tower = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        choose(materials)
      );
      tower.position.set(
        side * range(31, 64),
        height / 2 - 1,
        -range(12, Math.max(20, length - 8))
      );
      tower.castShadow = false;
      tower.receiveShadow = true;
      parent.add(tower);
    }
  }
}

// 17. FIVE-STREET ROUTE

const routeCoordinates = [
  [0, -15],
  [0, -125],
  [-125, -125],
  [-125, -280],
  [-260, -280],
  [-260, -435]
];

const streetPathPoints = routeCoordinates.map(
  ([x, z]) => new THREE.Vector3(x, 3.1, z)
);

// 18. CREATE STREET SEGMENT

function createStreetSegment(start, end, segmentIndex) {
  const dx = end.x - start.x;
  const dz = end.z - start.z;
  const length = Math.hypot(dx, dz);
  const angle = Math.atan2(-dx, -dz);

  const street = new THREE.Group();
  street.position.set(start.x, 0, start.z);
  street.rotation.y = angle;
  scene.add(street);

  // Road surface.
  addGround(street, 26, length + 32, roadMaterial, 0, -0.16, -length / 2);

  // Sidewalks.
  addGround(street, 4.2, length + 32, sidewalkMaterial, -15, -0.055, -length / 2);
  addGround(street, 4.2, length + 32, sidewalkMaterial, 15, -0.055, -length / 2);

  // Curbs.
  addBox(
    street, 0.32, 0.24, length + 32, trimMaterial,
    [-13, -0.04, -length / 2], false
  );
  addBox(
    street, 0.32, 0.24, length + 32, trimMaterial,
    [13, -0.04, -length / 2], false
  );

  // Lane markings.
  for (let distance = 6; distance < length - 8; distance += 19) {
    addBox(
      street, 0.13, 0.025, 7.2, laneMaterial,
      [0, -0.135, -distance], false
    );
  }

  // Coloured reflections.
  for (let i = 0; i < Math.ceil(length / 3); i++) {
    const reflection = new THREE.Mesh(
      new THREE.PlaneGeometry(range(0.15, 1.4), range(1.5, 9)),
      choose(roadReflectionMaterials)
    );
    reflection.rotation.x = -Math.PI / 2;
    reflection.position.set(
      range(-9.5, 9.5),
      -0.145,
      -range(2, length - 2)
    );
    street.add(reflection);
  }

  // Streetlights.
  let lightIndex = 0;

  for (let distance = 19; distance < length - 18; distance += 25) {
    createStreetLamp(street, -1, -distance, lightIndex % 2 === 0);
    createStreetLamp(street, 1, -distance - 12, lightIndex % 2 !== 0);
    lightIndex++;
  }

  // Buildings along both sides.
  for (const side of [-1, 1]) {
    let distance = segmentIndex === 0 ? 37 : 43;
    let buildingIndex = segmentIndex * 20;

    while (distance < length - 35) {
      const width = range(13.5, 17.5);
      const depth = range(23, 29);
      const height = range(23, 43);

      createBuilding(street, {
        side, width, depth, height, distance,
        index: buildingIndex
      });

      distance += depth + range(3, 6);
      buildingIndex++;
    }
  }

  // Background city towers.
  addBackgroundTowers(street, length);

  return street;
}

// 19. BUILD ALL ROADS

for (let i = 0; i < routeCoordinates.length - 1; i++) {
  const start = new THREE.Vector3(
    routeCoordinates[i][0], 0, routeCoordinates[i][1]
  );
  const end = new THREE.Vector3(
    routeCoordinates[i + 1][0], 0, routeCoordinates[i + 1][1]
  );
  createStreetSegment(start, end, i);
}

// 20. BUILD FOUR-CORNER CHOWKS

for (let i = 1; i < routeCoordinates.length - 1; i++) {
  const [x, z] = routeCoordinates[i];
  createChowk(x, z, i);
}

// 21. ROOFTOP CAMERA DESCENT

const descentSeconds = 9.5;

const descentPath = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-13.7, 45.5, 6.5),
  new THREE.Vector3(-9.45, 42, 3.8),
  new THREE.Vector3(-9.35, 29, 1.2),
  new THREE.Vector3(-9, 14, -1.5),
  new THREE.Vector3(-7.5, 5, -6.2),
  new THREE.Vector3(-3.5, 3, -11.5),
  new THREE.Vector3(0, 3.1, -15)
], false, "centripetal", 0.25);

const descentLook = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-10.8, 30, -2),
  new THREE.Vector3(-7, 25, -18),
  new THREE.Vector3(-2.5, 15, -35),
  new THREE.Vector3(0, 7.5, -52),
  new THREE.Vector3(0, 4.6, -72),
  new THREE.Vector3(0, 4.6, -100),
  new THREE.Vector3(0, 4.6, -115)
], false, "centripetal", 0.25);

// 22. MULTI-STREET CAMERA PATH

const streetPath = new THREE.CatmullRomCurve3(
  streetPathPoints,
  false,
  "centripetal",
  0.22
);

streetPath.arcLengthDivisions = 900;
streetPath.updateArcLengths();



// 23. CAMERA ANIMATION
let paused = false;
let animationFrame = 0;

// Keeps Explore mode on the road
function keepOnRoad(position) {
  let best = Infinity, bx = 0, bz = 0;

  for (let i = 0; i < routeCoordinates.length - 1; i++) {
    const [ax, az] = routeCoordinates[i];
    const [cx, cz] = routeCoordinates[i + 1];
    const dx = cx - ax, dz = cz - az;
    const t = clamp(
      ((position.x - ax) * dx + (position.z - az) * dz) / (dx * dx + dz * dz),
      0, 1
    );
    const x = ax + dx * t, z = az + dz * t;
    const distance = Math.hypot(position.x - x, position.z - z);

    if (distance < best) {
      best = distance;
      bx = x;
      bz = z;
    }
  }

  if (best > 9) {
    position.x = bx + (position.x - bx) * 9 / best;
    position.z = bz + (position.z - bz) * 9 / best;
  }
}

// Rooftop descent, street tour and smooth U-turns
function updateAutoCamera(elapsed) {
  if (elapsed <= descentSeconds) {
    const p = smooth(elapsed / descentSeconds);
    camera.position.copy(descentPath.getPointAt(p));
    camera.lookAt(descentLook.getPointAt(p));
    return;
  }

  const turn = 7;
  const leg = tourLegSeconds;
  const since = elapsed - descentSeconds;
  const t = since % (2 * (leg + turn));
  let p, phi;

  if (t < leg) {
    p = t / leg;
    phi = 0;
  } else if (t < leg + turn) {
    p = 1;
    phi = Math.PI * smooth((t - leg) / turn);
  } else if (t < 2 * leg + turn) {
    p = 1 - (t - leg - turn) / leg;
    phi = Math.PI;
  } else {
    p = 0;
    phi = Math.PI * (1 + smooth((t - 2 * leg - turn) / turn));
  }

  p = clamp(p, 0, 1);
  const tangent = streetPath.getTangentAt(p).setY(0).normalize();
  const normal = new THREE.Vector3(tangent.z, 0, -tangent.x);
  const position = streetPath.getPointAt(p)
    .addScaledVector(normal, -4 * Math.cos(phi))
    .addScaledVector(tangent, -Math.cos(phi));
  position.y = 5.4;

  // Return journey only: ease 2 units closer to the photo wall,
  // then ease back before the next U-turn
  if (t >= leg + turn && t < 2 * leg + turn) {
    const u = t - leg - turn;
    position.addScaledVector(normal, -2 * smooth(Math.min(u, leg - u) / 6));
  }

  const view = normal.clone()
    .addScaledVector(tangent, 0.35)
    .normalize()
    .applyAxisAngle(new THREE.Vector3(0, 1, 0), phi);
  const target = position.clone().addScaledVector(view, 20);
  target.y = 9.4;

  camera.position.copy(position);
  camera.lookAt(target);

  // Gentle hand-over from the descent to the tour
  const blend = smooth(since / 6);
  if (blend < 1) {
    const to = camera.quaternion.clone();
    camera.position.copy(descentPath.getPointAt(1));
    camera.lookAt(descentLook.getPointAt(1));
    camera.quaternion.slerp(to, blend);
    camera.position.lerp(position, blend);
  }
}

function animate(now) {
  animationFrame = requestAnimationFrame(animate);

  if (paused) return;

  const dt = lastFrameTime
    ? Math.min((now - lastFrameTime) / 1000, 0.05)
    : 0;
  lastFrameTime = now;
  const elapsed = Math.max(0, (now - autoTourStart) / 1000);

  if (galleryMode === "auto") {
    updateAutoCamera(elapsed);
    fade.style.opacity = String(1 - smooth(elapsed / 1.35));
  } else {
    const yaw = Math.atan2(manualHeading.x, -manualHeading.z) + lookYawOffset;
    const forward = new THREE.Vector3(Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(-forward.z, 0, forward.x);
    const move = new THREE.Vector3();

    if (heldDirections.forward) move.add(forward);
    if (heldDirections.backward) move.sub(forward);
    if (heldDirections.left) move.sub(right);
    if (heldDirections.right) move.add(right);

    if (move.lengthSq() > 0) {
      manualPosition.add(move.normalize().multiplyScalar(exploreSpeed * dt));
    }

    keepOnRoad(manualPosition);
    camera.position.copy(manualPosition);
    camera.position.y = 5.4;
    camera.lookAt(camera.position.clone().add(new THREE.Vector3(
      Math.sin(yaw) * Math.cos(lookPitch),
      Math.sin(lookPitch),
      -Math.cos(yaw) * Math.cos(lookPitch)
    )));
    fade.style.opacity = "0";
  }

  updateGalleryMapMarker();
  window.GandhaarCinemaMotion?.(elapsed);
  renderer.render(scene, camera);
}

requestAnimationFrame(animate);

// 24. CAMERA MODES ARE CONTROLLED BY THE ON-SCREEN GALLERY UI.

// 25. THE 60 SELECTED GANDHAAR PHOTOS

const gandhaarPhotoFiles = [
  "DSC00009.JPG", "DSC00017.JPG", "DSC00113.JPG", "DSC00186.JPG",
  "DSC00207.JPG", "DSC00251.JPG", "DSC00318.JPG", "DSC00390.JPG",
  "DSC00407.JPG", "DSC00411.JPG", "DSC00448.JPG", "DSC00527.JPG",
  "DSC00762.JPG", "DSC00779.JPG", "DSC07280.JPG", "DSC07284.JPG",
  "DSC07325.JPG", "DSC07338.JPG", "DSC07436.JPG", "DSC07499.JPG",
  "DSC07597.JPG", "DSC07751.JPG", "DSC07776.JPG", "DSC07802.JPG",
  "DSC07922.JPG", "DSC07954.JPG", "DSC08025.JPG", "DSC08074.JPG",
  "DSC08084.JPG", "DSC08092.JPG", "DSC08110.JPG", "DSC08147.JPG",
  "DSC08181.JPG", "DSC08200.JPG", "DSC08483.JPG", "DSC08553.JPG",
  "DSC09012.JPG", "DSC09187.JPG", "DSC09323.JPG", "DSC09904.JPG",
  "IMG_0111.JPG", "IMG_0386.JPG", "IMG_0494.JPG", "IMG_0644.JPG",
  "IMG_0662.JPG", "IMG_0675.JPG", "IMG_0712.JPG", "IMG_6428.JPG",
  "IMG_6465.JPG", "IMG_6506.JPG", "IMG_6553.JPG", "IMG_6571.JPG",
  "IMG_8063.JPG", "IMG_8123.JPG", "IMG_9124.JPG", "IMG_9378.JPG",
  "IMG_9425.JPG", "IMG_9521.JPG", "IMG_9637.JPG", "IMG_9782.JPG"
];

// Resizes the whole physical frame to W x H
function resizeFrame(frame, W, H) {
  if (!frame.userData.parts) frame.userData.parts = [...frame.children];
  const parts = frame.userData.parts;
  const [halo, backing, , top, bottom, left, right, lamp, bulbs, holes] = parts;
  const plaque = parts[14];
  const support = parts[15];

  halo.geometry.dispose();
  halo.geometry = new THREE.PlaneGeometry(W + 1.1, H + 0.9);
  backing.geometry = boxGeometry(W + 0.38, H + 0.38, 0.24);
  top.geometry = bottom.geometry = boxGeometry(W + 0.5, 0.14, 0.15);
  top.position.y = H / 2 + 0.2;
  bottom.position.y = -H / 2 - 0.2;
  left.geometry = right.geometry = boxGeometry(0.14, H + 0.4, 0.15);
  left.position.x = -W / 2 - 0.2;
  right.position.x = W / 2 + 0.2;
  lamp.geometry = boxGeometry(Math.min(W * 0.65, 4.5), 0.1, 0.3);
  lamp.position.y = H / 2 + 0.42;

  const dummy = new THREE.Object3D();
  const instanced = (source, points) => {
    const mesh = new THREE.InstancedMesh(
      source.geometry, source.material, points.length
    );
    points.forEach(([x, y, z], i) => {
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    frame.remove(source);
    source.dispose();
    frame.add(mesh);
    return mesh;
  };

  const bulbPoints = [];
  for (let x = -W / 2 + 0.23; x <= W / 2 - 0.18; x += 0.48) {
    bulbPoints.push([x, H / 2 + 0.2, 0.38], [x, -H / 2 - 0.2, 0.38]);
  }

  const holePoints = [];
  for (let y = -H / 2 + 0.3; y <= H / 2 - 0.25; y += 0.38) {
    holePoints.push([-W / 2 - 0.2, y, 0.37], [W / 2 + 0.2, y, 0.37]);
  }

  parts[8] = instanced(bulbs, bulbPoints);
  parts[9] = instanced(holes, holePoints);

  const sets = window.GandhaarMarqueeBulbSets;
  sets[sets.indexOf(bulbs)] = parts[8];

  parts.slice(10, 14).forEach(corner => {
    corner.position.x = Math.sign(corner.position.x) * (W / 2 + 0.2);
    corner.position.y = Math.sign(corner.position.y) * (H / 2 + 0.2);
  });

  const plaqueWidth = Math.min(W * 0.78, 5.3);
  plaque.geometry.dispose();
  plaque.geometry = new THREE.PlaneGeometry(plaqueWidth, 0.42);
  plaque.position.y = H / 2 + 0.76;
  support.geometry = boxGeometry(plaqueWidth + 0.12, 0.065, 0.12);
  support.position.y = H / 2 + 0.51;
}

// Loads one photo and fits its frame to landscape or portrait
async function placePhoto(slotId, url) {
  if (!posterScreens.has(slotId)) return false;

  const image = new Image();
  image.src = url;
  try {
    await image.decode();
  } catch (error) {
    console.error(`Image failed to load: ${url}`, error);
    return false;
  }

  const old = posterScreens.get(slotId);
  const aspect = image.naturalWidth / image.naturalHeight;
  const frame = old.parent;
  frame.userData.hero ??= old.geometry.parameters.width > 7;

  let W, H;
  if (aspect >= 1) {
    W = frame.userData.hero ? 8.3 : 6.5;
    H = clamp(W / aspect, 3.6, 5.2);
  } else {
    H = 5.8;
    W = clamp(H * aspect, 3.6, 4.6);
  }

  const scale = Math.min(
    1, 1024 / Math.max(image.naturalWidth, image.naturalHeight)
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

  // Cover crop without stretching
  const panel = W / H;
  if (aspect > panel) {
    texture.repeat.set(panel / aspect, 1);
    texture.offset.set((1 - panel / aspect) / 2, 0);
  } else {
    texture.repeat.set(1, aspect / panel);
    texture.offset.set(0, (1 - aspect / panel) / 2);
  }

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(W, H),
    new THREE.MeshBasicMaterial({ map: texture })
  );
  screen.position.copy(old.position);
  screen.userData = { slotId, fullImagePath: url };

  resizeFrame(frame, W, H);
  frame.remove(old);
  old.geometry.dispose();
  old.material.map?.dispose();
  old.material.dispose();
  frame.add(screen);
  frame.visible = true;
  posterScreens.set(slotId, screen);
  return true;
}

function loadPhoto(number, imagePath) {
  return placePhoto(String(number).padStart(2, "0"), imagePath);
}

// Public gallery controls
function setPhoto(number, imagePath) {
  loadPhoto(number, imagePath);
  return true;
}

window.GandhaarGallery = {
  setPhoto,

  setPhotos(entries) {
    for (const entry of entries) {
      if (entry && entry.id != null && entry.src) {
        setPhoto(entry.id, entry.src);
      }
    }
  },

  getSlots() {
    return Array.from(posterScreens.keys());
  }
};

// 26. RESIZE

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 27. BROWSER TAB VISIBILITY

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    cancelAnimationFrame(animationFrame);
  } else if (!paused) {
    animationFrame = requestAnimationFrame(animate);
  }
});

/* =====================================================
   GANDHAAR CLASSIC CINEMA DECOR
   Applied to every existing photo display.
   ===================================================== */

(function addClassicCinemaDecor() {
  const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xd0a75f, metalness: 0.78, roughness: 0.3,
    emissive: 0x694018, emissiveIntensity: 0.45
  });
  const darkGoldMaterial = new THREE.MeshStandardMaterial({
    color: 0x76502a, metalness: 0.78, roughness: 0.4
  });
  const velvetMaterial = new THREE.MeshStandardMaterial({
    color: 0x40111c, roughness: 0.65, metalness: 0.15
  });
  const velvetGlow = new THREE.MeshBasicMaterial({
    color: 0x782a31, transparent: true, opacity: 0.25,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    depthWrite: false
  });
  const bulbMaterial = new THREE.MeshStandardMaterial({
    color: 0xffdfa0, emissive: 0xffb847,
    emissiveIntensity: 3.0, roughness: 0.28
  });
  const holeMaterial = new THREE.MeshBasicMaterial({ color: 0x120b0d });
  const plaqueMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff, toneMapped: false
  });

  const plaqueCanvas = document.createElement("canvas");
  plaqueCanvas.width = 640;
  plaqueCanvas.height = 90;
  const ctx = plaqueCanvas.getContext("2d");

  ctx.fillStyle = "#42101a";
  ctx.fillRect(0, 0, 640, 90);
  ctx.strokeStyle = "#d9b574";
  ctx.lineWidth = 5;
  ctx.strokeRect(7, 7, 626, 76);
  ctx.strokeStyle = "#8d693b";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(15, 15, 610, 60);
  ctx.fillStyle = "#f5d69b";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 31px Georgia, serif";
  ctx.fillText("GANDHAAR  •  FILM ARCHIVE", 320, 45);

  const plaqueTexture = new THREE.CanvasTexture(plaqueCanvas);
  plaqueTexture.colorSpace = THREE.SRGBColorSpace;
  plaqueMaterial.map = plaqueTexture;
  plaqueMaterial.needsUpdate = true;

  const bulbGeometry = new THREE.SphereGeometry(0.065, 8, 6);
  const holeGeometry = new THREE.BoxGeometry(0.095, 0.13, 0.035);
  const ornamentGeometry = new THREE.OctahedronGeometry(0.12, 0);
  const ornamentMaterial = new THREE.MeshStandardMaterial({
    color: 0xe3bc78, emissive: 0x8c5220, emissiveIntensity: 0.65,
    metalness: 0.7, roughness: 0.3
  });

  const dummy = new THREE.Object3D();

  for (const screen of posterScreens.values()) {
    const frame = screen.parent;

    if (!frame || frame.userData.classicCinemaDecor) continue;
    frame.userData.classicCinemaDecor = true;

    const w = screen.geometry.parameters.width;
    const h = screen.geometry.parameters.height;

    frame.children.forEach(child => {
      if (child === screen || !child.geometry) return;

      if (child.geometry.type === "PlaneGeometry") {
        child.material = velvetGlow;
      }

      if (child.geometry.type === "BoxGeometry") {
        const depth = child.geometry.parameters.depth;

        if (Math.abs(depth - 0.24) < 0.005) {
          child.material = velvetMaterial;
        } else if (Math.abs(depth - 0.15) < 0.005) {
          child.material = goldMaterial;
        } else if (Math.abs(depth - 0.30) < 0.005) {
          child.material = darkGoldMaterial;
        }
      }
    });

    // Marquee bulbs
    const bulbPositions = [];
    for (let x = -w / 2 + 0.23; x <= w / 2 - 0.18; x += 0.48) {
      bulbPositions.push([x, h / 2 + 0.20, 0.38]);
      bulbPositions.push([x, -h / 2 - 0.20, 0.38]);
    }

    const bulbs = new THREE.InstancedMesh(
      bulbGeometry, bulbMaterial, bulbPositions.length
    );
    bulbPositions.forEach((position, index) => {
      dummy.position.set(position[0], position[1], position[2]);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bulbs.setMatrixAt(index, dummy.matrix);
    });
    bulbs.instanceMatrix.needsUpdate = true;
    frame.add(bulbs);

    window.GandhaarMarqueeBulbSets = window.GandhaarMarqueeBulbSets || [];
    window.GandhaarMarqueeBulbSets.push(bulbs);

    // Film strip perforations
    const holePositions = [];
    for (let y = -h / 2 + 0.30; y <= h / 2 - 0.25; y += 0.38) {
      holePositions.push([-w / 2 - 0.20, y, 0.37]);
      holePositions.push([w / 2 + 0.20, y, 0.37]);
    }

    const holes = new THREE.InstancedMesh(
      holeGeometry, holeMaterial, holePositions.length
    );
    holePositions.forEach((position, index) => {
      dummy.position.set(position[0], position[1], position[2]);
      dummy.updateMatrix();
      holes.setMatrixAt(index, dummy.matrix);
    });
    holes.instanceMatrix.needsUpdate = true;
    frame.add(holes);

    // Art Deco corners
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const ornament = new THREE.Mesh(ornamentGeometry, ornamentMaterial);
        ornament.position.set(
          sx * (w / 2 + 0.20), sy * (h / 2 + 0.20), 0.39
        );
        ornament.rotation.z = Math.PI / 4;
        frame.add(ornament);
      }
    }

    // Cinema nameplate
    const plaqueWidth = Math.min(w * 0.78, 5.3);
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(plaqueWidth, 0.42),
      plaqueMaterial
    );
    plaque.position.set(0, h / 2 + 0.76, 0.34);
    frame.add(plaque);

    const support = new THREE.Mesh(
      new THREE.BoxGeometry(plaqueWidth + 0.12, 0.065, 0.12),
      goldMaterial
    );
    support.position.set(0, h / 2 + 0.51, 0.32);
    frame.add(support);
  }

  console.log(
    "GANDHAAR classic cinema decoration applied to",
    posterScreens.size,
    "photo displays."
  );
})();

/* =====================================================
   GANDHAAR CLASSIC CINEMA DECOR
   Applied to every existing photo display.
   ===================================================== */

(function addClassicCinemaDecor() {
  const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xd0a75f, metalness: 0.78, roughness: 0.3,
    emissive: 0x694018, emissiveIntensity: 0.45
  });
  const darkGoldMaterial = new THREE.MeshStandardMaterial({
    color: 0x76502a, metalness: 0.78, roughness: 0.4
  });
  const velvetMaterial = new THREE.MeshStandardMaterial({
    color: 0x40111c, roughness: 0.65, metalness: 0.15
  });
  const velvetGlow = new THREE.MeshBasicMaterial({
    color: 0x782a31, transparent: true, opacity: 0.25,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    depthWrite: false
  });
  const bulbMaterial = new THREE.MeshStandardMaterial({
    color: 0xffdfa0, emissive: 0xffb847,
    emissiveIntensity: 3.0, roughness: 0.28
  });
  const holeMaterial = new THREE.MeshBasicMaterial({ color: 0x120b0d });
  const plaqueMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff, toneMapped: false
  });

  const plaqueCanvas = document.createElement("canvas");
  plaqueCanvas.width = 640;
  plaqueCanvas.height = 90;
  const ctx = plaqueCanvas.getContext("2d");

  ctx.fillStyle = "#42101a";
  ctx.fillRect(0, 0, 640, 90);
  ctx.strokeStyle = "#d9b574";
  ctx.lineWidth = 5;
  ctx.strokeRect(7, 7, 626, 76);
  ctx.strokeStyle = "#8d693b";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(15, 15, 610, 60);
  ctx.fillStyle = "#f5d69b";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 31px Georgia, serif";
  ctx.fillText("GANDHAAR  •  FILM ARCHIVE", 320, 45);

  const plaqueTexture = new THREE.CanvasTexture(plaqueCanvas);
  plaqueTexture.colorSpace = THREE.SRGBColorSpace;
  plaqueMaterial.map = plaqueTexture;
  plaqueMaterial.needsUpdate = true;

  const bulbGeometry = new THREE.SphereGeometry(0.065, 8, 6);
  const holeGeometry = new THREE.BoxGeometry(0.095, 0.13, 0.035);
  const ornamentGeometry = new THREE.OctahedronGeometry(0.12, 0);
  const ornamentMaterial = new THREE.MeshStandardMaterial({
    color: 0xe3bc78, emissive: 0x8c5220, emissiveIntensity: 0.65,
    metalness: 0.7, roughness: 0.3
  });

  const dummy = new THREE.Object3D();

  for (const screen of posterScreens.values()) {
    const frame = screen.parent;

    if (!frame || frame.userData.classicCinemaDecor) continue;
    frame.userData.classicCinemaDecor = true;

    const w = screen.geometry.parameters.width;
    const h = screen.geometry.parameters.height;

    frame.children.forEach(child => {
      if (child === screen || !child.geometry) return;

      if (child.geometry.type === "PlaneGeometry") {
        child.material = velvetGlow;
      }

      if (child.geometry.type === "BoxGeometry") {
        const depth = child.geometry.parameters.depth;

        if (Math.abs(depth - 0.24) < 0.005) {
          child.material = velvetMaterial;
        } else if (Math.abs(depth - 0.15) < 0.005) {
          child.material = goldMaterial;
        } else if (Math.abs(depth - 0.30) < 0.005) {
          child.material = darkGoldMaterial;
        }
      }
    });

    // Marquee bulbs
    const bulbPositions = [];
    for (let x = -w / 2 + 0.23; x <= w / 2 - 0.18; x += 0.48) {
      bulbPositions.push([x, h / 2 + 0.20, 0.38]);
      bulbPositions.push([x, -h / 2 - 0.20, 0.38]);
    }

    const bulbs = new THREE.InstancedMesh(
      bulbGeometry, bulbMaterial, bulbPositions.length
    );
    bulbPositions.forEach((position, index) => {
      dummy.position.set(position[0], position[1], position[2]);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      bulbs.setMatrixAt(index, dummy.matrix);
    });
    bulbs.instanceMatrix.needsUpdate = true;
    frame.add(bulbs);

    window.GandhaarMarqueeBulbSets = window.GandhaarMarqueeBulbSets || [];
    window.GandhaarMarqueeBulbSets.push(bulbs);

    // Film strip perforations
    const holePositions = [];
    for (let y = -h / 2 + 0.30; y <= h / 2 - 0.25; y += 0.38) {
      holePositions.push([-w / 2 - 0.20, y, 0.37]);
      holePositions.push([w / 2 + 0.20, y, 0.37]);
    }

    const holes = new THREE.InstancedMesh(
      holeGeometry, holeMaterial, holePositions.length
    );
    holePositions.forEach((position, index) => {
      dummy.position.set(position[0], position[1], position[2]);
      dummy.updateMatrix();
      holes.setMatrixAt(index, dummy.matrix);
    });
    holes.instanceMatrix.needsUpdate = true;
    frame.add(holes);

    // Art Deco corners
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const ornament = new THREE.Mesh(ornamentGeometry, ornamentMaterial);
        ornament.position.set(
          sx * (w / 2 + 0.20), sy * (h / 2 + 0.20), 0.39
        );
        ornament.rotation.z = Math.PI / 4;
        frame.add(ornament);
      }
    }

    // Cinema nameplate
    const plaqueWidth = Math.min(w * 0.78, 5.3);
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(plaqueWidth, 0.42),
      plaqueMaterial
    );
    plaque.position.set(0, h / 2 + 0.76, 0.34);
    frame.add(plaque);

    const support = new THREE.Mesh(
      new THREE.BoxGeometry(plaqueWidth + 0.12, 0.065, 0.12),
      goldMaterial
    );
    support.position.set(0, h / 2 + 0.51, 0.32);
    frame.add(support);
  }

  console.log(
    "GANDHAAR classic cinema decoration applied to",
    posterScreens.size,
    "photo displays."
  );
})();

/* =====================================================
   GANDHAAR CINEMATIC ATMOSPHERE
   Fog, warm pools, floating dust, lens glows,
   light beams, film grain and letterbox.
   ===================================================== */

(function addGandhaarCinemaAtmosphere() {

  // ATMOSPHERIC FOG
  if (scene.fog instanceof THREE.FogExp2) {
    scene.fog.density = 0.0049;
    scene.fog.color.set(0x171a25);
  }

  const fogCanvas = document.createElement("canvas");
  fogCanvas.width = 128;
  fogCanvas.height = 128;
  const fogCtx = fogCanvas.getContext("2d");

  const fogGradient = fogCtx.createRadialGradient(64, 64, 2, 64, 64, 64);
  fogGradient.addColorStop(0, "rgba(255,215,175,0.38)");
  fogGradient.addColorStop(0.35, "rgba(224,177,157,0.19)");
  fogGradient.addColorStop(1, "rgba(180,160,170,0)");
  fogCtx.fillStyle = fogGradient;
  fogCtx.fillRect(0, 0, 128, 128);

  const fogTexture = new THREE.CanvasTexture(fogCanvas);
  fogTexture.colorSpace = THREE.SRGBColorSpace;

  const fogMaterial = new THREE.SpriteMaterial({
    map: fogTexture,
    color: 0xcbb6ad,
    transparent: true,
    opacity: 0.12,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });

  // LOW MIST ALONG EVERY STREET
  for (let s = 0; s < routeCoordinates.length - 1; s++) {
    const start = routeCoordinates[s];
    const end = routeCoordinates[s + 1];
    const dx = end[0] - start[0];
    const dz = end[1] - start[1];
    const length = Math.hypot(dx, dz);
    const perpendicularX = -dz / length;
    const perpendicularZ = dx / length;

    for (let i = 0; i < 5; i++) {
      const t = 0.12 + random() * 0.76;
      const offset = range(-13, 13);
      const mist = new THREE.Sprite(fogMaterial.clone());

      mist.position.set(
        start[0] + dx * t + perpendicularX * offset,
        range(1.2, 4.5),
        start[1] + dz * t + perpendicularZ * offset
      );
      mist.material.opacity = range(0.045, 0.10);
      mist.scale.set(range(22, 34), range(7, 12), 1);
      scene.add(mist);
    }
  }

  // WARM THEATRE LIGHT POOLS ON ROADS
  const poolCanvas = document.createElement("canvas");
  poolCanvas.width = 128;
  poolCanvas.height = 128;
  const poolCtx = poolCanvas.getContext("2d");

  const poolGradient = poolCtx.createRadialGradient(64, 64, 2, 64, 64, 64);
  poolGradient.addColorStop(0, "rgba(255,205,145,0.50)");
  poolGradient.addColorStop(0.35, "rgba(255,175,115,0.22)");
  poolGradient.addColorStop(1, "rgba(255,160,100,0)");
  poolCtx.fillStyle = poolGradient;
  poolCtx.fillRect(0, 0, 128, 128);

  const poolTexture = new THREE.CanvasTexture(poolCanvas);
  poolTexture.colorSpace = THREE.SRGBColorSpace;

  const poolMaterial = new THREE.MeshBasicMaterial({
    map: poolTexture,
    color: 0xffc58c,
    transparent: true,
    opacity: 0.30,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide
  });

  for (let s = 0; s < routeCoordinates.length - 1; s++) {
    const start = routeCoordinates[s];
    const end = routeCoordinates[s + 1];
    const dx = end[0] - start[0];
    const dz = end[1] - start[1];
    const length = Math.hypot(dx, dz);

    const poolGroup = new THREE.Group();
    poolGroup.position.set(start[0], 0, start[1]);
    poolGroup.rotation.y = Math.atan2(-dx, -dz);
    scene.add(poolGroup);

    for (let distance = 22; distance < length - 10; distance += 39) {
      const pool = new THREE.Mesh(
        new THREE.PlaneGeometry(22, 29),
        poolMaterial
      );
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(range(-3.5, 3.5), -0.125, -distance);
      poolGroup.add(pool);
    }
  }

  // FLOATING CINEMATIC DUST PARTICLES
  const particleCount = 650;
  const particlePositions = new Float32Array(particleCount * 3);
  const particleSizes = new Float32Array(particleCount);
  const particlePhases = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i++) {
    const segment = Math.floor(random() * (routeCoordinates.length - 1));
    const start = routeCoordinates[segment];
    const end = routeCoordinates[segment + 1];
    const dx = end[0] - start[0];
    const dz = end[1] - start[1];
    const length = Math.hypot(dx, dz);
    const t = random();
    const offset = range(-15, 15);
    const perpendicularX = -dz / length;
    const perpendicularZ = dx / length;

    particlePositions[i * 3] =
      start[0] + dx * t + perpendicularX * offset;
    particlePositions[i * 3 + 1] = range(0.5, 11);
    particlePositions[i * 3 + 2] =
      start[1] + dz * t + perpendicularZ * offset;

    particleSizes[i] = range(1.2, 3.5);
    particlePhases[i] = range(0, Math.PI * 2);
  }

  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute(
    "position", new THREE.BufferAttribute(particlePositions, 3)
  );
  dustGeometry.setAttribute(
    "aSize", new THREE.BufferAttribute(particleSizes, 1)
  );
  dustGeometry.setAttribute(
    "aPhase", new THREE.BufferAttribute(particlePhases, 1)
  );

  const dustMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }
    },

    vertexShader: `
      uniform float uTime;
      attribute float aSize;
      attribute float aPhase;
      varying float vAlpha;

      void main() {
        vec3 p = position;
        p.y += mod(uTime * 0.30 + aPhase, 3.0) - 1.5;
        p.x += sin(uTime * 0.18 + aPhase) * 0.15;
        p.z += cos(uTime * 0.12 + aPhase) * 0.10;

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = min(
          5.0,
          aSize * (130.0 / max(1.0, -mvPosition.z))
        );
        vAlpha = 0.20 + 0.20 * (0.5 + 0.5 * sin(uTime * 0.8 + aPhase));
      }
    `,

    fragmentShader: `
      varying float vAlpha;

      void main() {
        float distanceFromCenter = length(gl_PointCoord - vec2(0.5));
        float glow = 1.0 - smoothstep(0.04, 0.5, distanceFromCenter);
        float alpha = glow * vAlpha * 0.8;
        gl_FragColor = vec4(1.0, 0.78, 0.55, alpha);
      }
    `,

    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false
  });

  const dust = new THREE.Points(dustGeometry, dustMaterial);
  dust.frustumCulled = false;
  dust.renderOrder = 4;
  dust.onBeforeRender = () => {
    dustMaterial.uniforms.uTime.value = performance.now() * 0.001;
  };
  scene.add(dust);

  // SOFT CINEMATIC LENS GLOWS AT CHOWKS
  const flareMaterial = new THREE.SpriteMaterial({
    map: fogTexture,
    color: 0xffc58d,
    transparent: true,
    opacity: 0.20,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });

  for (let i = 1; i < routeCoordinates.length - 1; i++) {
    const [x, z] = routeCoordinates[i];
    const flare = new THREE.Sprite(flareMaterial.clone());
    flare.position.set(x, 8, z);
    flare.material.opacity = 0.15;
    flare.scale.set(24, 24, 1);
    scene.add(flare);
  }

  // VERTICAL LIGHT BEAMS
  const beamCanvas = document.createElement("canvas");
  beamCanvas.width = 64;
  beamCanvas.height = 256;
  const beamCtx = beamCanvas.getContext("2d");

  const horizontalBeam = beamCtx.createRadialGradient(32, 128, 1, 32, 128, 31);
  horizontalBeam.addColorStop(0, "rgba(255,218,170,0.34)");
  horizontalBeam.addColorStop(0.45, "rgba(255,195,140,0.13)");
  horizontalBeam.addColorStop(1, "rgba(255,180,120,0)");
  beamCtx.fillStyle = horizontalBeam;
  beamCtx.fillRect(0, 0, 64, 256);

  beamCtx.globalCompositeOperation = "destination-in";
  const verticalFade = beamCtx.createLinearGradient(0, 0, 0, 256);
  verticalFade.addColorStop(0, "rgba(255,255,255,0)");
  verticalFade.addColorStop(0.2, "rgba(255,255,255,0.8)");
  verticalFade.addColorStop(0.7, "rgba(255,255,255,0.5)");
  verticalFade.addColorStop(1, "rgba(255,255,255,0)");
  beamCtx.fillStyle = verticalFade;
  beamCtx.fillRect(0, 0, 64, 256);

  const beamTexture = new THREE.CanvasTexture(beamCanvas);

  const beamMaterial = new THREE.SpriteMaterial({
    map: beamTexture,
    color: 0xffd5a5,
    transparent: true,
    opacity: 0.15,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });

  for (let s = 0; s < routeCoordinates.length - 1; s++) {
    const start = routeCoordinates[s];
    const end = routeCoordinates[s + 1];
    const dx = end[0] - start[0];
    const dz = end[1] - start[1];

    for (const t of [0.35, 0.72]) {
      const beam = new THREE.Sprite(beamMaterial.clone());
      beam.position.set(
        start[0] + dx * t + range(-5, 5),
        9,
        start[1] + dz * t
      );
      beam.scale.set(7, 23, 1);
      scene.add(beam);
    }
  }

  // FILM GRAIN AND CINEMATIC LETTERBOX
  const cinemaStyle = document.createElement("style");

  cinemaStyle.textContent = `
    .cinema-film-grain {
      position: absolute;
      inset: 0;
      z-index: 3;
      pointer-events: none;
      opacity: 0.13;
      mix-blend-mode: soft-light;
      background-image: url(
        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 180 180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.45'/%3E%3C/svg%3E"
      );
      background-size: 180px 180px;
      animation: gandhaarGrain 0.24s steps(2) infinite;
    }

    @keyframes gandhaarGrain {
      0% { background-position: 0 0; }
      25% { background-position: -18px 12px; }
      50% { background-position: 12px -16px; }
      75% { background-position: 18px 8px; }
      100% { background-position: -8px -12px; }
    }

    .cinema-letterbox {
      position: absolute;
      inset: 0;
      z-index: 4;
      pointer-events: none;
      background:
        linear-gradient(
          180deg,
          rgba(0,0,0,0.55) 0%,
          rgba(0,0,0,0) 4.2%,
          rgba(0,0,0,0) 95.8%,
          rgba(0,0,0,0.55) 100%
        );
    }
  `;

  document.head.appendChild(cinemaStyle);

  const grainOverlay = document.createElement("div");
  grainOverlay.className = "cinema-film-grain";

  const letterboxOverlay = document.createElement("div");
  letterboxOverlay.className = "cinema-letterbox";

  stage.append(grainOverlay, letterboxOverlay);

  console.log("GANDHAAR cinematic atmosphere added:", {
    dustParticles: particleCount,
    mistLayers: (routeCoordinates.length - 1) * 5,
    lightBeams: (routeCoordinates.length - 1) * 2,
    chowkLensGlows: routeCoordinates.length - 2
  });
})();

/* =====================================================
   GANDHAAR CINEMA DISTRICT — CONTINUOUS LIGHTING
   Selective theatre signs, connected overhead lighting,
   a ticket booth and café awning. No moving vehicles.
   ===================================================== */

(function addGandhaarCinemaDistrict() {
  const gold = new THREE.MeshStandardMaterial({
    color: 0xd7b36e, metalness: 0.72, roughness: 0.34,
    emissive: 0x684018, emissiveIntensity: 0.38
  });
  const burgundy = new THREE.MeshStandardMaterial({
    color: 0x43151d, roughness: 0.62, metalness: 0.16
  });
  const darkWood = new THREE.MeshStandardMaterial({
    color: 0x211b1a, roughness: 0.82
  });
  const warmBulb = new THREE.MeshStandardMaterial({
    color: 0xffe0a1, emissive: 0xffb94f,
    emissiveIntensity: 2.5, roughness: 0.28
  });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x9ab0b8, roughness: 0.18, metalness: 0.12,
    transparent: true, opacity: 0.48
  });
  const black = new THREE.MeshStandardMaterial({
    color: 0x111317, roughness: 0.62, metalness: 0.45
  });

  function makeSignTexture(lines, background = '#40131b') {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 768;
    const c = canvas.getContext('2d');

    c.fillStyle = background;
    c.fillRect(0, 0, canvas.width, canvas.height);
    c.strokeStyle = '#d7b36e';
    c.lineWidth = 12;
    c.strokeRect(13, 13, canvas.width - 26, canvas.height - 26);
    c.strokeStyle = '#8b693d';
    c.lineWidth = 3;
    c.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#f6d99e';
    c.shadowColor = 'rgba(255,190,100,.42)';
    c.shadowBlur = 14;
    c.font = `bold ${lines.length > 2 ? 39 : 46}px Georgia, serif`;

    const gap = 82;
    const startY = canvas.height / 2 - ((lines.length - 1) * gap) / 2;

    lines.forEach((line, i) => {
      c.fillText(line, canvas.width / 2, startY + i * gap, 210);
    });

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  function makeHorizontalPlaque(text, width = 8.4, height = 1.15) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 180;
    const c = canvas.getContext('2d');

    c.fillStyle = '#3b1119';
    c.fillRect(0, 0, 1024, 180);
    c.strokeStyle = '#dfbd7d';
    c.lineWidth = 9;
    c.strokeRect(10, 10, 1004, 160);
    c.strokeStyle = '#8f693d';
    c.lineWidth = 3;
    c.strokeRect(24, 24, 976, 132);

    c.fillStyle = '#f7dda8';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.shadowColor = 'rgba(255,194,112,.55)';
    c.shadowBlur = 12;
    c.font = 'bold 62px Georgia, serif';
    c.fillText(text, 512, 91, 940);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;

    return new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({
        map: texture, toneMapped: false, side: THREE.DoubleSide
      })
    );
  }

  // 1. SELECTIVE VERTICAL THEATRE SIGNS
  const decoratedBuildings = new Set();
  const candidateBuildings = [];

  for (const screen of posterScreens.values()) {
    const frame = screen.parent;
    const building = frame && frame.parent;

    if (!building || decoratedBuildings.has(building)) continue;
    decoratedBuildings.add(building);

    const body = building.children.find(obj =>
      obj.isMesh &&
      obj.geometry?.type === 'BoxGeometry' &&
      obj.position.y > 0
    );

    if (!body || building.parent === scene || !building.parent) continue;
    if (Math.abs(building.position.x) < 18) continue;

    candidateBuildings.push({ building, body });
  }

  candidateBuildings.forEach(({ building, body }, index) => {
    if (index % 7 !== 2 && index % 11 !== 5) return;

    const width = body.geometry.parameters.width;
    const depth = body.geometry.parameters.depth;
    const height = body.geometry.parameters.height;
    const side = Math.sign(building.position.x) || 1;

    const sign = new THREE.Group();
    sign.position.set(
      -side * (width / 2 + 0.20),
      Math.min(height * 0.68, height - 3.8),
      -depth * 0.28
    );
    sign.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;

    const backing = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 7.3, 0.32), burgundy
    );
    backing.castShadow = true;
    sign.add(backing);

    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(1.38, 7.0),
      new THREE.MeshBasicMaterial({
        map: makeSignTexture(['GANDHAAR', 'CINEMA']),
        toneMapped: false
      })
    );
    face.position.z = 0.18;
    sign.add(face);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.24, 0.62), gold
    );
    cap.position.y = 3.78;
    sign.add(cap);

    const base = cap.clone();
    base.position.y = -3.78;
    sign.add(base);

    for (let y = -3.1; y <= 3.1; y += 0.78) {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 8, 6), warmBulb
      );
      bulb.position.set(0.62, y, 0.22);
      sign.add(bulb);
    }

    building.add(sign);
  });

  // Two selected cinema district landmarks.
  const landmarkEntries = candidateBuildings.filter((_, i) =>
    i % 13 === 4 || i % 17 === 8
  ).slice(0, 2);

  landmarkEntries.forEach(({ building, body }) => {
    const side = Math.sign(building.position.x) || 1;
    const plaque = makeHorizontalPlaque('GANDHAAR CINEMA DISTRICT', 9.5, 1.45);

    plaque.position.set(
      -side * (body.geometry.parameters.width / 2 + 0.34),
      body.geometry.parameters.height * 0.83,
      0
    );
    plaque.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
    building.add(plaque);

    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(10, 0.18, 0.8), gold
    );
    canopy.position.copy(plaque.position);
    canopy.position.y -= 0.95;
    building.add(canopy);
  });

  // 2. CONTINUOUS OVERHEAD LIGHT CANOPY
  const archMetal = new THREE.MeshStandardMaterial({
    color: 0x4d4032, metalness: 0.72, roughness: 0.46
  });
  const cableMaterial = new THREE.MeshStandardMaterial({
    color: 0x28272a, metalness: 0.55, roughness: 0.65
  });

  const archBulbs = [];
  const bulbGeometry = new THREE.SphereGeometry(0.095, 9, 7);
  const socketGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.16, 8);

  function addBulbAt(parent, point, phase) {
    const socket = new THREE.Mesh(socketGeometry, archMetal);
    socket.position.copy(point);
    socket.position.y -= 0.10;
    parent.add(socket);

    const bulb = new THREE.Mesh(bulbGeometry, warmBulb);
    bulb.position.copy(point);
    bulb.position.y -= 0.25;
    parent.add(bulb);

    archBulbs.push({ bulb, phase });
  }

  function addCrossStreetString(parent, width, z, y = 11.3, count = 15) {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-width / 2, y, z),
      new THREE.Vector3(0, y - 1.35, z),
      new THREE.Vector3(width / 2, y, z)
    );

    parent.add(new THREE.Mesh(
      new THREE.TubeGeometry(curve, 32, 0.04, 6, false),
      cableMaterial
    ));

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      addBulbAt(parent, curve.getPoint(t), t * Math.PI * 2 + random());
    }
  }

  function addLongitudinalLightRun(parent, x, length, y = 12.0) {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(x, y, 0),
      new THREE.Vector3(x, y - 0.65, -length / 2),
      new THREE.Vector3(x, y, -length)
    );

    parent.add(new THREE.Mesh(
      new THREE.TubeGeometry(
        curve, Math.max(48, Math.ceil(length / 2)), 0.035, 6, false
      ),
      cableMaterial
    ));

    const bulbCount = Math.max(3, Math.floor(length / 6));

    for (let i = 0; i <= bulbCount; i++) {
      const t = i / bulbCount;
      addBulbAt(parent, curve.getPoint(t), t * Math.PI * 3.4 + x);
    }
  }

  for (let s = 0; s < routeCoordinates.length - 1; s++) {
    const start = routeCoordinates[s];
    const end = routeCoordinates[s + 1];
    const dx = end[0] - start[0];
    const dz = end[1] - start[1];
    const length = Math.hypot(dx, dz);

    const segment = new THREE.Group();
    segment.position.set(start[0], 0, start[1]);
    segment.rotation.y = Math.atan2(-dx, -dz);
    scene.add(segment);

    // Continuous lengthwise cables on both sides.
    addLongitudinalLightRun(segment, -9.2, length, 12.0);
    addLongitudinalLightRun(segment, 9.2, length, 12.0);

    // Repeated arches across the full road.
    for (let distance = 11; distance < length - 7; distance += 18) {
      addCrossStreetString(segment, 21.5, -distance, 11.4, 13);
    }
  }

  // Connect the lighting through all intersections.
  for (let i = 1; i < routeCoordinates.length - 1; i++) {
    const [x, z] = routeCoordinates[i];

    const canopy = new THREE.Group();
    canopy.position.set(x, 0, z);
    scene.add(canopy);
    addCrossStreetString(canopy, 40, 0, 13.0, 19);

    const cross = new THREE.Group();
    cross.rotation.y = Math.PI / 2;
    canopy.add(cross);
    addCrossStreetString(cross, 40, 0, 13.0, 19);

    if (i === 1 || i === 3) {
      const banner = makeHorizontalPlaque(
        'GANDHAAR  •  CINEMA DISTRICT', 8.5, 1.15
      );
      banner.position.set(0, 9.2, 0);
      banner.rotation.y = Math.PI;
      canopy.add(banner);
    }
  }

  // 3. SIGNATURE VINTAGE TICKET BOOTH
  function createTicketBooth(x, z) {
    const booth = new THREE.Group();
    booth.position.set(x, 0, z);
    booth.rotation.y = -0.18;
    scene.add(booth);

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 3.2, 3.8), darkWood
    );
    base.position.y = 1.65;
    base.castShadow = true;
    base.receiveShadow = true;
    booth.add(base);

    const lowerPanel = new THREE.Mesh(
      new THREE.BoxGeometry(5.72, 0.22, 3.95), burgundy
    );
    lowerPanel.position.y = 0.35;
    booth.add(lowerPanel);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(6.5, 0.42, 4.7), burgundy
    );
    roof.position.y = 3.55;
    roof.castShadow = true;
    booth.add(roof);

    const roofTrim = new THREE.Mesh(
      new THREE.BoxGeometry(6.75, 0.16, 4.9), gold
    );
    roofTrim.position.y = 3.78;
    booth.add(roofTrim);

    const frontWindow = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 1.35, 0.12), glass
    );
    frontWindow.position.set(0, 2.15, 1.96);
    booth.add(frontWindow);

    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.24, 0.72), gold
    );
    counter.position.set(0, 1.38, 2.08);
    booth.add(counter);

    const opening = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.12, 0.08), black
    );
    opening.position.set(0, 2.2, 2.05);
    booth.add(opening);

    const sign = makeHorizontalPlaque('TICKETS', 3.5, 0.72);
    sign.position.set(0, 4.22, 2.12);
    booth.add(sign);

    for (let xBulb = -2.7; xBulb <= 2.71; xBulb += 0.54) {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 8, 6), warmBulb
      );
      bulb.position.set(xBulb, 3.83, 2.35);
      booth.add(bulb);
      archBulbs.push({ bulb, phase: xBulb * 0.5 });
    }

    // Blank side frame reserved for a real Gandhaar photograph.
    const sidePanel = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 2.2, 1.45), burgundy
    );
    sidePanel.position.set(2.86, 2.0, -0.2);
    booth.add(sidePanel);

    const sideFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 1.9, 1.15), gold
    );
    sideFrame.position.set(2.95, 2.0, -0.2);
    booth.add(sideFrame);

    for (const px of [-1.9, 1.9]) {
      const lamp = new THREE.PointLight(0xffbd78, 2.0, 8, 1.8);
      lamp.position.set(px, 3.2, 2.1);
      booth.add(lamp);
    }
  }

  createTicketBooth(
    routeCoordinates[1][0] + 16,
    routeCoordinates[1][1] + 7
  );

  // Small café awning beside the ticket booth.
  const cafe = new THREE.Group();
  cafe.position.set(
    routeCoordinates[1][0] - 16,
    0,
    routeCoordinates[1][1] + 8
  );
  cafe.rotation.y = Math.PI / 2;
  scene.add(cafe);

  const cafeCounter = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 2.7, 3.2), darkWood
  );
  cafeCounter.position.y = 1.4;
  cafe.add(cafeCounter);

  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(5.1, 0.24, 3.8), burgundy
  );
  awning.position.set(0, 3.0, 0);
  cafe.add(awning);

  const awningEdge = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.16, 0.22), gold
  );
  awningEdge.position.set(0, 2.83, 1.82);
  cafe.add(awningEdge);

  const cafePlaque = makeHorizontalPlaque('CAFÉ', 2.8, 0.62);
  cafePlaque.position.set(0, 3.65, 1.72);
  cafe.add(cafePlaque);

  // 4. MARQUEE + OVERHEAD BULB ANIMATION ONLY
  // No cars, taxis, autos or other moving traffic.
  let lastBulbUpdate = 0;
  const bulbTint = new THREE.Color();

  window.GandhaarCinemaMotion = function (elapsed) {
    if (Math.abs(elapsed - lastBulbUpdate) > 0.085) {
      lastBulbUpdate = elapsed;

      const sets = window.GandhaarMarqueeBulbSets || [];
      let setOffset = 0;

      for (const set of sets) {
        for (let i = 0; i < set.count; i++) {
          const wave = 0.5 + 0.5 * Math.sin(
            elapsed * 1.35 - i * 0.34 - setOffset * 0.07
          );
          const intensity = 0.76 + wave * 0.24;

          bulbTint.setRGB(intensity, intensity * 0.91, intensity * 0.76);
          set.setColorAt(i, bulbTint);
        }

        if (set.instanceColor) {
          set.instanceColor.needsUpdate = true;
        }

        setOffset += set.count;
      }
    }

    // Gentle warm-tungsten breathing; no rapid blinking.
    archBulbs.forEach(({ bulb, phase }) => {
      const glow = 0.92 + 0.08 * (
        0.5 + 0.5 * Math.sin(elapsed * 0.72 + phase)
      );
      bulb.scale.setScalar(glow);
    });
  };

  console.log('GANDHAAR Cinema District upgrade ready:', {
    verticalTheatreSigns: candidateBuildings.length,
    continuousStreetLightRuns: (routeCoordinates.length - 1) * 2,
    movingVehicles: 0,
    ticketBooth: true
  });
})();

/* =====================================================
   GANDHAAR — 60 REAL EVENT PHOTOS
   Loaded one at a time, each used once.
   ===================================================== */

(async function loadSixtyPhotos() {
  const slots = Array.from(posterScreens.keys());
  const count = Math.min(slots.length, gandhaarPhotoFiles.length);

  // Spread the 60 photos evenly along the whole route
  const chosen = Array.from({ length: count }, (_, i) =>
    slots[Math.floor(i * slots.length / count)]);

  // Hide the unused frames
  slots.filter(id => !chosen.includes(id)).forEach(id => {
    const screen = posterScreens.get(id);
    screen.parent.visible = false;
    screen.layers.disableAll();
  });

  let loaded = 0;

  for (let i = 0; i < count; i++) {
    const url = new URL(
      `./images/${gandhaarPhotoFiles[i]}`,
      import.meta.url
    ).href;

    if (await placePhoto(chosen[i], url)) {
      loaded++;
    } else {
      posterScreens.get(chosen[i]).parent.visible = false;
    }
  }

  console.log(`GANDHAAR photos loaded: ${loaded} of ${count}`);
})();

/* =====================================================
   GANDHAAR — INTERACTIVE FULL-SCREEN PHOTO VIEWER
   Click any poster in the 3D city to view its full image.
   ===================================================== */

const gandhaarViewer = document.createElement("div");
gandhaarViewer.id = "gandhaarPhotoViewer";

gandhaarViewer.innerHTML = `
  <button id="gandhaarPhotoClose">&times;</button>

  <div class="gandhaar-viewer-content">
    <img id="gandhaarFullPhoto" alt="Gandhaar Event Photograph">
  </div>

  <div class="gandhaar-viewer-caption">
    GANDHAAR • CINEMATIC ARCHIVE
  </div>
`;

document.body.appendChild(gandhaarViewer);

const gandhaarViewerCSS = document.createElement("style");

gandhaarViewerCSS.textContent = `
  #gandhaarPhotoViewer {
    position: fixed;
    inset: 0;
    z-index: 999999;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 55px 25px 25px;
    background: rgba(5, 7, 12, 0.97);
    backdrop-filter: blur(15px);
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.35s ease, visibility 0.35s ease;
  }
  #gandhaarPhotoViewer.active {
    opacity: 1;
    visibility: visible;
  }
  .gandhaar-viewer-content {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  #gandhaarFullPhoto {
    max-width: 94vw;
    max-height: 82vh;
    width: auto;
    height: auto;
    object-fit: contain;
    border: 1px solid rgba(214, 177, 112, 0.6);
    box-shadow: 0 0 60px rgba(0, 0, 0, 0.65);
  }
  #gandhaarPhotoClose {
    position: absolute;
    top: 18px;
    right: 28px;
    width: 48px;
    height: 48px;
    border: 1px solid rgba(214, 177, 112, 0.6);
    border-radius: 50%;
    background: rgba(25, 20, 15, 0.9);
    color: #e8c995;
    font-size: 32px;
    cursor: pointer;
    transition: 0.25s ease;
  }
  #gandhaarPhotoClose:hover {
    background: #b58a52;
    color: #080808;
    transform: rotate(90deg);
  }
  .gandhaar-viewer-caption {
    margin-top: 16px;
    color: #c9a875;
    font-family: Georgia, serif;
    font-size: 11px;
    letter-spacing: 4px;
  }
  @media(max-width: 600px) {
    #gandhaarPhotoViewer { padding: 65px 10px 20px; }
    #gandhaarFullPhoto { max-width: 96vw; max-height: 78vh; }
    #gandhaarPhotoClose { top: 12px; right: 15px; }
  }
`;

document.head.appendChild(gandhaarViewerCSS);

const gandhaarFullPhoto = document.getElementById("gandhaarFullPhoto");

function openGandhaarPhoto(path) {
  if (!path) return;
  gandhaarFullPhoto.src = path;
  gandhaarViewer.classList.add("active");
}

function closeGandhaarPhoto() {
  gandhaarViewer.classList.remove("active");

  setTimeout(() => {
    if (!gandhaarViewer.classList.contains("active")) {
      gandhaarFullPhoto.src = "";
    }
  }, 350);
}

document
  .getElementById("gandhaarPhotoClose")
  .addEventListener("click", closeGandhaarPhoto);

gandhaarViewer.addEventListener("click", event => {
  if (
    event.target === gandhaarViewer ||
    event.target.classList.contains("gandhaar-viewer-content")
  ) {
    closeGandhaarPhoto();
  }
});

gandhaarFullPhoto.addEventListener("click", event => {
  event.stopPropagation();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeGandhaarPhoto();
});

// Detect clicks on 3D posters
const gandhaarRaycaster = new THREE.Raycaster();
const gandhaarPointer = new THREE.Vector2();
let gandhaarPointerDown = null;

renderer.domElement.addEventListener("pointerdown", event => {
  gandhaarPointerDown = { x: event.clientX, y: event.clientY };
});

renderer.domElement.addEventListener("pointerup", event => {
  if (!gandhaarPointerDown) return;

  const distance = Math.hypot(
    event.clientX - gandhaarPointerDown.x,
    event.clientY - gandhaarPointerDown.y
  );
  gandhaarPointerDown = null;

  // Ignore camera drags and clicks while the viewer is open
  if (distance > 6) return;
  if (gandhaarViewer.classList.contains("active")) return;

  const rect = renderer.domElement.getBoundingClientRect();
  gandhaarPointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  gandhaarPointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  gandhaarRaycaster.setFromCamera(gandhaarPointer, camera);

  const hits = gandhaarRaycaster.intersectObjects(
    Array.from(posterScreens.values()),
    false
  );

  if (hits.length > 0) {
    openGandhaarPhoto(hits[0].object.userData.fullImagePath);
  }
});

/* =========================================================
   GANDHAAR GALLERY NAVIGATION
   AUTO TOUR: left wall → smooth U-turn → opposite wall
   EXPLORE: four on-screen movement controls + mini map
   ========================================================= */

let galleryMode = "auto";
let autoTourStart = performance.now();
const tourLegSeconds = 132;
const exploreSpeed = 13.5;
let lastFrameTime = 0;
let manualPosition = new THREE.Vector3(0, 5.4, -15);
let manualHeading = new THREE.Vector3(0, 0, -1);

// Dragging changes the view only; the arrows control movement.
let lookYawOffset = -0.34;
let lookPitch = 0.18;
let lookPointerActive = false;
let lastLookX = 0;
let lastLookY = 0;

const heldDirections = {
  forward: false,
  backward: false,
  left: false,
  right: false
};

function nearestStreetProgress(position) {
  let bestProgress = 0;
  let bestDistance = Infinity;
  const samples = 240;

  for (let i = 0; i <= samples; i++) {
    const p = i / samples;
    const point = streetPath.getPointAt(p);
    const dx = point.x - position.x;
    const dz = point.z - position.z;
    const distance = dx * dx + dz * dz;

    if (distance < bestDistance) {
      bestDistance = distance;
      bestProgress = p;
    }
  }

  return bestProgress;
}

const navigationStyle = document.createElement("style");
navigationStyle.textContent = `
  #gandhaarNavigation {
    position: fixed; inset: 0; z-index: 20; pointer-events: none;
    font-family: Arial, Helvetica, sans-serif; color: #f4e6ca;
  }
  #gandhaarModeSwitch {
    position: absolute; top: 22px; left: 50%; transform: translateX(-50%);
    display: flex; gap: 5px; padding: 5px;
    border: 1px solid rgba(213,177,117,.48); border-radius: 999px;
    background: rgba(8,12,19,.82); box-shadow: 0 8px 30px rgba(0,0,0,.35);
    backdrop-filter: blur(12px); pointer-events: auto;
  }
  #gandhaarModeSwitch button {
    border: 0; border-radius: 999px; padding: 11px 19px;
    color: #c8b99f; background: transparent;
    font-size: 11px; font-weight: 700; letter-spacing: 1.8px;
    cursor: pointer; transition: .22s ease;
  }
  #gandhaarModeSwitch button.active {
    color: #17120b;
    background: linear-gradient(135deg,#f0d49d,#b98a4d);
    box-shadow: 0 2px 14px rgba(210,165,96,.24);
  }
  #gandhaarMiniMap {
    display: none; position: absolute; top: 22px; right: 22px;
    width: 154px; padding: 11px;
    border: 1px solid rgba(213,177,117,.4); border-radius: 13px;
    background: rgba(7,11,18,.78); box-shadow: 0 8px 30px rgba(0,0,0,.3);
    backdrop-filter: blur(10px); pointer-events: none;
  }
  #gandhaarMiniMap.visible { display: block; }
  #gandhaarMiniMap .map-title {
    margin: 0 0 7px; color: #d8bd8d; font-family: Georgia,serif;
    font-size: 10px; letter-spacing: 2px; text-align: center;
  }
  #gandhaarMapSvg { display:block; width:100%; height:auto; overflow:visible; }
  #gandhaarMapMarker {
    fill: #ffe0a3; stroke: #3c2814; stroke-width: 2.2;
    filter: drop-shadow(0 0 4px #ffc66c);
  }
  #gandhaarMapStatus {
    margin-top: 5px; color: #b8ad9b; font-size: 9px;
    letter-spacing: 1.2px; text-align: center;
  }
  #gandhaarExplorePad {
    position: absolute; right: 25px; bottom: 25px; display: none;
    grid-template-columns: 54px 54px 54px; grid-template-rows: 54px 54px;
    gap: 7px; pointer-events: auto; touch-action: none; user-select: none;
  }
  #gandhaarExplorePad.visible { display:grid; }
  #gandhaarExplorePad button {
    width:54px; height:54px;
    border:1px solid rgba(218,183,124,.56); border-radius:14px;
    color:#f4dfb8; background:rgba(10,14,22,.84);
    box-shadow:0 5px 18px rgba(0,0,0,.32); backdrop-filter:blur(8px);
    font-size:24px; cursor:pointer; touch-action:none;
    -webkit-tap-highlight-color:transparent;
  }
  #gandhaarExplorePad button:active,
  #gandhaarExplorePad button.pressed {
    color:#17120b; background:#d5b176; transform:scale(.96);
  }
  #gandhaarExplorePad [data-dir="forward"] { grid-column:2; grid-row:1; }
  #gandhaarExplorePad [data-dir="left"] { grid-column:1; grid-row:2; }
  #gandhaarExplorePad [data-dir="backward"] { grid-column:2; grid-row:2; }
  #gandhaarExplorePad [data-dir="right"] { grid-column:3; grid-row:2; }
  #gandhaarExploreHint {
    position:absolute; right:25px; bottom:153px; display:none;
    padding:8px 11px; border:1px solid rgba(213,177,117,.3);
    border-radius:8px; color:#d7c5a6; background:rgba(8,12,19,.72);
    font-size:9px; letter-spacing:1.1px; pointer-events:none;
  }
  #gandhaarExploreHint.visible { display:block; }
  @media(max-width:650px) {
    #gandhaarModeSwitch { top:12px; }
    #gandhaarModeSwitch button { padding:10px 13px; font-size:9px; letter-spacing:1px; }
    #gandhaarMiniMap { top:68px; right:12px; width:118px; padding:8px; }
    #gandhaarExplorePad { right:14px; bottom:16px; grid-template-columns:48px 48px 48px; grid-template-rows:48px 48px; gap:6px; }
    #gandhaarExplorePad button { width:48px; height:48px; border-radius:12px; }
    #gandhaarExploreHint { right:14px; bottom:126px; }
  }
`;
document.head.appendChild(navigationStyle);

const navigation = document.createElement("div");
navigation.id = "gandhaarNavigation";
navigation.innerHTML = `
  <div id="gandhaarModeSwitch" role="group" aria-label="Gallery movement mode">
    <button type="button" id="gandhaarAutoButton" class="active">AUTO TOUR</button>
    <button type="button" id="gandhaarExploreButton">EXPLORE</button>
  </div>
  <div id="gandhaarMiniMap" aria-label="Gallery route mini map">
    <div class="map-title">GALLERY MAP</div>
    <svg id="gandhaarMapSvg" viewBox="0 0 100 100" aria-hidden="true">
      <polyline id="gandhaarMapRoute" fill="none" stroke="rgba(206,170,111,.75)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"></polyline>
      <circle id="gandhaarMapMarker" cx="10" cy="10" r="4"></circle>
    </svg>
    <div id="gandhaarMapStatus">AUTO TOUR</div>
  </div>
  <div id="gandhaarExploreHint">HOLD AN ARROW TO MOVE</div>
  <div id="gandhaarExplorePad" aria-label="Explore movement controls">
    <button type="button" data-dir="forward" aria-label="Move forward">↑</button>
    <button type="button" data-dir="left" aria-label="Move left">←</button>
    <button type="button" data-dir="backward" aria-label="Move backward">↓</button>
    <button type="button" data-dir="right" aria-label="Move right">→</button>
  </div>
`;
document.body.appendChild(navigation);

const autoButton = document.getElementById("gandhaarAutoButton");
const exploreButton = document.getElementById("gandhaarExploreButton");
const explorePad = document.getElementById("gandhaarExplorePad");
const exploreHint = document.getElementById("gandhaarExploreHint");
const mapStatus = document.getElementById("gandhaarMapStatus");
const miniMap = document.getElementById("gandhaarMiniMap");
const mapMarker = document.getElementById("gandhaarMapMarker");
const mapRoute = document.getElementById("gandhaarMapRoute");

const mapPoints = routeCoordinates.map(([x, z]) => ({
  x: 10 + ((x + 260) / 260) * 80,
  y: 10 + ((-z - 15) / 420) * 80
}));

mapRoute.setAttribute(
  "points",
  mapPoints.map(point => `${point.x},${point.y}`).join(" ")
);

function updateGalleryMapMarker() {
  const x = clamp(10 + ((camera.position.x + 260) / 260) * 80, 5, 95);
  const y = clamp(10 + ((-camera.position.z - 15) / 420) * 80, 5, 95);
  mapMarker.setAttribute("cx", String(x));
  mapMarker.setAttribute("cy", String(y));
}

function setGalleryMode(mode) {
  if (mode === galleryMode) return;

  Object.keys(heldDirections).forEach(key => heldDirections[key] = false);
  lookPointerActive = false;

  const exploring = mode === "explore";

  if (exploring) {
    const p = nearestStreetProgress(camera.position);
    manualHeading.copy(streetPath.getTangentAt(p)).setY(0).normalize();
    manualPosition.copy(camera.position);
    manualPosition.y = 5.4;
    lookYawOffset = -0.34;
    lookPitch = 0.18;
  } else {
    autoTourStart = performance.now();
    lastFrameTime = 0;
  }

  galleryMode = mode;
  renderer.domElement.style.cursor = exploring ? "grab" : "default";
  autoButton.classList.toggle("active", !exploring);
  exploreButton.classList.toggle("active", exploring);
  explorePad.classList.toggle("visible", exploring);
  exploreHint.classList.toggle("visible", exploring);
  miniMap.classList.toggle("visible", exploring);
  mapStatus.textContent = exploring ? "EXPLORE MODE" : "AUTO TOUR";
}

autoButton.addEventListener("click", () => setGalleryMode("auto"));
exploreButton.addEventListener("click", () => setGalleryMode("explore"));

// Drag to look (mouse or touch), Explore mode only
renderer.domElement.style.touchAction = "none";

renderer.domElement.addEventListener("pointerdown", event => {
  if (galleryMode !== "explore") return;
  if (!event.isPrimary || event.button !== 0) return;
  if (gandhaarViewer.classList.contains("active")) return;

  lookPointerActive = true;
  lastLookX = event.clientX;
  lastLookY = event.clientY;
  renderer.domElement.style.cursor = "grabbing";
});

renderer.domElement.addEventListener("pointermove", event => {
  if (!lookPointerActive || !event.isPrimary) return;
  if (galleryMode !== "explore") return;

  const deltaX = event.clientX - lastLookX;
  const deltaY = event.clientY - lastLookY;
  lastLookX = event.clientX;
  lastLookY = event.clientY;

  lookYawOffset -= deltaX * 0.004;
  lookPitch = clamp(lookPitch + deltaY * 0.003, -0.48, 0.38);
});

function stopGandhaarLookDrag() {
  if (!lookPointerActive) return;
  lookPointerActive = false;
  renderer.domElement.style.cursor =
    galleryMode === "explore" ? "grab" : "default";
}

window.addEventListener("pointerup", stopGandhaarLookDrag);
window.addEventListener("pointercancel", stopGandhaarLookDrag);
window.addEventListener("blur", stopGandhaarLookDrag);

explorePad.querySelectorAll("button[data-dir]").forEach(button => {
  const direction = button.dataset.dir;

  const start = event => {
    event.preventDefault();
    heldDirections[direction] = true;
    button.classList.add("pressed");

    if (button.setPointerCapture && event.pointerId != null) {
      try { button.setPointerCapture(event.pointerId); } catch (_) {}
    }
  };

  const stop = event => {
    if (event) event.preventDefault();
    heldDirections[direction] = false;
    button.classList.remove("pressed");
  };

  button.addEventListener("pointerdown", start);
  button.addEventListener("pointerup", stop);
  button.addEventListener("pointercancel", stop);
  button.addEventListener("lostpointercapture", stop);
  button.addEventListener("contextmenu", event => event.preventDefault());
});

window.addEventListener("blur", () => {
  Object.keys(heldDirections).forEach(key => heldDirections[key] = false);
  explorePad.querySelectorAll("button").forEach(button =>
    button.classList.remove("pressed"));
});

console.log("GANDHAAR navigation ready: Auto Tour + Explore + mini map");