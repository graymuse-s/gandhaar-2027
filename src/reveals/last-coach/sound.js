/**
 * Original Web Audio synthesizer for Last Coach to Gandhaar.
 * Zero copyrighted music/samples; strictly respects global Audio On/Off.
 */
export function createLastCoachSound() {
  let ctx = null;
  let muted = false;
  let unlocked = false;
  let noiseBuf = null;
  let trainNodes = null;
  let tensionNodes = null;

  const ensure = () => {
    if (muted || !unlocked || typeof window === 'undefined') return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!ctx) {
      ctx = new Ctx();
      const len = Math.floor(ctx.sampleRate * 1.6);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i += 1) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  };

  const tone = (freq, dur = 0.14, type = 'triangle', delay = 0, slide = freq, vol = 0.09) => {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(40, freq), t);
    o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.015, dur * 0.28));
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.03);
  };

  const noise = (dur = 0.14, freq = 1400, Q = 1.4, vol = 0.055, delay = 0, type = 'bandpass') => {
    const c = ensure();
    if (!c || !noiseBuf) return;
    const t = c.currentTime + delay;
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    f.Q.value = Q;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f).connect(g).connect(c.destination);
    src.start(t, Math.random() * 0.4, dur + 0.03);
  };

  const haptic = (pattern) => {
    if (muted || typeof navigator === 'undefined') return;
    try {
      navigator.vibrate?.(pattern);
    } catch {
      // ignore unsupported
    }
  };

  const stopTrainBed = () => {
    if (!trainNodes) return;
    try {
      trainNodes.src.stop();
    } catch {
      // stopped
    }
    trainNodes = null;
  };

  const stopTension = () => {
    if (!tensionNodes) return;
    try {
      tensionNodes.osc.stop();
      tensionNodes.osc2.stop();
    } catch {
      // stopped
    }
    tensionNodes = null;
  };

  return {
    setMuted(next) {
      muted = Boolean(next);
      if (muted) {
        stopTrainBed();
        stopTension();
      }
    },
    unlock() {
      unlocked = true;
      ensure();
    },
    setAmbienceActive(active) {
      if (!active || muted) {
        stopTrainBed();
        return;
      }
      if (trainNodes) return;
      const c = ensure();
      if (!c || !noiseBuf) return;
      const src = c.createBufferSource();
      src.buffer = noiseBuf;
      src.loop = true;
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 180;
      const g = c.createGain();
      g.gain.setValueAtTime(0.001, c.currentTime);
      g.gain.linearRampToValueAtTime(0.042, c.currentTime + 0.6);
      src.connect(lp).connect(g).connect(c.destination);
      src.start();
      trainNodes = { src, g };
    },
    button() {
      tone(480, 0.09, 'sine', 0, 760, 0.085);
      haptic(10);
    },
    step() {
      noise(0.045, 520 + Math.random() * 160, 1.2, 0.032, 0, 'lowpass');
    },
    laneSwipe() {
      tone(320, 0.075, 'sine', 0, 560, 0.045);
    },
    jump() {
      tone(290, 0.16, 'triangle', 0, 680, 0.08);
      noise(0.09, 1800, 1.5, 0.035);
      haptic(10);
    },
    slide() {
      noise(0.24, 980, 0.9, 0.065);
      tone(280, 0.16, 'sine', 0, 140, 0.05);
    },
    stumble() {
      tone(190, 0.24, 'sawtooth', 0, 68, 0.11);
      noise(0.16, 620, 1.0, 0.09);
      haptic([35, 25, 35]);
    },
    shieldSave() {
      [784, 1046, 1318].forEach((f, i) => tone(f, 0.12, 'triangle', i * 0.04, f * 1.04, 0.075));
      haptic(16);
    },
    phoneRing() {
      [880, 1175, 880, 1175].forEach((f, i) => tone(f, 0.11, 'sine', i * 0.14, f, 0.065));
    },
    chatPing() {
      tone(988, 0.08, 'sine', 0, 1318, 0.065);
      tone(1318, 0.1, 'sine', 0.09, 1568, 0.055);
    },
    auntyAlert() {
      tone(520, 0.12, 'triangle', 0, 410, 0.07);
      tone(420, 0.18, 'triangle', 0.12, 310, 0.065);
    },
    chaiBoost() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.14, 'triangle', i * 0.06, f * 1.1, 0.08));
      noise(0.18, 2800, 2.0, 0.04);
      haptic([14, 14, 24]);
    },
    scooterHorn() {
      tone(510, 0.11, 'sawtooth', 0, 520, 0.06);
      tone(640, 0.11, 'sawtooth', 0, 650, 0.048);
      tone(510, 0.16, 'sawtooth', 0.16, 525, 0.062);
      tone(640, 0.16, 'sawtooth', 0.16, 655, 0.05);
      haptic([20, 20, 30]);
    },
    safetyPin() {
      tone(1120, 0.09, 'sine', 0, 1680, 0.075);
      tone(1480, 0.12, 'triangle', 0.05, 1980, 0.065);
    },
    heroineViolin() {
      [440, 554.37, 659.25, 880, 987.77, 1108.73].forEach((f, i) =>
        tone(f, 0.42, 'sawtooth', i * 0.095, f * 1.015, 0.032)
      );
      noise(0.45, 1500, 1.8, 0.035);
    },
    goatBleat() {
      tone(420, 0.08, 'sawtooth', 0, 390, 0.045);
      tone(440, 0.08, 'sawtooth', 0.09, 370, 0.045);
      tone(410, 0.12, 'sawtooth', 0.18, 340, 0.04);
    },
    trainHorn() {
      tone(196, 0.72, 'sawtooth', 0, 192, 0.072);
      tone(247, 0.72, 'sawtooth', 0, 243, 0.055);
      noise(0.55, 420, 1.2, 0.035);
    },
    startTension() {
      stopTension();
      const c = ensure();
      if (!c) return;
      const osc = c.createOscillator();
      const osc2 = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      osc2.type = 'sine';
      osc.frequency.setValueAtTime(196, c.currentTime);
      osc2.frequency.setValueAtTime(293.66, c.currentTime);
      g.gain.setValueAtTime(0.015, c.currentTime);
      osc.connect(g);
      osc2.connect(g);
      g.connect(c.destination);
      osc.start();
      osc2.start();
      tensionNodes = { osc, osc2, g };
    },
    updateTension(progress) {
      if (!tensionNodes || !ctx) return;
      const p = Math.max(0, Math.min(1, progress));
      const now = ctx.currentTime;
      tensionNodes.osc.frequency.setTargetAtTime(196 + p * 196, now, 0.05);
      tensionNodes.osc2.frequency.setTargetAtTime(293.66 + p * 293, now, 0.05);
      tensionNodes.g.gain.setTargetAtTime(0.02 + p * 0.06, now, 0.05);
    },
    stopTension,
    handSlip() {
      stopTension();
      tone(420, 0.24, 'triangle', 0, 180, 0.08);
    },
    handsLock() {
      stopTension();
      stopTrainBed();
      [261.63, 329.63, 392.0, 523.25, 659.25].forEach((f, i) =>
        tone(f, 0.95, 'triangle', 0.04 + i * 0.06, f * 1.005, 0.07)
      );
      haptic([28, 22, 55]);
    },
    flipTick() {
      noise(0.032, 2600, 2.4, 0.035);
    },
    cameraFlash() {
      noise(0.065, 3400, 1.1, 0.11);
      tone(920, 0.05, 'sine', 0.01, 280, 0.05);
    },
    close() {
      stopTrainBed();
      stopTension();
      if (ctx) {
        ctx.close().catch(() => {});
        ctx = null;
        noiseBuf = null;
      }
    },
  };
}
