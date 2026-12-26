import * as THREE from 'three';
import { getStageForTime, LANES, PLAYER_Z, POWERUP_INFO, RUN_DURATION_S } from './config';
import { createStationTextures } from './textures';
import { createStationScene } from './createStationScene';
import { createMeherRig, createObstacleMesh, createPowerupMesh, createScooterAndFriend } from './createMeherRig';

/**
 * Pure Three.js runner controller for LAST COACH TO GANDHAAR.
 * Handles WebGL setup, adaptive quality, smooth camera choreography, 3-lane physics,
 * obstacles, power-ups, scooter ride, heroine mode, and safe cleanup.
 */
export class LastCoachEngine {
  constructor(canvas, sound, callbacks = {}, quality = 'high') {
    this.canvas = canvas;
    this.sound = sound;
    this.cb = callbacks;
    this.quality = quality;
    this.mode = 'intro'; // intro | running | finale | revealed
    this.rafId = 0;
    this.disposed = false;
    this.hasWebGL = true;

    // Runner state
    this.elapsed = 0;
    this.totalTime = 0;
    this.lane = 1; // 0 left, 1 center, 2 right
    this.playerX = LANES[1];
    this.playerY = 0;
    this.velY = 0;
    this.jumping = false;
    this.slideUntil = 0;
    this.stumbleUntil = 0;
    this.chaiUntil = 0;
    this.scooterUntil = 0;
    this.heroineUntil = 0;
    this.hasShield = false;
    this.mistakes = 0;
    this.shakeAmt = 0;
    this.stepTimer = 0;
    this.spawnTimer = 0.8;
    this.powerupTimer = 3.2;
    this.firedBeats = new Set();
    this.lastStageId = 0;
    this.grabProgress = 0;

    this.obstacles = [];
    this.powerups = [];
    this.camPos = new THREE.Vector3(0, 3.3, 6.2);
    this.camLook = new THREE.Vector3(0, 1.45, -8);

    this.initScene();
  }

  initScene() {
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: this.quality === 'high',
        powerPreference: 'high-performance',
      });
      const maxDpr = this.quality === 'high' ? 1.85 : 1.15;
      this.renderer.setPixelRatio(Math.min(maxDpr, window.devicePixelRatio || 1));
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.08;
      if (this.quality === 'high') {
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      }
    } catch {
      this.hasWebGL = false;
      this.cb.onWebGLFallback?.();
      return;
    }

    this.camera = new THREE.PerspectiveCamera(56, 16 / 9, 0.2, 160);
    this.textures = createStationTextures();
    this.station = createStationScene(this.textures, this.quality);
    this.meher = createMeherRig();
    this.meher.root.position.set(this.playerX, 0, PLAYER_Z);
    this.station.scene.add(this.meher.root);

    this.scooter = createScooterAndFriend();
    this.scooter.visible = false;
    this.station.scene.add(this.scooter);

    this.resize();
    this.lastFrame = performance.now();
    this.rafId = window.requestAnimationFrame((now) => this.tick(now));
  }

  resize() {
    if (!this.renderer || !this.camera || !this.canvas) return;
    const rect = this.canvas.parentElement?.getBoundingClientRect() || this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // Slightly widen FOV on tall portrait mobile screens so all 3 lanes stay crystal clear!
    this.camera.fov = w < h ? 70 : 54;
    this.camera.updateProjectionMatrix();
  }

  setMode(nextMode) {
    this.mode = nextMode;
    if (nextMode === 'running') {
      this.elapsed = 0;
      this.lane = 1;
      this.playerX = LANES[1];
      this.playerY = 0;
      this.velY = 0;
      this.jumping = false;
      this.slideUntil = 0;
      this.stumbleUntil = 0;
      this.chaiUntil = 0;
      this.scooterUntil = 0;
      this.heroineUntil = 0;
      this.hasShield = false;
      this.mistakes = 0;
      this.firedBeats.clear();
      this.lastStageId = 0;
      this.spawnTimer = 0.85;
      this.powerupTimer = 3.0;
      this.clearEntities();
      this.sound?.setAmbienceActive(true);
    } else if (nextMode === 'finale') {
      this.clearEntities();
      this.lane = 0; // Bring Meher right next to the open blue train last coach!
      this.jumping = false;
      this.playerY = 0;
      this.scooterUntil = 0;
      this.scooter.visible = false;
      this.sound?.trainHorn();
    } else if (nextMode === 'intro') {
      this.clearEntities();
      this.lane = 1;
      this.playerX = LANES[1];
      this.playerY = 0;
      this.scooter.visible = false;
      this.sound?.setAmbienceActive(false);
    }
  }

  setGrabProgress(p) {
    this.grabProgress = Math.max(0, Math.min(1, p));
  }

  clearEntities() {
    this.obstacles.forEach((o) => this.station?.scene.remove(o.mesh));
    this.powerups.forEach((p) => this.station?.scene.remove(p.mesh));
    this.obstacles = [];
    this.powerups = [];
  }

  moveLeft() {
    if (this.mode !== 'running') return;
    if (this.lane > 0) {
      this.lane -= 1;
      this.sound?.laneSwipe();
    }
  }

  moveRight() {
    if (this.mode !== 'running') return;
    if (this.lane < 2) {
      this.lane += 1;
      this.sound?.laneSwipe();
    }
  }

  jump() {
    if (this.mode !== 'running' || this.jumping) return;
    this.jumping = true;
    this.slideUntil = 0;
    this.velY = 9.8;
    this.sound?.jump();
  }

  slide() {
    if (this.mode !== 'running') return;
    if (this.jumping) {
      this.velY = -12;
    }
    this.slideUntil = this.totalTime + 0.68;
    this.sound?.slide();
  }

  spawnWave(stage) {
    // Guarantee at least 1 clear lane at all times!
    const lanes = [0, 1, 2];
    const openLane = lanes[Math.floor(Math.random() * 3)];
    const wantTwo = stage.id >= 2 && this.mistakes < 3 && Math.random() < 0.45;
    const candidates = lanes.filter((l) => l !== openLane);
    const chosen = wantTwo ? candidates : [candidates[Math.floor(Math.random() * candidates.length)]];

    chosen.forEach((laneIdx) => {
      const kind = stage.obstacles[Math.floor(Math.random() * stage.obstacles.length)];
      const mesh = createObstacleMesh(kind);
      mesh.position.set(LANES[laneIdx], 0, -68);
      if (kind === 'goat' && Math.random() < 0.45) this.sound?.goatBleat();
      this.station.scene.add(mesh);
      this.obstacles.push({
        mesh,
        lane: laneIdx,
        hitType: mesh.userData.hitType,
        kind,
        hit: false,
      });
    });
  }

  spawnPowerup(stage) {
    const laneIdx = Math.floor(Math.random() * 3);
    const kind = stage.powerups[Math.floor(Math.random() * stage.powerups.length)];
    const mesh = createPowerupMesh(kind);
    mesh.position.set(LANES[laneIdx], 0, -72);
    this.station.scene.add(mesh);
    this.powerups.push({ mesh, lane: laneIdx, kind, taken: false });
  }

  tick(now) {
    if (this.disposed) return;
    this.rafId = window.requestAnimationFrame((t) => this.tick(t));
    if (document.hidden) {
      this.lastFrame = now;
      return;
    }

    const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastFrame) / 1000));
    this.lastFrame = now;

    const heroine = this.totalTime < this.heroineUntil;
    const onScooter = this.totalTime < this.scooterUntil;
    const chaiBoost = this.totalTime < this.chaiUntil;
    const stumbling = this.totalTime < this.stumbleUntil;
    const sliding = this.totalTime < this.slideUntil;
    const dt = heroine ? rawDt * 0.48 : rawDt;
    this.totalTime += rawDt;

    if (this.mode === 'intro') {
      this.station.updateEnvironment(this.totalTime, rawDt, 6.5, 0);
      this.meher.animate(this.totalTime, rawDt, { speed: 7, heroine: false });
      this.meher.root.position.set(0, 0, 0);
      this.camPos.lerp(new THREE.Vector3(2.8, 2.35, 5.2), rawDt * 2.5);
      this.camLook.lerp(new THREE.Vector3(-0.6, 1.35, -1.6), rawDt * 2.5);
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(this.camLook);
      this.renderer.render(this.station.scene, this.camera);
      return;
    }

    if (this.mode === 'finale' || this.mode === 'revealed') {
      const finaleSpeed = this.mode === 'finale' ? 11.5 : 5.5;
      this.station.updateEnvironment(this.totalTime, dt, finaleSpeed, this.mode === 'finale' ? 1 : 0.4);
      const targetX = LANES[0] - 0.85 - this.grabProgress * 0.48;
      this.playerX += (targetX - this.playerX) * rawDt * 4;
      this.meher.root.position.set(this.playerX, 0, 0.3);
      this.meher.animate(this.totalTime, rawDt, {
        reaching: this.mode === 'finale',
        heroine: this.mode === 'revealed',
        speed: finaleSpeed,
        lean: -0.45,
      });

      // Dramatic side-angle Bollywood train grab camera!
      const goalPos =
        this.mode === 'finale'
          ? new THREE.Vector3(1.9 - this.grabProgress * 0.8, 2.05, 5.4 - this.grabProgress * 1.1)
          : new THREE.Vector3(2.4, 2.1, 4.6);
      const goalLook = new THREE.Vector3(-3.3, 1.45, -1.2);
      this.camPos.lerp(goalPos, rawDt * 3.2);
      this.camLook.lerp(goalLook, rawDt * 3.2);
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(this.camLook);
      this.renderer.render(this.station.scene, this.camera);
      return;
    }

    // ---------- RUNNING MODE ----------
    this.elapsed += rawDt;
    const stage = getStageForTime(this.elapsed);
    if (stage.id !== this.lastStageId) {
      this.lastStageId = stage.id;
      this.cb.onStageChange?.(stage);
    }

    // Trigger relatable story beats
    if (!this.firedBeats.has(stage.beatId) && this.elapsed >= stage.beatAt) {
      this.firedBeats.add(stage.beatId);
      this.cb.onStoryBeat?.(stage.beatId);
      if (stage.beatId === 'mom_call') this.sound?.phoneRing();
      else if (stage.beatId === 'group_chat') this.sound?.chatPing();
      else if (stage.beatId === 'aunty_marks') this.sound?.auntyAlert();
    }

    // Transition to dramatic interactive finale after ~48s!
    if (this.elapsed >= RUN_DURATION_S) {
      this.cb.onReachFinale?.();
      this.setMode('finale');
      return;
    }

    // Adaptive forgiving speed
    const penalty = Math.max(0.75, 1 - Math.min(4, this.mistakes) * 0.04);
    let speed = stage.speed * penalty;
    if (chaiBoost) speed *= 1.32;
    if (onScooter) speed *= 1.42;
    if (stumbling) speed *= 0.56;

    // Horizontal lane interpolation + lean
    const targetX = LANES[this.lane];
    const dx = targetX - this.playerX;
    this.playerX += dx * Math.min(1, rawDt * 12);
    const lean = Math.max(-1, Math.min(1, dx * 0.85));

    // Vertical jump arc
    if (this.jumping) {
      this.playerY += this.velY * rawDt;
      this.velY -= 25 * rawDt;
      if (this.playerY <= 0) {
        this.playerY = 0;
        this.velY = 0;
        this.jumping = false;
      }
    }

    // Subtle footstep ticks
    if (!this.jumping && !onScooter && !sliding) {
      this.stepTimer += rawDt * (chaiBoost ? 1.35 : 1);
      if (this.stepTimer > 0.28) {
        this.stepTimer = 0;
        this.sound?.step();
      }
    }

    // Update Meher & optional Bestie Scooter
    this.meher.root.position.set(this.playerX, this.playerY, PLAYER_Z);
    this.meher.animate(this.totalTime, dt, {
      jumping: this.jumping,
      sliding,
      stumbling,
      heroine,
      chaiBoost,
      onScooter,
      hasShield: this.hasShield,
      lean,
      speed,
    });

    this.scooter.visible = onScooter;
    if (onScooter) {
      this.scooter.position.set(this.playerX, this.playerY, PLAYER_Z - 0.12);
      this.scooter.rotation.z = lean * 0.16;
      this.scooter.userData.wheels?.forEach((w) => {
        w.rotation.x -= dt * 16;
      });
    }

    // Spawn obstacles & power-ups
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnWave(stage);
      const easeMult = 1 + Math.min(3, this.mistakes) * 0.12;
      this.spawnTimer = stage.spawnInterval * easeMult;
    }

    this.powerupTimer -= rawDt;
    if (this.powerupTimer <= 0) {
      this.spawnPowerup(stage);
      this.powerupTimer = 5.4 + Math.random() * 2.4;
    }

    // Advance & collide obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i -= 1) {
      const o = this.obstacles[i];
      o.mesh.position.z += speed * dt;
      if (o.kind === 'goat') {
        o.mesh.position.x = LANES[o.lane] + Math.sin(this.totalTime * 3 + i) * 0.45;
      }

      if (!o.hit && Math.abs(o.mesh.position.z - PLAYER_Z) < 0.88 && Math.abs(o.mesh.position.x - this.playerX) < 0.95) {
        // Check jump / slide / scooter bypass!
        const clearedByJump = o.hitType === 'low' && this.playerY > 0.62;
        const clearedBySlide = o.hitType === 'high' && sliding;
        if (!clearedByJump && !clearedBySlide && !onScooter) {
          o.hit = true;
          if (this.hasShield) {
            this.hasShield = false;
            this.sound?.shieldSave();
            this.cb.onToast?.('WARDROBE MALFUNCTION: AVOIDED!', '#ffe47a');
            this.cb.onShieldChange?.(false);
          } else {
            this.mistakes += 1;
            this.stumbleUntil = this.totalTime + 0.85;
            this.shakeAmt = 0.28;
            this.sound?.stumble();
            this.cb.onToast?.(o.kind === 'aunty' ? 'AREY BETA! MARKS?' : 'MAIN THEEK HOON!', '#ff8fb8');
          }
        }
      }

      if (o.mesh.position.z > 9) {
        this.station.scene.remove(o.mesh);
        this.obstacles.splice(i, 1);
      }
    }

    // Advance & collect power-ups
    for (let i = this.powerups.length - 1; i >= 0; i -= 1) {
      const p = this.powerups[i];
      p.mesh.position.z += speed * dt;
      p.mesh.userData.core.rotation.y += rawDt * 2.8;
      p.mesh.userData.halo.rotation.z -= rawDt * 1.9;

      if (!p.taken && Math.abs(p.mesh.position.z - PLAYER_Z) < 1.15 && Math.abs(p.mesh.position.x - this.playerX) < 1.2) {
        p.taken = true;
        this.activatePowerup(p.kind);
        this.station.scene.remove(p.mesh);
        this.powerups.splice(i, 1);
        continue;
      }

      if (p.mesh.position.z > 9) {
        this.station.scene.remove(p.mesh);
        this.powerups.splice(i, 1);
      }
    }

    // Update station scroll, fans, pigeons, steam & moving blue train
    this.station.updateEnvironment(this.totalTime, dt, speed, 0);

    // Dynamic third-person Bollywood camera choreography!
    let targetCamPos = new THREE.Vector3(this.playerX * 0.42, 3.2, chaiBoost ? 7.1 : 6.15);
    let targetLook = new THREE.Vector3(this.playerX * 0.35, 1.48, -9);

    if (onScooter) {
      targetCamPos = new THREE.Vector3(this.playerX + 4.4, 2.1, 2.8);
      targetLook = new THREE.Vector3(this.playerX - 0.5, 1.35, -1.6);
    } else if (heroine) {
      targetCamPos = new THREE.Vector3(this.playerX + 3.6, 1.95, 2.9);
      targetLook = new THREE.Vector3(this.playerX, 1.45, -0.4);
    }

    this.camPos.lerp(targetCamPos, Math.min(1, rawDt * 5.2));
    this.camLook.lerp(targetLook, Math.min(1, rawDt * 6));

    // Subtle camera shake on stumble
    if (this.shakeAmt > 0.005) {
      this.camera.position.set(
        this.camPos.x + (Math.random() - 0.5) * this.shakeAmt,
        this.camPos.y + (Math.random() - 0.5) * this.shakeAmt,
        this.camPos.z
      );
      this.shakeAmt *= Math.pow(0.08, rawDt);
    } else {
      this.camera.position.copy(this.camPos);
    }
    this.camera.lookAt(this.camLook);

    this.cb.onProgress?.(Math.min(1, this.elapsed / RUN_DURATION_S));
    this.renderer.render(this.station.scene, this.camera);
  }

  activatePowerup(kind) {
    const info = POWERUP_INFO[kind];
    this.cb.onPowerup?.(kind, info);
    if (kind === 'cutting_chai') {
      this.chaiUntil = this.totalTime + info.duration;
      this.sound?.chaiBoost();
    } else if (kind === 'scooter') {
      this.scooterUntil = this.totalTime + info.duration;
      this.sound?.scooterHorn();
    } else if (kind === 'safety_pin') {
      this.hasShield = true;
      this.cb.onShieldChange?.(true);
      this.sound?.safetyPin();
    } else if (kind === 'wind_machine') {
      this.heroineUntil = this.totalTime + info.duration;
      this.sound?.heroineViolin();
    }
  }

  dispose() {
    this.disposed = true;
    window.cancelAnimationFrame(this.rafId);
    this.sound?.setAmbienceActive(false);
    this.clearEntities();
    this.textures?.dispose();
    this.renderer?.dispose();
  }
}
