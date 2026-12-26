// Synthesized Web Audio cues — starts strictly after an explicit user gesture.
class MissingReelsAudio {
  constructor() {
    this.ctx = null;
    this.localMuted = false;
  }

  isMuted() {
    const globalMuted =
      typeof window !== 'undefined' && Boolean(window.__GANDHAAR_AUDIO_MUTED__);
    return this.localMuted || globalMuted;
  }

  setLocalMuted(muted) {
    this.localMuted = Boolean(muted);
    if (this.localMuted && this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  unlock() {
    if (this.isMuted()) return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  tone(freq, { start = 0, duration = 0.2, gain = 0.06, type = 'triangle', slideTo = null } = {}) {
    const ctx = this.unlock();
    if (!ctx || this.isMuted()) return;
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + duration);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.03);
  }

  noiseBurst(duration = 0.14, gain = 0.05) {
    const ctx = this.unlock();
    if (!ctx || this.isMuted()) return;
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    src.connect(g);
    g.connect(ctx.destination);
    src.start();
  }

  playGlitch() {
    this.noiseBurst(0.18, 0.06);
    this.tone(180, { duration: 0.09, gain: 0.04, type: 'square', slideTo: 92 });
  }

  playTicketWhoosh() {
    this.tone(240, { duration: 0.25, gain: 0.055, type: 'sine', slideTo: 620 });
    this.tone(587.33, { start: 0.14, duration: 0.35, gain: 0.06, type: 'triangle' });
    this.tone(880, { start: 0.26, duration: 0.45, gain: 0.045, type: 'sine' });
  }

  playSpookyChime() {
    this.tone(523.25, { duration: 0.4, gain: 0.045, type: 'sine' });
    this.tone(493.88, { start: 0.15, duration: 0.55, gain: 0.04, type: 'triangle', slideTo: 466 });
  }

  playKnock() {
    this.tone(120, { duration: 0.07, gain: 0.11, type: 'sine', slideTo: 55 });
    this.tone(112, { start: 0.14, duration: 0.07, gain: 0.1, type: 'sine', slideTo: 52 });
  }

  playThunderMagic() {
    this.noiseBurst(0.5, 0.09);
    this.tone(130, { duration: 0.5, gain: 0.08, type: 'sawtooth', slideTo: 42 });
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.tone(f, { start: 0.18 + idx * 0.08, duration: 0.45, gain: 0.045, type: 'triangle' });
    });
  }

  playEraChord(freqs = [293.66, 369.99, 440]) {
    freqs.forEach((f, idx) => {
      this.tone(f, { start: idx * 0.05, duration: 0.32, gain: 0.04, type: 'triangle' });
    });
  }

  playWrongBuzzer() {
    this.tone(190, { duration: 0.18, gain: 0.05, type: 'square', slideTo: 120 });
  }

  playPopcornBurst() {
    [0, 0.07, 0.13, 0.2, 0.28, 0.36].forEach((t) => {
      this.noiseBurst(0.05, 0.045);
      this.tone(360 + Math.random() * 440, { start: t, duration: 0.07, gain: 0.035, type: 'triangle', slideTo: 160 });
    });
    this.tone(440, { start: 0.1, duration: 0.45, gain: 0.05, type: 'sawtooth' });
    this.tone(554.37, { start: 0.22, duration: 0.45, gain: 0.05, type: 'triangle' });
    this.tone(659.25, { start: 0.34, duration: 0.65, gain: 0.06, type: 'triangle' });
  }

  playChatPing() {
    this.tone(740, { duration: 0.08, gain: 0.04, type: 'sine' });
    this.tone(987.77, { start: 0.07, duration: 0.12, gain: 0.04, type: 'sine' });
  }

  playVoiceNote() {
    [329.63, 392, 493.88, 440, 392].forEach((f, idx) => {
      this.tone(f, { start: idx * 0.12, duration: 0.18, gain: 0.04, type: 'sine' });
    });
  }

  playSealCrack() {
    this.noiseBurst(0.14, 0.07);
    this.tone(300, { duration: 0.18, gain: 0.05, type: 'triangle', slideTo: 130 });
    this.tone(659.25, { start: 0.12, duration: 0.38, gain: 0.045, type: 'sine' });
  }

  playMirrorChime() {
    [783.99, 1046.5, 1318.51].forEach((f, i) => {
      this.tone(f, { start: i * 0.06, duration: 0.5, gain: 0.04, type: 'sine' });
    });
  }

  playGrandFinale() {
    this.noiseBurst(0.28, 0.07);
    [261.63, 329.63, 392, 523.25, 659.25, 783.99].forEach((f, i) => {
      this.tone(f, { start: i * 0.09, duration: 0.85, gain: 0.055, type: i % 2 === 0 ? 'sawtooth' : 'triangle' });
    });
  }
}

export const mrAudio = new MissingReelsAudio();
