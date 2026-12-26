import * as THREE from 'three';
import { getStageForTime, LANES, PLAYER_Z, POWERUP_INFO, PRACTICE_WINDOW_S, RUN_DURATION_S } from './config';
import { createStationTextures } from './textures';
import { createStationScene } from './createStationScene';
import {
  createObstacleMesh,
  createPowerupMesh,
  createScooterAndFriend,
  createSimranRig,
  createSuperstarRig,
} from './createSimranRig';
import { disposeFaceTextureCache } from './createHumanBuilder';

/**
 * Pure Three.js runner controller for LAST COACH TO GANDHAAR.
 * Closer cinematic framing keeps Meher large, detailed, and lively throughout.
 */
export class LastCoachEngine {
  constructor(canvas, sound, callbacks = {}, quality = 'high', starType = 'crew') {
    this.canvas = canvas;
    this.sound = sound;
    this.cb = callbacks;
    this.quality = quality;
    this.starType = starType;
    this.mode = 'intro'; // intro | running | glimpse | chain | revealed | celebrate | poster
    this.rafId = 0;
    this.disposed = false;

    this.elapsed = 0;
    this.totalTime = 0;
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
    this.collectedCount = 0;
    this.shakeAmt = 0;
    this.stepTimer = 0;
    this.spawnTimer = 0.8;
    this.powerupTimer = 2.6;
    this.firedBeats = new Set();
    this.lastStageId = 1;
    this.leapProgress = 0;

    this.obstacles = [];
    this.powerups = [];
    this.camPos = new THREE.Vector3(0, 2.75, 4.95);
    this.camLook = new THREE.Vector3(0, 1.48, -6);

    this.initScene();
  }

  initScene() {
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: this.quality === 'high',
        powerPreference: 'high-performance',
      });
      const maxDpr = this.quality === 'high' ? 2 : 1.2;
      this.renderer.setPixelRatio(Math.min(maxDpr, window.devicePixelRatio || 1));
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.06;
      if (this.quality === 'high') {
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      }
    } catch {
      this.cb.onWebGLFallback?.();
      return;
    }

    this.camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.2, 175);
    this.textures = createStationTextures();
    this.station = createStationScene(this.textures, this.quality);
    this.simran = createSimranRig(this.textures);
    this.simran.root.position.set(this.playerX, 0, PLAYER_Z);
    this.station.scene.add(this.simran.root);

    // Gender-neutral 3D Star / Duo / Crew ensemble anchored at the open last coach doorway!
    this.superstar = createSuperstarRig(this.starType);
    this.station.doorwayAnchor.add(this.superstar.root);
    this.superstar.root.visible = false;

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
    this.camera.fov = w < h ? 64 : 50;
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
      this.collectedCount = 0;
      this.firedBeats.clear();
      this.lastStageId = 1;
      this.spawnTimer = 0.85;
      this.powerupTimer = 2.6;
      this.clearEntities();
      this.sound?.setAmbienceActive(true);
    } else if (nextMode === 'glimpse' || nextMode === 'finale') {
      this.mode = 'glimpse';
      this.clearEntities();
      this.lane = 0;
      this.leapProgress = 0;
      this.jumping = false;
      this.playerY = 0;
      this.scooterUntil = 0;
      this.scooter.visible = false;
      this.superstar.root.visible = true;
      this.sound?.setDholActive(false);
      this.sound?.announcementChime();
      this.sound?.trainHorn();
    } else if (nextMode === 'chain') {
      this.leapProgress = 0;
      this.superstar.root.visible = true;
      this.sound?.handsLock();
    } else if (nextMode === 'revealed') {
      this.superstar.root.visible = true;
      this.sound?.dhamakaReveal();
    } else if (nextMode === 'celebrate') {
      this.superstar.root.visible = true;
      this.sound?.celebrationPulse();
    } else if (nextMode === 'poster') {
      this.superstar.root.visible = true;
    } else if (nextMode === 'intro') {
      this.clearEntities();
      this.lane = 1;
      this.playerX = LANES[1];
      this.playerY = 0;
      this.scooter.visible = false;
      this.superstar.root.visible = false;
      this.sound?.setDholActive(false);
      this.sound?.setAmbienceActive(false);
    }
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
    if (this.jumping) this.velY = -12;
    this.slideUntil = this.totalTime + 0.68;
    this.sound?.slide();
  }

  spawnWave(stage) {
    const lanes = [0, 1, 2];
    const openLane = lanes[Math.floor(Math.random() * 3)];
    const wantTwo = stage.id >= 2 && this.mistakes < 3 && Math.random() < 0.45;
    const candidates = lanes.filter((l) => l !== openLane);
    const chosen = wantTwo ? candidates : [candidates[Math.floor(Math.random() * candidates.length)]];

    chosen.forEach((laneIdx) => {
      const kind = stage.obstacles[Math.floor(Math.random() * stage.obstacles.length)];
      const mesh = createObstacleMesh(kind, this.textures);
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
      this.station.updateEnvironment(this.totalTime, rawDt, 6.2, 0, 1);
      this.simran.animate(this.totalTime, rawDt, { speed: 7, heightY: 0 });
      this.simran.root.position.set(0.25, 0, 0);
      // Warm hero angle showing Meher clearly in front of the bright blue train!
      this.camPos.lerp(new THREE.Vector3(2.2, 2.05, 4.15), rawDt * 2.5);
      this.camLook.lerp(new THREE.Vector3(-0.6, 1.32, -1.6), rawDt * 2.5);
      this.camera.position.copy(this.camPos);
      this.camera.lookAt(this.camLook);
      this.renderer.render(this.station.scene, this.camera);
      return;
    }

    if (
      this.mode === 'glimpse' ||
      this.mode === 'chain' ||
      this.mode === 'revealed' ||
      this.mode === 'celebrate' ||
      this.mode === 'poster'
    ) {
      const slow = this.mode === 'glimpse' ? 0.52 : 1.0;
      const finSpeed = this.mode === 'glimpse' ? 11.5 : 6.0;
      this.station.updateEnvironment(this.totalTime, rawDt * slow, finSpeed, 1, 4);

      if (this.mode === 'glimpse') {
        // Scene A & B: Dramatic moving train side view -> star/crew reaches out from doorway!
        this.superstar.animate(this.totalTime, 'glimpse');
        this.playerX += (-3.15 - this.playerX) * rawDt * 5;
        this.playerY = 0;
        this.simran.root.position.set(this.playerX, this.playerY, -1.65);
        this.simran.animate(this.totalTime, rawDt, { reaching: true, handCurl: 0.12, lean: -0.44, speed: finSpeed });
        this.camPos.lerp(new THREE.Vector3(-0.2, 1.9, 2.35), rawDt * 3.5);
        this.camLook.lerp(new THREE.Vector3(-3.95, 1.48, -1.9), rawDt * 3.5);
      } else if (this.mode === 'chain') {
        // Scene C: Hands physically lock -> star/crew pulls Simran up into the open doorway!
        this.leapProgress = Math.min(1, this.leapProgress + rawDt * 0.92);
        const ease = 1 - Math.pow(1 - this.leapProgress, 2.2);
        this.superstar.animate(this.totalTime, 'chain');
        this.playerX = -3.15 - ease * 0.92;
        this.playerY = Math.sin(ease * Math.PI * 0.72) * 0.78 + ease * 0.14;
        this.simran.root.position.set(this.playerX, this.playerY, -1.65 - ease * 0.25);
        this.simran.animate(this.totalTime, rawDt, {
          reaching: true,
          shocked: true,
          handCurl: 0.95,
          lean: -0.55,
          speed: finSpeed,
          heightY: this.playerY,
        });
        this.camPos.lerp(new THREE.Vector3(-0.85 - ease * 0.55, 1.92, 1.7), rawDt * 4.5);
        this.camLook.lerp(new THREE.Vector3(-4.15, 1.5, -1.95), rawDt * 4.5);
      } else if (this.mode === 'revealed' || this.mode === 'celebrate') {
        // Scene D: Camera pushes right into the lit coach doorway -> brief transition to FULL-SCREEN PHOTO!
        this.superstar.animate(this.totalTime, 'celebrate');
        this.simran.root.position.set(
          -3.42,
          0.08 + Math.abs(Math.sin(this.totalTime * 7)) * (this.mode === 'celebrate' ? 0.09 : 0.01),
          -1.52
        );
        this.simran.animate(this.totalTime, rawDt, {
          standingWithStar: true,
          shocked: this.mode === 'revealed',
          heightY: 0.08,
        });
        this.camPos.lerp(new THREE.Vector3(-2.6, 1.82, 0.45), rawDt * 4.2);
        this.camLook.lerp(new THREE.Vector3(-4.25, 1.55, -1.95), rawDt * 4.2);
      } else {
        this.superstar.animate(this.totalTime, 'celebrate');
        this.simran.root.position.set(-3.42, 0.08, -1.52);
        this.simran.animate(this.totalTime, rawDt, { standingWithStar: true, heightY: 0.08 });
        this.camPos.lerp(new THREE.Vector3(-0.9, 2.15, 3.65), rawDt * 2.4);
        this.camLook.lerp(new THREE.Vector3(-4.1, 1.48, -1.95), rawDt * 2.4);
      }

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
      if (stage.id === 4) this.sound?.setDholActive(true, 230);
      this.cb.onStageChange?.(stage);
    }

    if (!this.firedBeats.has(stage.beatId) && this.elapsed >= stage.beatAt) {
      this.firedBeats.add(stage.beatId);
      this.cb.onStoryBeat?.(stage.beatId);
      if (stage.beatId === 'overslept') this.sound?.alarmRing();
      else if (stage.beatId === 'mom_call') this.sound?.phoneRing();
      else if (stage.beatId === 'aunty_marks') this.sound?.auntyAlert();
      else if (stage.beatId === 'train_leaving') this.sound?.trainHorn();
    }

    if (this.elapsed >= RUN_DURATION_S) {
      this.cb.onReachFinale?.();
      this.setMode('glimpse');
      return;
    }

    const penalty = Math.max(0.75, 1 - Math.min(4, this.mistakes) * 0.04);
    let speed = stage.speed * penalty;
    if (chaiBoost) speed *= 1.3;
    if (onScooter) speed *= 1.4;
    if (stumbling) speed *= 0.56;

    const targetX = LANES[this.lane];
    const dx = targetX - this.playerX;
    this.playerX += dx * Math.min(1, rawDt * 12.5);
    const lean = Math.max(-1, Math.min(1, dx * 0.85));

    if (this.jumping) {
      this.playerY += this.velY * rawDt;
      this.velY -= 25 * rawDt;
      if (this.playerY <= 0) {
        this.playerY = 0;
        this.velY = 0;
        this.jumping = false;
      }
    }

    if (!this.jumping && !onScooter && !sliding) {
      this.stepTimer += rawDt * (chaiBoost ? 1.35 : 1);
      if (this.stepTimer > 0.27) {
        this.stepTimer = 0;
        this.sound?.step();
      }
    }

    this.simran.root.position.set(this.playerX, this.playerY, PLAYER_Z);
    this.simran.animate(this.totalTime, dt, {
      jumping: this.jumping,
      sliding,
      stumbling,
      heroine,
      chaiBoost,
      onScooter,
      hasShield: this.hasShield,
      lean,
      speed,
      heightY: this.playerY,
    });

    this.scooter.visible = onScooter;
    if (onScooter) {
      this.scooter.position.set(this.playerX, this.playerY, PLAYER_Z - 0.12);
      this.scooter.rotation.z = lean * 0.16;
      this.scooter.userData.wheels?.forEach((w) => {
        w.rotation.x -= dt * 16;
      });
    }

    // Safe warm-up practice window before obstacles begin spawning!
    if (this.elapsed >= PRACTICE_WINDOW_S) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnWave(stage);
        this.spawnTimer = stage.spawnInterval * (1 + Math.min(3, this.mistakes) * 0.12);
      }
    }

    this.powerupTimer -= rawDt;
    if (this.powerupTimer <= 0) {
      this.spawnPowerup(stage);
      this.powerupTimer = 4.6 + Math.random() * 2.2;
    }

    for (let i = this.obstacles.length - 1; i >= 0; i -= 1) {
      const o = this.obstacles[i];
      o.mesh.position.z += speed * dt;
      if (o.kind === 'goat') {
        o.mesh.position.x = LANES[o.lane] + Math.sin(this.totalTime * 3 + i) * 0.45;
      }

      if (!o.hit && Math.abs(o.mesh.position.z - PLAYER_Z) < 0.88 && Math.abs(o.mesh.position.x - this.playerX) < 0.95) {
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
            this.stumbleUntil = this.totalTime + 0.82;
            this.shakeAmt = 0.25;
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

    for (let i = this.powerups.length - 1; i >= 0; i -= 1) {
      const p = this.powerups[i];
      p.mesh.position.z += speed * dt;
      p.mesh.userData.core.rotation.y += rawDt * 2.8;
      p.mesh.userData.halo.rotation.z -= rawDt * 1.9;

      if (!p.taken && Math.abs(p.mesh.position.z - PLAYER_Z) < 1.15 && Math.abs(p.mesh.position.x - this.playerX) < 1.2) {
        p.taken = true;
        this.collectedCount += 1;
        this.cb.onCollect?.(this.collectedCount);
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

    this.station.updateEnvironment(this.totalTime, dt, speed, 0, stage.id);

    // Closer hero camera so Meher looks large, detailed, and prominent!
    let targetCamPos = new THREE.Vector3(this.playerX * 0.48, 2.55, chaiBoost ? 5.65 : 4.75);
    let targetLook = new THREE.Vector3(this.playerX * 0.35, 1.38, -7.5);
    if (onScooter) {
      targetCamPos = new THREE.Vector3(this.playerX + 3.9, 1.95, 2.4);
      targetLook = new THREE.Vector3(this.playerX - 0.5, 1.32, -1.4);
    } else if (heroine) {
      targetCamPos = new THREE.Vector3(this.playerX + 3.2, 1.85, 2.65);
      targetLook = new THREE.Vector3(this.playerX, 1.42, -0.4);
    }

    this.camPos.lerp(targetCamPos, Math.min(1, rawDt * 5.6));
    this.camLook.lerp(targetLook, Math.min(1, rawDt * 6.2));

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

    const remainingM = Math.max(0, Math.round((RUN_DURATION_S - this.elapsed) * 14));
    this.cb.onProgress?.(Math.min(1, this.elapsed / RUN_DURATION_S), remainingM, chaiBoost);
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
    this.sound?.setDholActive(false);
    this.sound?.setAmbienceActive(false);
    this.clearEntities();
    this.textures?.dispose();
    disposeFaceTextureCache();
    this.renderer?.dispose();
  }
}
