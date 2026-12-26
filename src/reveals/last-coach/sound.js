/**
 * Original Bollywood-inspired Web Audio soundscape for Simran's Last Train to Gandhaar.
 * Includes dhol-style percussion build, station whistle, beat drop & celebration chords.
 * Strictly zero copyrighted songs/samples; respects global Audio On/Off.
 */
export function createLastCoachSound() {
  let ctx = null;
  let muted = false;
  let unlocked = false;
  let noiseBuf = null;
  let trainNodes = null;
  let dholTimer = null;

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

  const stopDhol = () => {
    if (dholTimer) {
      window.clearInterval(dholTimer);
      dholTimer = null;
    }
  };

  return {
    setMuted(next) {
      muted = Boolean(next);
      if (muted) {
        stopTrainBed();
        stopDhol();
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
      g.gain.linearRampToValueAtTime(0.04, c.currentTime + 0.6);
      src.connect(lp).connect(g).connect(c.destination);
      src.start();
      trainNodes = { src, g };
    },
    // Original rhythmic dhol-style percussion loop for Stage 4 urgency!
    setDholActive(active, tempoMs = 240) {
      if (!active || muted) {
        stopDhol();
        return;
      }
      if (dholTimer) return;
      let beat = 0;
      dholTimer = window.setInterval(() => {
        if (muted) {
          stopDhol();
          return;
        }
        const m = beat % 4;
        if (m === 0) tone(118, 0.16, 'sine', 0, 56, 0.14); // deep dha!
        else if (m === 1) noise(0.07, 1600, 1.4, 0.055); // crisp ti
        else if (m === 2) {
          tone(132, 0.12, 'sine', 0, 68, 0.12);
          noise(0.06, 2200, 1.8, 0.045, 0.06);
        } else noise(0.09, 1900, 1.4, 0.065);
        beat += 1;
      }, tempoMs);
    },
    alarmRing() {
      [988, 1318, 988, 1318].forEach((f, i) => tone(f, 0.09, 'square', i * 0.11, f, 0.045));
    },
    button() {
      tone(480, 0.09, 'sine', 0, 760, 0.085);
      haptic(10);
    },
    step() {
      noise(0.04, 520 + Math.random() * 140, 1.2, 0.028, 0, 'lowpass');
    },
    laneSwipe() {
      tone(340, 0.07, 'sine', 0, 580, 0.045);
    },
    jump() {
      tone(290, 0.16, 'triangle', 0, 700, 0.08);
      noise(0.09, 1800, 1.5, 0.035);
      haptic(10);
    },
    slide() {
      noise(0.22, 980, 0.9, 0.06);
      tone(280, 0.15, 'sine', 0, 140, 0.05);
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
      haptic([20, 20, 30]);
    },
    safetyPin() {
      tone(1120, 0.09, 'sine', 0, 1680, 0.075);
      tone(1480, 0.12, 'triangle', 0.05, 1980, 0.065);
    },
    heroineViolin() {
      [440, 554.37, 659.25, 880, 987.77, 1108.73].forEach((f, i) =>
        tone(f, 0.4, 'sawtooth', i * 0.09, f * 1.015, 0.034)
      );
      noise(0.42, 1500, 1.8, 0.035);
    },
    goatBleat() {
      tone(420, 0.08, 'sawtooth', 0, 390, 0.045);
      tone(440, 0.08, 'sawtooth', 0.09, 370, 0.045);
    },
    trainHorn() {
      tone(196, 0.78, 'sawtooth', 0, 192, 0.075);
      tone(247, 0.78, 'sawtooth', 0, 243, 0.058);
      noise(0.55, 420, 1.2, 0.04);
    },
    announcementChime() {
      [587.33, 783.99, 1046.5].forEach((f, i) => tone(f, 0.28, 'sine', i * 0.18, f, 0.065));
    },
    handsLock() {
      tone(130, 0.28, 'sine', 0, 62, 0.15);
      [293.66, 440, 587.33, 739.99].forEach((f, i) =>
        tone(f, 0.55, 'triangle', 0.03 + i * 0.05, f * 1.01, 0.068)
      );
      haptic([28, 22, 55]);
    },
    // BIG BOLLYWOOD DHAMAKA BEAT DROP for the star/crew reveal!
    dhamakaReveal() {
      stopDhol();
      tone(98, 0.45, 'sine', 0, 44, 0.22); // bass drop!
      noise(0.55, 1800, 0.8, 0.11, 0);
      [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone(f, 0.92, 'triangle', 0.04 + i * 0.055, f * 1.006, 0.075)
      );
      haptic([40, 20, 60]);
    },
    celebrationPulse() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone(f, 0.24, 'triangle', i * 0.08, f * 1.03, 0.06)
      );
      tone(118, 0.16, 'sine', 0, 58, 0.13);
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
      stopDhol();
      if (ctx) {
        ctx.close().catch(() => {});
        ctx = null;
        noiseBuf = null;
      }
    },
  };
}
