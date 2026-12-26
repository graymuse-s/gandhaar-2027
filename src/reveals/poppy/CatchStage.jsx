import { useCallback, useEffect, useRef, useState } from 'react';
import PoppyCharacter from './PoppyCharacter';
import { KernelSprite, PigeonSprite, StarSilhouetteBackdrop } from './KernelArt';
import {
  CATCH_CHANTS,
  getStageForCount,
  IDLE_SLEEP_MS,
  PLAYFIELD_H,
  PLAYFIELD_W,
  POPPY_BASE_Y,
  POPPY_MAX_X,
  POPPY_MIN_X,
  STAGES,
  STREAK_THRESHOLD,
  TARGET_CATCHES,
} from './config';

let nextEntityId = 1;

/**
 * 60 FPS catching stage across 4 distinct acts:
 * 1) Gentle Rain  2) Projector Panic (wind)  3) Greedy Pigeon (tap to shoo)  4) Lights Out (glowing babies)
 * Uses rAF + direct GPU transforms on entity DOM nodes for smooth mobile performance.
 */
export default function CatchStage({ sound, reducedMotion, onAllCaught }) {
  const stageElRef = useRef(null);
  const poppyPosRef = useRef(null);
  const entityDomRef = useRef(new Map());
  const pigeonDomRef = useRef(null);

  const physicsRef = useRef({
    x: PLAYFIELD_W / 2,
    targetX: PLAYFIELD_W / 2,
    velX: 0,
    slideUntil: 0,
    slowMoUntil: 0,
    wind: 0,
    windTarget: 0,
    windFlipAt: 0,
    lastInputAt: 0,
    lastSnoreAt: 0,
    spawnAt: 0,
    pigeonNextAt: 0,
    entities: [],
    pigeon: null,
    count: 0,
    streak: 0,
    burntMistakes: 0,
    done: false,
  });

  const keysRef = useRef({ left: false, right: false });
  const stageTimerRef = useRef(null);
  const moodTimerRef = useRef(null);
  const windVisualRef = useRef(0);

  const [count, setCount] = useState(0);
  const [entitiesMeta, setEntitiesMeta] = useState([]);
  const [pigeonMeta, setPigeonMeta] = useState(null);
  const [litSegments, setLitSegments] = useState({
    feet: false,
    body: false,
    shoulders: false,
    head: false,
  });
  const [banner, setBanner] = useState('');
  const [toast, setToast] = useState(null); // { id, text, x, y, tone }
  const [mood, setMood] = useState('idle');
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [blinking, setBlinking] = useState(false);
  const [windVisual, setWindVisual] = useState(0);
  const [sliding, setSliding] = useState(false);
  const [streak, setStreak] = useState(0);
  const [feathers, setFeathers] = useState([]);
  const [sparkles, setSparkles] = useState([]);

  const activeStage = getStageForCount(count);
  const fillRatio = count / TARGET_CATCHES;

  const showToast = useCallback((text, x = PLAYFIELD_W / 2, y = 410, tone = 'gold') => {
    const id = Date.now() + Math.random();
    setToast({ id, text, x: (x / PLAYFIELD_W) * 100, y: (y / PLAYFIELD_H) * 100, tone });
    window.setTimeout(() => {
      setToast((cur) => (cur?.id === id ? null : cur));
    }, 900);
  }, []);

  const flashMood = useCallback((nextMood, ms = 680) => {
    setMood(nextMood);
    if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
    moodTimerRef.current = window.setTimeout(() => {
      setMood((m) => (m === nextMood ? 'idle' : m));
    }, ms);
  }, []);

  const showBanner = useCallback((text, ms = 2200) => {
    setBanner(text);
    if (stageTimerRef.current) window.clearTimeout(stageTimerRef.current);
    stageTimerRef.current = window.setTimeout(() => setBanner(''), ms);
  }, []);

  const burstSparkles = useCallback(
    (x, y, amount = 8, color = '#ffe074') => {
      if (reducedMotion) return;
      const base = Date.now();
      const items = Array.from({ length: amount }, (_, i) => ({
        id: `${base}-${i}`,
        left: `${Math.max(8, Math.min(92, (x / PLAYFIELD_W) * 100 + (Math.random() - 0.5) * 20))}%`,
        top: `${Math.max(10, Math.min(88, (y / PLAYFIELD_H) * 100 + (Math.random() - 0.5) * 14))}%`,
        color,
      }));
      setSparkles((prev) => [...prev.slice(-12), ...items]);
      window.setTimeout(() => {
        setSparkles((prev) => prev.filter((s) => !items.some((n) => n.id === s.id)));
      }, 650);
    },
    [reducedMotion]
  );

  // Sync stage sound (projector fan in Stage 2 & 3)
  useEffect(() => {
    const fanOn = activeStage.id === 2 || activeStage.id === 3;
    sound?.setFanActive(fanOn);
    return () => sound?.setFanActive(false);
  }, [activeStage.id, sound]);

  // Occasional cute blinking
  useEffect(() => {
    if (reducedMotion) return undefined;
    let tid;
    const loop = () => {
      tid = window.setTimeout(() => {
        setBlinking(true);
        window.setTimeout(() => setBlinking(false), 140);
        loop();
      }, 2400 + Math.random() * 2600);
    };
    loop();
    return () => window.clearTimeout(tid);
  }, [reducedMotion]);

  // Cleanup extra timers
  useEffect(
    () => () => {
      if (stageTimerRef.current) window.clearTimeout(stageTimerRef.current);
      if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
    },
    []
  );

  const registerMilestone = useCallback(
    (newCount) => {
      if (newCount === 5) {
        setLitSegments((s) => ({ ...s, feet: true }));
        sound?.stageBeacon(0);
        showBanner(STAGES[0].message, 2500);
      } else if (newCount === 10) {
        setLitSegments((s) => ({ ...s, feet: true, body: true }));
        sound?.stageBeacon(1);
        showBanner(STAGES[1].message, 2500);
      } else if (newCount === 15) {
        setLitSegments((s) => ({ ...s, feet: true, body: true, shoulders: true }));
        sound?.stageBeacon(2);
        showBanner(STAGES[2].message, 2500);
      } else if (newCount >= TARGET_CATCHES) {
        setLitSegments({ feet: true, body: true, shoulders: true, head: true });
        sound?.babyCheer();
        showBanner(STAGES[3].message, 1600);
      }
    },
    [showBanner, sound]
  );

  // Tap cheeky pigeon to shoo it!
  const handlePigeonTap = useCallback(
    (e) => {
      e.stopPropagation();
      const p = physicsRef.current;
      if (!p.pigeon || p.pigeon.offended) return;
      p.pigeon.offended = true;
      p.pigeon.vx = p.pigeon.vx >= 0 ? 340 : -340;
      p.pigeon.vy = -190;
      p.lastInputAt = performance.now();
      sound?.pigeonShoo();
      flashMood('happy', 750);
      showToast('Shoo! Shoo!', p.pigeon.x, p.pigeon.y - 24, 'pink');
      setPigeonMeta({ id: p.pigeon.id, offended: true });

      if (!reducedMotion) {
        const fid = Date.now();
        const burst = [0, 1, 2].map((i) => ({
          id: `${fid}-${i}`,
          left: `${(p.pigeon.x / PLAYFIELD_W) * 100}%`,
          top: `${(p.pigeon.y / PLAYFIELD_H) * 100}%`,
          dx: (i - 1) * 44,
        }));
        setFeathers((prev) => [...prev, ...burst]);
        window.setTimeout(() => {
          setFeathers((prev) => prev.filter((f) => !burst.some((b) => b.id === f.id)));
        }, 1200);
      }
    },
    [flashMood, reducedMotion, showToast, sound]
  );

  // Pointer & touch movement controls
  const updateTargetFromClientX = useCallback((clientX) => {
    const el = stageElRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = (clientX - rect.left) / Math.max(1, rect.width);
    const p = physicsRef.current;
    p.targetX = Math.max(POPPY_MIN_X, Math.min(POPPY_MAX_X, ratio * PLAYFIELD_W));
    const now = performance.now();
    if (now - p.lastInputAt > IDLE_SLEEP_MS) {
      sound?.wakeStartle();
      setMood('shocked');
      window.setTimeout(() => setMood('idle'), 320);
    }
    p.lastInputAt = now;
  }, [sound]);

  // Keyboard accessibility
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = true;
        physicsRef.current.lastInputAt = performance.now();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = true;
        physicsRef.current.lastInputAt = performance.now();
      } else if (e.key === ' ' && physicsRef.current.pigeon && !physicsRef.current.pigeon.offended) {
        handlePigeonTap({ stopPropagation: () => {} });
      }
    };
    const onKeyUp = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [handlePigeonTap]);

  // Main 60fps simulation loop
  useEffect(() => {
    const p = physicsRef.current;
    p.lastInputAt = performance.now();
    p.spawnAt = performance.now() + 450;
    p.pigeonNextAt = performance.now() + 1800;

    let rafId = 0;
    let lastTs = performance.now();
    let eyeSyncTs = 0;

    const pickDropKind = (stage) => {
      const r = Math.random();
      // Gently reduce burnt frequency after repeated mistakes (never an endless loop!)
      const burntAdjust = Math.max(0.03, stage.burntChance * Math.pow(0.68, p.burntMistakes));
      let acc = stage.goldenChance;
      if (r < acc) return 'golden';
      acc += burntAdjust;
      if (r < acc) return 'burnt';
      acc += stage.butterChance;
      if (r < acc) return 'butter';
      acc += stage.chilliChance;
      if (r < acc) return 'chilli';
      return 'normal';
    };

    const syncEntitiesMeta = () => {
      setEntitiesMeta(
        p.entities.map((e) => ({
          id: e.id,
          kind: e.kind,
          crying: e.state === 'crying',
        }))
      );
    };

    const tick = (now) => {
      const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      if (p.done) return;

      const isSlow = now < p.slowMoUntil;
      const dt = isSlow ? rawDt * 0.42 : rawDt;
      const stage = getStageForCount(p.count);

      // Keyboard movement
      const moveSpeed = 370 * (1 - (p.count / TARGET_CATCHES) * 0.28); // slightly heavier as she fills up!
      if (keysRef.current.left) {
        p.targetX = Math.max(POPPY_MIN_X, p.targetX - moveSpeed * rawDt);
        p.lastInputAt = now;
      }
      if (keysRef.current.right) {
        p.targetX = Math.min(POPPY_MAX_X, p.targetX + moveSpeed * rawDt);
        p.lastInputAt = now;
      }

      // Slippery butter slide physics vs responsive follow
      const isSlidingNow = now < p.slideUntil;
      if (isSlidingNow) {
        p.x += p.velX * rawDt;
        if (p.x <= POPPY_MIN_X || p.x >= POPPY_MAX_X) {
          p.x = Math.max(POPPY_MIN_X, Math.min(POPPY_MAX_X, p.x));
          p.velX = -p.velX * 0.72;
        }
      } else {
        const lerpRate = Math.max(0.14, 0.28 - (p.count / TARGET_CATCHES) * 0.11);
        const dx = p.targetX - p.x;
        p.x += dx * Math.min(1, lerpRate * (rawDt * 60));
      }

      // Update Poppy DOM position
      if (poppyPosRef.current) {
        const pctX = (p.x / PLAYFIELD_W) * 100;
        const pctY = (POPPY_BASE_Y / PLAYFIELD_H) * 100;
        const wobble = isSlidingNow ? Math.sin(now * 0.03) * 8 : (p.targetX - p.x) * 0.06;
        poppyPosRef.current.style.left = `${pctX}%`;
        poppyPosRef.current.style.top = `${pctY}%`;
        poppyPosRef.current.style.transform = `translate(-50%, -62%) rotate(${Math.max(-10, Math.min(10, wobble))}deg)`;
      }

      // Idle sleepy behaviour
      if (now - p.lastInputAt > IDLE_SLEEP_MS) {
        setMood((m) => (m === 'sleepy' ? m : 'sleepy'));
        if (now - p.lastSnoreAt > 2600) {
          p.lastSnoreAt = now;
          sound?.snore();
        }
      }

      // Stage 2 & 3 Projector fan wind changes
      if (stage.windMax > 0) {
        if (now > p.windFlipAt) {
          p.windTarget = (Math.random() * 2 - 1) * stage.windMax;
          p.windFlipAt = now + 1500 + Math.random() * 1300;
        }
        p.wind += (p.windTarget - p.wind) * dt * 2.2;
      } else {
        p.wind *= 0.9;
      }
      if (Math.abs(p.wind - windVisualRef.current) > 8 && now - eyeSyncTs > 140) {
        windVisualRef.current = p.wind;
        setWindVisual(p.wind);
      }

      // Spawn new falling kernels
      if (now >= p.spawnAt && p.entities.filter((e) => e.state === 'falling').length < 6) {
        const kind = pickDropKind(stage);
        const ent = {
          id: nextEntityId++,
          kind,
          x: 48 + Math.random() * (PLAYFIELD_W - 96),
          y: -38,
          vx: (Math.random() - 0.5) * 18,
          vy: stage.fallSpeed * (0.9 + Math.random() * 0.25),
          phase: Math.random() * Math.PI * 2,
          state: 'falling',
          expireAt: 0,
        };
        p.entities.push(ent);
        syncEntitiesMeta();
        if (kind === 'normal' && Math.random() < 0.28) sound?.babyWheee();
        if (kind === 'normal' && stage.windMax > 0 && Math.random() < 0.35) sound?.parachuteFlutter();
        p.spawnAt = now + stage.spawnMs * (0.85 + Math.random() * 0.32);
      }

      // Stage 3 Greedy Pigeon spawning & movement
      if (stage.pigeonEnabled && !p.pigeon && now >= p.pigeonNextAt) {
        const fromLeft = Math.random() < 0.5;
        p.pigeon = {
          id: nextEntityId++,
          x: fromLeft ? -56 : PLAYFIELD_W + 56,
          y: 120 + Math.random() * 130,
          vx: fromLeft ? 105 : -105,
          vy: 0,
          offended: false,
          stole: false,
        };
        sound?.pigeonFlap();
        flashMood('shocked', 620);
        setPigeonMeta({ id: p.pigeon.id, offended: false });
      }
      if (p.pigeon) {
        const pg = p.pigeon;
        pg.x += pg.vx * rawDt;
        pg.y += pg.offended ? pg.vy * rawDt : Math.sin(now * 0.008) * 32 * rawDt;

        // If un-shooed pigeon passes the middle, it cheekily snags 1 baby!
        if (!pg.offended && !pg.stole && pg.x > PLAYFIELD_W * 0.44 && pg.x < PLAYFIELD_W * 0.56) {
          pg.stole = true;
          if (p.count > 0) {
            p.count = Math.max(0, p.count - 1);
            p.streak = 0;
            setCount(p.count);
            setStreak(0);
            sound?.pigeonSteal();
            flashMood('shocked', 750);
            showToast('Hey! My baby!', pg.x, pg.y + 18, 'danger');
          }
        }

        const pEl = pigeonDomRef.current;
        if (pEl) {
          const facing = pg.vx >= 0 ? 1 : -1;
          pEl.style.left = `${(pg.x / PLAYFIELD_W) * 100}%`;
          pEl.style.top = `${(pg.y / PLAYFIELD_H) * 100}%`;
          pEl.style.transform = `translate(-50%, -50%) scaleX(${facing})`;
        }

        if (pg.x < -100 || pg.x > PLAYFIELD_W + 100 || pg.y < -90) {
          p.pigeon = null;
          setPigeonMeta(null);
          p.pigeonNextAt = now + 3200 + Math.random() * 1400;
        }
      }

      // Update falling entities & collisions
      let metaDirty = false;
      let lowestFalling = null;
      const catchHalfW = 54 + (p.count / TARGET_CATCHES) * 14;
      const catchTopY = POPPY_BASE_Y - 56;
      const catchBotY = POPPY_BASE_Y + 26;

      for (let i = p.entities.length - 1; i >= 0; i -= 1) {
        const e = p.entities[i];
        if (e.state === 'falling') {
          const drift = e.kind === 'normal' || e.kind === 'golden' ? p.wind * 0.72 : p.wind * 0.35;
          e.x += (e.vx + drift + Math.sin(now * 0.004 + e.phase) * 26) * dt;
          e.x = Math.max(28, Math.min(PLAYFIELD_W - 28, e.x));
          e.y += e.vy * dt;

          if (!lowestFalling || e.y > lowestFalling.y) lowestFalling = e;

          // Catch check inside Poppy's popcorn tub rim
          if (e.y >= catchTopY && e.y <= catchBotY && Math.abs(e.x - p.x) <= catchHalfW) {
            p.entities.splice(i, 1);
            metaDirty = true;

            if (e.kind === 'normal' || e.kind === 'golden') {
              p.count = Math.min(TARGET_CATCHES, p.count + 1);
              p.streak += 1;
              setCount(p.count);
              setStreak(p.streak);
              burstSparkles(e.x, catchTopY, e.kind === 'golden' ? 14 : 6, e.kind === 'golden' ? '#ffe66d' : '#fff5c8');

              if (e.kind === 'golden') {
                p.slowMoUntil = now + 1700;
                sound?.goldenViolin();
                flashMood('happy', 1000);
                showToast('✨ GOLDEN! +1', e.x, catchTopY - 20, 'gold');
              } else {
                sound?.catchPop(p.streak);
                flashMood('happy', 420);
                showToast(
                  p.streak >= STREAK_THRESHOLD ? 'POPPY! POPPY!' : CATCH_CHANTS[p.count % CATCH_CHANTS.length],
                  e.x,
                  catchTopY - 16,
                  p.streak >= STREAK_THRESHOLD ? 'pink' : 'cream'
                );
                if (p.streak === STREAK_THRESHOLD) sound?.babyCheer();
              }

              registerMilestone(p.count);
              if (p.count >= TARGET_CATCHES) {
                p.done = true;
                p.entities = [];
                syncEntitiesMeta();
                sound?.setFanActive(false);
                window.setTimeout(() => onAllCaught?.(), 1350);
                return;
              }
            } else if (e.kind === 'burnt') {
              p.burntMistakes += 1;
              p.count = Math.max(0, p.count - 1);
              p.streak = 0;
              setCount(p.count);
              setStreak(0);
              sound?.burntCough();
              flashMood('disgusted', 900);
              showToast('COUGH! -1', e.x, catchTopY - 20, 'danger');
            } else if (e.kind === 'butter') {
              p.slideUntil = now + 1350;
              p.velX = (Math.random() < 0.5 ? -1 : 1) * 290;
              setSliding(true);
              window.setTimeout(() => setSliding(false), 1350);
              sound?.butterSlide();
              flashMood('dizzy', 1200);
              showToast('WHOA! SLIPPERY!', e.x, catchTopY - 20, 'gold');
            } else if (e.kind === 'chilli') {
              sound?.chilliFire();
              flashMood('spicy', 950);
              showToast('SPICY! ROASTED!', e.x, catchTopY - 22, 'danger');
              // Roast nearby burnt kernels into harmless sparkles!
              for (let j = p.entities.length - 1; j >= 0; j -= 1) {
                if (p.entities[j].kind === 'burnt') {
                  burstSparkles(p.entities[j].x, p.entities[j].y, 8, '#ff9f43');
                  p.entities.splice(j, 1);
                }
              }
            }
            continue;
          }

          // Missed normal kernel hits floor -> crying recovery bounce!
          if (e.y >= PLAYFIELD_H - 42) {
            if (e.kind === 'normal') {
              e.state = 'crying';
              e.y = PLAYFIELD_H - 42;
              e.vy = -125;
              e.expireAt = now + 2600;
              metaDirty = true;
              sound?.bounceFloor();
              flashMood('embarrassed', 450);
            } else {
              p.entities.splice(i, 1);
              metaDirty = true;
            }
          }
        } else if (e.state === 'crying') {
          e.vy += 320 * dt;
          e.y += e.vy * dt;
          if (e.y >= PLAYFIELD_H - 42) {
            e.y = PLAYFIELD_H - 42;
            e.vy = -88;
          }
          // Rescue bouncing baby!
          if (Math.abs(e.x - p.x) <= catchHalfW + 14) {
            p.entities.splice(i, 1);
            metaDirty = true;
            p.count = Math.min(TARGET_CATCHES, p.count + 1);
            p.streak += 1;
            setCount(p.count);
            setStreak(p.streak);
            sound?.giggle();
            burstSparkles(e.x, e.y - 10, 9, '#9be8ff');
            showToast('RESCUED! ♥', e.x, e.y - 24, 'pink');
            registerMilestone(p.count);
            if (p.count >= TARGET_CATCHES) {
              p.done = true;
              p.entities = [];
              syncEntitiesMeta();
              sound?.setFanActive(false);
              window.setTimeout(() => onAllCaught?.(), 1350);
              return;
            }
            continue;
          }
          if (now >= e.expireAt) {
            p.entities.splice(i, 1);
            metaDirty = true;
          }
        }

        // Write entity transform directly for buttery 60fps
        const el = entityDomRef.current.get(e.id);
        if (el) {
          const rot = e.state === 'crying' ? Math.sin(now * 0.02) * 14 : Math.sin(now * 0.005 + e.phase) * 10 + p.wind * 0.14;
          el.style.left = `${(e.x / PLAYFIELD_W) * 100}%`;
          el.style.top = `${(e.y / PLAYFIELD_H) * 100}%`;
          el.style.transform = `translate(-50%, -50%) rotate(${rot}deg)`;
        }
      }

      if (metaDirty) syncEntitiesMeta();

      // Smooth eye tracking toward lowest falling kernel (throttled ~12fps for React)
      if (now - eyeSyncTs > 85) {
        eyeSyncTs = now;
        if (lowestFalling) {
          const ox = ((lowestFalling.x - p.x) / PLAYFIELD_W) * 10;
          const oy = ((lowestFalling.y - POPPY_BASE_Y) / PLAYFIELD_H) * 6;
          setEyeOffset({ x: ox, y: oy });
        } else {
          setEyeOffset({ x: 0, y: 0 });
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      sound?.setFanActive(false);
    };
  }, [burstSparkles, flashMood, onAllCaught, registerMilestone, showToast, sound]);

  const windNorm = Math.max(-1, Math.min(1, windVisual / 72));

  return (
    <div
      ref={stageElRef}
      className={`pp-catch-stage stage-${activeStage.id}${activeStage.lightsOut ? ' is-lights-out' : ''}`}
      onPointerMove={(e) => {
        if (e.pointerType === 'mouse' || e.buttons > 0) updateTargetFromClientX(e.clientX);
      }}
      onPointerDown={(e) => updateTargetFromClientX(e.clientX)}
      role="application"
      aria-label="Catch 20 falling popcorn kernel babies inside Poppy's tub"
    >
      {/* Background giant star silhouette illuminated progressively across 4 stages */}
      <StarSilhouetteBackdrop lit={litSegments} />

      {/* Warm cinema projector wind streaks in Stage 2 & 3 */}
      {(activeStage.id === 2 || activeStage.id === 3) && !reducedMotion && (
        <div className={`pp-wind-streaks${windVisual >= 0 ? ' is-right' : ' is-left'}`} aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} style={{ top: `${14 + i * 12}%`, animationDelay: `${i * 0.19}s` }} />
          ))}
        </div>
      )}

      {/* Lights Out overlay (Stage 4) keeps Poppy outline & glowing babies fair and magical! */}
      {activeStage.lightsOut && <div className="pp-lights-out-veil" aria-hidden="true" />}

      {/* Minimalist cinema HUD */}
      <div className="pp-hud">
        <div className="pp-counter" aria-live="polite">
          <span>KERNEL BABIES:</span>
          <strong key={count} className="pp-count-pop">
            {String(count).padStart(2, '0')} / {TARGET_CATCHES}
          </strong>
        </div>
        <div className="pp-act-pill">{activeStage.badge}</div>
      </div>

      {/* Tiny guidance pill & streak */}
      <div className="pp-sub-hud">
        {streak >= STREAK_THRESHOLD ? (
          <span className="pp-streak-pill">🔥 {streak}x POPPY! POPPY!</span>
        ) : (
          <span className="pp-hint-pill">{activeStage.hint}</span>
        )}
      </div>

      {/* Milestone celebration banner */}
      {banner && (
        <div className="pp-milestone-banner" role="status" aria-live="polite">
          {banner}
        </div>
      )}

      {/* Floating micro-toasts */}
      {toast && (
        <span
          key={toast.id}
          className={`pp-toast tone-${toast.tone}`}
          style={{ left: `${toast.x}%`, top: `${toast.y}%` }}
          aria-hidden="true"
        >
          {toast.text}
        </span>
      )}

      {/* Sparkle bursts */}
      {sparkles.map((s) => (
        <span key={s.id} className="pp-sparkle" style={{ left: s.left, top: s.top, color: s.color }} aria-hidden="true">
          ✦
        </span>
      ))}

      {/* Flying feathers when pigeon is shooed */}
      {feathers.map((f) => (
        <span
          key={f.id}
          className="pp-feather"
          style={{ left: f.left, top: f.top, '--dx': `${f.dx}px` }}
          aria-hidden="true"
        >
          🪶
        </span>
      ))}

      {/* Falling kernels & crying recovery babies */}
      {entitiesMeta.map((e) => (
        <div
          key={e.id}
          className={`pp-entity${e.crying ? ' is-crying' : ''}${activeStage.lightsOut ? ' is-glowing' : ''}`}
          ref={(node) => {
            if (node) entityDomRef.current.set(e.id, node);
            else entityDomRef.current.delete(e.id);
          }}
        >
          <KernelSprite kind={e.kind} glowing={activeStage.lightsOut} crying={e.crying} />
        </div>
      ))}

      {/* Cheeky tap-to-shoo Pigeon (Stage 3) */}
      {pigeonMeta && (
        <button
          key={pigeonMeta.id}
          ref={pigeonDomRef}
          type="button"
          className={`pp-pigeon-btn${pigeonMeta.offended ? ' is-offended' : ''}`}
          onClick={handlePigeonTap}
          onPointerDown={(e) => {
            e.stopPropagation();
            handlePigeonTap(e);
          }}
          aria-label="Tap the greedy pigeon to shoo it away"
        >
          <PigeonSprite offended={pigeonMeta.offended} />
          {!pigeonMeta.offended && <span className="pp-tap-tag">TAP!</span>}
        </button>
      )}

      {/* Poppy player tub */}
      <div
        ref={poppyPosRef}
        className={`pp-player${activeStage.lightsOut ? ' is-outline' : ''}`}
        style={{ left: '50%', top: `${(POPPY_BASE_Y / PLAYFIELD_H) * 100}%`, transform: 'translate(-50%, -62%)' }}
      >
        <svg viewBox="0 0 280 300" overflow="visible">
          <PoppyCharacter
            fillRatio={fillRatio}
            mood={mood}
            eyeOffset={eyeOffset}
            blinking={blinking}
            windDir={windNorm}
            sliding={sliding}
            rimBabies={Math.min(9, Math.ceil(count / 2))}
          />
        </svg>
      </div>

      {/* Subtle velvet stage floor */}
      <div className="pp-stage-floor" aria-hidden="true" />
    </div>
  );
}
