/**
 * Original Web Audio synthesizer for Bubbly the Star.
 * Respects global Audio On/Off strictly (zero copyrighted audio).
 */
export function createBubblySound() {
  let ctx = null;
  let muted = false;
  let noiseBuf = null;

  const ensure = () => {
    if (muted) return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!ctx) {
      ctx = new Ctx();
      const len = Math.floor(ctx.sampleRate * 0.8);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  };

  const tone = (freq, dur = 0.14, type = "triangle", delay = 0, slide = freq, vol = 0.11) => {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(40, freq), t);
    o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.015, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  };

  const noise = (dur = 0.18, filterFreq = 1800, Q = 1.6, vol = 0.06, delay = 0) => {
    const c = ensure();
    if (!c || !noiseBuf) return;
    const t = c.currentTime + delay;
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(filterFreq, t);
    f.Q.value = Q;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f).connect(g).connect(c.destination);
    src.start(t, Math.random() * 0.3, dur + 0.02);
  };

  const haptic = (pattern) => {
    if (muted) return;
    try {
      navigator.vibrate?.(pattern);
    } catch {
      // ignore unsupported devices
    }
  };

  return {
    setMuted(next) {
      muted = Boolean(next);
    },
    unlock() {
      ensure();
    },
    button() {
      tone(440, 0.08, "sine", 0, 740, 0.09);
      haptic(10);
    },
    pop() {
      tone(380, 0.09, "sine", 0, 920, 0.1);
    },
    gibberish() {
      tone(470 + Math.random() * 340, 0.05, "square", 0, 520 + Math.random() * 240, 0.032);
    },
    giggle() {
      [580, 760, 660, 910].forEach((f, i) => tone(f, 0.075, "sine", i * 0.065, f * 1.18, 0.085));
      haptic([12, 20, 12]);
    },
    slap() {
      noise(0.11, 1400, 1.2, 0.14);
      tone(210, 0.14, "sawtooth", 0, 70, 0.12);
      haptic(35);
    },
    snap() {
      tone(720, 0.06, "triangle", 0, 1180, 0.12);
      noise(0.04, 3400, 2.2, 0.06);
      haptic(16);
    },
    sparkle() {
      [1046, 1318, 1568, 2093].forEach((f, i) => tone(f, 0.16, "sine", i * 0.045, f * 1.03, 0.055));
    },
    yes() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, "triangle", i * 0.075, f, 0.1));
      haptic([15, 25, 22]);
    },
    wrong() {
      tone(300, 0.34, "sawtooth", 0, 88, 0.095);
      tone(220, 0.24, "triangle", 0.08, 72, 0.07);
      haptic(40);
    },
    jhumka() {
      [1860, 2220, 2640, 2090, 2790].forEach((f, i) => tone(f, 0.13, "sine", i * 0.055, f * 1.01, 0.05));
    },
    violin() {
      [440, 523, 659, 784, 698, 784, 880].forEach((f, i) =>
        tone(f, 0.24, "sawtooth", i * 0.11, f * 1.02, 0.042)
      );
    },
    mouse() {
      [1400, 1680, 1520].forEach((f, i) => tone(f, 0.055, "sine", i * 0.06, f * 1.25, 0.065));
      noise(0.14, 2400, 1.8, 0.045, 0.12);
    },
    cat() {
      tone(680, 0.18, "triangle", 0, 980, 0.09);
      tone(980, 0.22, "triangle", 0.16, 460, 0.08);
    },
    sneeze() {
      tone(320, 0.16, "sine", 0, 560, 0.07);
      noise(0.28, 2600, 0.9, 0.15, 0.18);
      tone(420, 0.2, "triangle", 0.22, 110, 0.09);
      haptic([20, 15, 45]);
    },
    spotlightClunk() {
      tone(140, 0.12, "square", 0, 58, 0.11);
      noise(0.08, 900, 1.5, 0.09);
    },
    retake() {
      tone(380, 0.22, "sawtooth", 0, 210, 0.09);
      tone(280, 0.28, "sawtooth", 0.18, 95, 0.09);
      haptic([30, 30, 30]);
    },
    hookStep() {
      [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) =>
        tone(f, 0.24, "square", i * 0.12, f, 0.055)
      );
    },
    scratch() {
      tone(1300, 0.42, "sawtooth", 0, 58, 0.095);
      noise(0.26, 2200, 1.4, 0.09);
    },
    step(delay = 0) {
      tone(92, 0.14, "sine", delay, 38, 0.16);
    },
    marqueeTick(idx = 0) {
      tone(480 + idx * 55, 0.07, "triangle", 0, 520 + idx * 55, 0.06);
    },
    finale() {
      noise(0.55, 1600, 0.8, 0.09);
      [261.63, 329.63, 392, 523.25, 659.25, 783.99].forEach((f, i) =>
        tone(f, 0.85, "triangle", 0.08 + i * 0.06, f, 0.075)
      );
      haptic([25, 30, 45]);
    },
    shutter() {
      noise(0.06, 3600, 1.2, 0.11);
      tone(900, 0.05, "sine", 0.02, 260, 0.06);
    },
    close() {
      if (ctx) {
        ctx.close().catch(() => {});
        ctx = null;
        noiseBuf = null;
      }
    },
  };
}
