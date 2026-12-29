// Synthesized Web Audio vintage projector engine (muted until user gesture).
class CinemaProjectorAudio {
  constructor() {
    this.ctx = null;
    this.muted = true;
    this.motorOsc = null;
    this.motorGain = null;
    this.rumbleOsc = null;
    this.rumbleGain = null;
    this.burnSource = null;
    this.burnGain = null;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted) {
      this.stopAllLoops();
      if (this.ctx?.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    }
  }

  ensure() {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    } catch {
      return null;
    }
  }

  tone(freq, { start = 0, duration = 0.14, gain = 0.04, type = 'triangle', toFreq = null } = {}) {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (toFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, toFreq), t + duration);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.04);
  }

  noise(duration = 0.12, gain = 0.035, filterFreq = 1800, filterType = 'bandpass') {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, ctx.currentTime);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start();
  }

  playEngage() {
    this.noise(0.055, 0.045, 950, 'bandpass');
    this.tone(76, { duration: 0.28, gain: 0.04, type: 'sawtooth', toFreq: 142 });
  }

  setMotorLevel(speed = 0, progress = 0) {
    if (this.muted || speed <= 0.01) {
      if (this.motorGain && this.ctx) {
        this.motorGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
      }
      if (this.rumbleGain && this.ctx) {
        this.rumbleGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
      }
      return;
    }
    const ctx = this.ensure();
    if (!ctx) return;

    if (!this.motorOsc) {
      this.motorOsc = ctx.createOscillator();
      this.motorOsc.type = 'sawtooth';
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(430, ctx.currentTime);
      this.motorGain = ctx.createGain();
      this.motorGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      this.motorOsc.connect(lp);
      lp.connect(this.motorGain);
      this.motorGain.connect(ctx.destination);
      this.motorOsc.start();
    }

    if (!this.rumbleOsc) {
      this.rumbleOsc = ctx.createOscillator();
      this.rumbleOsc.type = 'triangle';
      this.rumbleGain = ctx.createGain();
      this.rumbleGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      this.rumbleOsc.connect(this.rumbleGain);
      this.rumbleGain.connect(ctx.destination);
      this.rumbleOsc.start();
    }

    const now = ctx.currentTime;
    this.motorOsc.frequency.setTargetAtTime(64 + speed * 150 + progress * 95, now, 0.05);
    this.motorGain.gain.setTargetAtTime(Math.min(0.045, 0.01 + speed * 0.025 + progress * 0.01), now, 0.05);
    this.rumbleOsc.frequency.setTargetAtTime(32 + speed * 28, now, 0.07);
    this.rumbleGain.gain.setTargetAtTime(Math.min(0.048, 0.008 + speed * 0.03), now, 0.07);
  }

  playSprocketClick(speed = 0.5, progress = 0) {
    this.noise(0.026, 0.02 + speed * 0.025, 1180 + progress * 1350, 'bandpass');
    this.tone(98 + speed * 115 + progress * 75, {
      duration: 0.03,
      gain: 0.02 + speed * 0.014,
      type: 'square',
      toFreq: 54,
    });
  }

  playBreakdown() {
    this.setMotorLevel(0, 0);
    // Heavy metallic jam & clank
    this.noise(0.22, 0.12, 680, 'lowpass');
    this.tone(240, { duration: 0.18, gain: 0.09, type: 'sawtooth', toFreq: 36 });
    this.tone(560, { start: 0.03, duration: 0.24, gain: 0.045, type: 'triangle', toFreq: 135 });
    // Reel knock
    this.tone(142, { start: 0.34, duration: 0.13, gain: 0.07, type: 'square', toFreq: 40 });
    // Film snapping & tearing rip
    this.noise(0.32, 0.095, 2200, 'bandpass');
    // Electric sparks burst
    [0.16, 0.3, 0.48, 0.68, 0.88, 1.08].forEach((offset) => {
      this.tone(1500 + Math.random() * 1500, {
        start: offset,
        duration: 0.038,
        gain: 0.028,
        type: 'square',
        toFreq: 380,
      });
    });
  }

  playFireIgnition() {
    const ctx = this.ensure();
    if (!ctx || this.muted) return;
    this.noise(1.15, 0.11, 440, 'lowpass');
    this.tone(82, { duration: 0.95, gain: 0.055, type: 'sawtooth', toFreq: 38 });
    try {
      this.stopBurnLoop();
      const dur = 3.0;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        ch[i] = Math.random() > 0.991 ? (Math.random() * 2 - 1) * 1.4 : (Math.random() * 2 - 1) * 0.24;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1080, ctx.currentTime);
      bp.Q.setValueAtTime(0.8, ctx.currentTime);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.095, ctx.currentTime + 0.18);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start();
      this.burnSource = src;
      this.burnGain = g;
    } catch {
      // ignore
    }
  }

  playPosterImpact() {
    this.tone(92, { duration: 1.2, gain: 0.095, type: 'sine', toFreq: 36 });
    this.noise(0.55, 0.06, 360, 'lowpass');
    [146.83, 220, 293.66, 369.99, 440, 587.33].forEach((f, i) => {
      this.tone(f, {
        start: 0.05 + i * 0.055,
        duration: 1.4,
        gain: 0.03,
        type: i < 2 ? 'sawtooth' : 'triangle',
      });
    });
  }

  stopBurnLoop() {
    if (this.burnSource) {
      try {
        this.burnSource.stop();
      } catch {
        // already stopped
      }
      this.burnSource = null;
      this.burnGain = null;
    }
  }

  stopAllLoops() {
    this.stopBurnLoop();
    if (this.motorGain && this.ctx) {
      try {
        this.motorGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.04);
      } catch {
        // ignore
      }
    }
    if (this.rumbleGain && this.ctx) {
      try {
        this.rumbleGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.04);
      } catch {
        // ignore
      }
    }
  }
}

export const cinemaProjectorAudio = new CinemaProjectorAudio();
