/**
 * Original Web Audio synthesizer for Poppy's Great Popcorn Sneeze.
 * Strictly respects global Audio On/Off and never autoplays before user gesture.
 */
export function createPoppySound() {
  let ctx = null;
  let muted = false;
  let noiseBuf = null;
  let unlocked = false;
  let buildNodes = null;
  let fanNodes = null;

  const ensure = () => {
    if (muted || !unlocked || typeof window === 'undefined') return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!ctx) {
      ctx = new Ctx();
      const len = Math.floor(ctx.sampleRate * 1.4);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const tone = (freq, dur = 0.14, type = 'triangle', delay = 0, slide = freq, vol = 0.1) => {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(40, freq), t);
    o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.016, dur * 0.28));
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.025);
  };

  const noise = (dur = 0.16, freq = 1800, Q = 1.4, vol = 0.06, delay = 0, type = 'bandpass') => {
    const c = ensure();
    if (!c || !noiseBuf) return;
    const t = c.currentTime + delay;
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const filter = c.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(freq, t);
    filter.Q.value = Q;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter).connect(g).connect(c.destination);
    src.start(t, Math.random() * 0.4, dur + 0.03);
  };

  const haptic = (pattern) => {
    if (muted || typeof navigator === 'undefined') return;
    try {
      navigator.vibrate?.(pattern);
    } catch {
      // ignore unsupported devices
    }
  };

  const stopSneezeBuild = () => {
    if (!buildNodes) return;
    try {
      buildNodes.osc.stop();
      buildNodes.src.stop();
    } catch {
      // already stopped
    }
    buildNodes = null;
  };

  const stopFan = () => {
    if (!fanNodes) return;
    try {
      fanNodes.src.stop();
    } catch {
      // already stopped
    }
    fanNodes = null;
  };

  return {
    setMuted(next) {
      muted = Boolean(next);
      if (muted) {
        stopSneezeBuild();
        stopFan();
      }
    },
    unlock() {
      unlocked = true;
      ensure();
    },
    button() {
      tone(460, 0.09, 'sine', 0, 780, 0.09);
      haptic(10);
    },
    curtainBoing() {
      tone(150, 0.34, 'triangle', 0, 320, 0.12);
      tone(320, 0.28, 'sine', 0.09, 130, 0.09);
      noise(0.14, 700, 1.0, 0.07);
    },
    parachuteFlutter() {
      noise(0.1, 2200, 2.2, 0.03);
    },
    babyWheee() {
      tone(660, 0.14, 'sine', 0, 1080, 0.055);
      tone(980, 0.12, 'sine', 0.08, 1240, 0.045);
    },
    catchPop(streak = 1) {
      const boost = Math.min(260, streak * 26);
      tone(420 + boost, 0.08, 'triangle', 0, 940 + boost, 0.11);
      noise(0.045, 3200, 1.8, 0.05);
      haptic(12);
    },
    giggle() {
      [620, 780, 710, 960].forEach((f, i) => tone(f, 0.07, 'sine', i * 0.058, f * 1.15, 0.065));
    },
    bounceFloor() {
      tone(290, 0.12, 'sine', 0, 140, 0.08);
      tone(210, 0.14, 'triangle', 0.09, 320, 0.06);
    },
    setFanActive(active) {
      if (!active || muted) {
        stopFan();
        return;
      }
      if (fanNodes) return;
      const c = ensure();
      if (!c || !noiseBuf) return;
      const src = c.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;
      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      const g = c.createGain();
      g.gain.setValueAtTime(0.001, c.currentTime);
      g.gain.linearRampToValueAtTime(0.03, c.currentTime + 0.35);
      src.connect(filter).connect(g).connect(c.destination);
      src.start();
      fanNodes = { src, g };
    },
    pigeonFlap() {
      noise(0.09, 1200, 1.2, 0.065, 0);
      noise(0.09, 1400, 1.2, 0.055, 0.11);
      tone(440, 0.08, 'triangle', 0, 310, 0.045);
    },
    pigeonShoo() {
      tone(720, 0.12, 'triangle', 0, 1180, 0.08);
      tone(1040, 0.15, 'sine', 0.07, 520, 0.07);
      noise(0.18, 1700, 1.1, 0.07, 0.04);
      haptic([14, 18, 14]);
    },
    pigeonSteal() {
      tone(520, 0.18, 'sawtooth', 0, 210, 0.06);
      tone(320, 0.22, 'triangle', 0.08, 140, 0.07);
    },
    goldenViolin() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
        tone(f, 0.32, 'sawtooth', i * 0.075, f * 1.015, 0.038)
      );
      [1568, 2093].forEach((f, i) => tone(f, 0.28, 'sine', 0.24 + i * 0.06, f * 1.02, 0.045));
      haptic([18, 20, 28]);
    },
    burntCough() {
      noise(0.14, 920, 0.9, 0.11, 0);
      tone(220, 0.16, 'sawtooth', 0.03, 95, 0.08);
      noise(0.12, 760, 1.0, 0.09, 0.15);
      haptic(30);
    },
    butterSlide() {
      tone(580, 0.42, 'sine', 0, 140, 0.08);
      tone(310, 0.36, 'triangle', 0.14, 720, 0.055);
      noise(0.28, 2800, 3.0, 0.035);
    },
    chilliFire() {
      noise(0.32, 1100, 0.7, 0.13, 0, 'bandpass');
      tone(420, 0.22, 'sawtooth', 0, 880, 0.06);
      tone(920, 0.16, 'triangle', 0.1, 1440, 0.05);
      haptic([20, 16, 25]);
    },
    babyCheer() {
      [587, 784, 587, 784, 1047].forEach((f, i) =>
        tone(f, 0.14, 'triangle', i * 0.11, f * 1.06, 0.07)
      );
    },
    snore() {
      noise(0.42, 420, 2.1, 0.04, 0, 'lowpass');
      tone(130, 0.36, 'sine', 0, 92, 0.035);
    },
    wakeStartle() {
      tone(420, 0.1, 'triangle', 0, 920, 0.08);
    },
    stageBeacon(stageIdx = 0) {
      const base = 392 + stageIdx * 80;
      [base, base * 1.25, base * 1.5].forEach((f, i) => tone(f, 0.22, 'triangle', i * 0.065, f, 0.07));
    },
    startSneezeBuild() {
      stopSneezeBuild();
      const c = ensure();
      if (!c || !noiseBuf) return;
      const osc = c.createOscillator();
      const oscGain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(180, c.currentTime);
      oscGain.gain.setValueAtTime(0.012, c.currentTime);
      osc.connect(oscGain).connect(c.destination);

      const src = c.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(620, c.currentTime);
      filter.Q.value = 1.6;
      const nGain = c.createGain();
      nGain.gain.setValueAtTime(0.01, c.currentTime);
      src.connect(filter).connect(nGain).connect(c.destination);

      osc.start();
      src.start();
      buildNodes = { osc, oscGain, src, filter, nGain };
    },
    updateSneezeBuild(progress) {
      if (!buildNodes || !ctx) return;
      const p = Math.max(0, Math.min(1, progress));
      const now = ctx.currentTime;
      buildNodes.osc.frequency.setTargetAtTime(180 + p * 740, now, 0.04);
      buildNodes.oscGain.gain.setTargetAtTime(0.015 + p * 0.08, now, 0.04);
      buildNodes.filter.frequency.setTargetAtTime(620 + p * 2100, now, 0.04);
      buildNodes.nGain.gain.setTargetAtTime(0.01 + p * 0.075, now, 0.04);
    },
    stopSneezeBuild,
    sneezeFail() {
      stopSneezeBuild();
      tone(520, 0.12, 'triangle', 0, 210, 0.075);
      noise(0.11, 1600, 1.3, 0.055);
    },
    sneezeBlast() {
      stopSneezeBuild();
      noise(0.55, 1900, 0.6, 0.2, 0, 'bandpass');
      noise(0.65, 520, 0.8, 0.18, 0.04, 'lowpass');
      tone(680, 0.18, 'sawtooth', 0, 95, 0.13);
      tone(220, 0.42, 'triangle', 0.06, 55, 0.14);
      haptic([40, 20, 80]);
    },
    popcornSplat() {
      for (let i = 0; i < 6; i += 1) {
        tone(340 + Math.random() * 480, 0.07, 'sine', i * 0.045, 180 + Math.random() * 140, 0.055);
      }
    },
    wipeTick() {
      noise(0.065, 2900 + Math.random() * 600, 2.4, 0.04);
    },
    revealFanfare() {
      noise(0.45, 1600, 0.9, 0.08);
      [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone(f, 0.72, 'triangle', 0.05 + i * 0.065, f * 1.006, 0.07)
      );
      haptic([24, 24, 48]);
    },
    cameraFlash() {
      noise(0.06, 3600, 1.2, 0.12);
      tone(980, 0.06, 'sine', 0.01, 320, 0.06);
    },
    close() {
      stopSneezeBuild();
      stopFan();
      if (ctx) {
        ctx.close().catch(() => {});
        ctx = null;
        noiseBuf = null;
      }
    },
  };
}
