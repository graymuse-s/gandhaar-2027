// Upbeat cinema premiere fanfare + clapper snap (2.2s per cycle)
class CinemaAudioEngine {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.loopTimer = null;
        this.cycleDurationMs = 2200;
        this._boundMuteListener = null;

        const shouldLockIntro =
            typeof window !== 'undefined' &&
            (performance.getEntriesByType('navigation')[0]?.type === 'reload' ||
                !sessionStorage.getItem('introSeen'));
        this.introLocked = Boolean(shouldLockIntro);

        if (typeof window !== 'undefined') {
            if (this.introLocked) {
                window.__GANDHAAR_INTRO_ACTIVE__ = true;
            }
            this.muted = Boolean(window.__GANDHAAR_AUDIO_MUTED__);
            this._boundMuteListener = (e) => {
                this.setMuted(Boolean(e?.detail?.muted));
            };
            this._boundIntroListener = (e) => {
                const active = Boolean(e?.detail?.active);
                this.setIntroLocked(active);
            };
            window.addEventListener('gandhaar:audio-mute', this._boundMuteListener);
            window.addEventListener('gandhaar:intro-state', this._boundIntroListener);
        }
    }

    setIntroLocked(locked) {
        this.introLocked = Boolean(locked);
        if (this.introLocked) {
            this.stopLoadingLoop();
        }
    }

    isMuted() {
        const globalMuted =
            typeof window !== 'undefined' &&
            (Boolean(window.__GANDHAAR_AUDIO_MUTED__) ||
                Boolean(window.__GANDHAAR_INTRO_ACTIVE__) ||
                Boolean(this.introLocked));
        return this.muted || globalMuted;
    }

    init() {
        if (this.isMuted()) return;
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            this.ctx = new AudioCtx();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => { });
        }
    }

    setMuted(muteState) {
        this.muted = Boolean(muteState);
        if (this.muted) {
            this.stopLoadingLoop();
            if (this.ctx && this.ctx.state === 'running') {
                this.ctx.suspend().catch(() => { });
            }
        } else if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => { });
        }
    }

    playTone(
        freq,
        startOffset,
        duration,
        volume = 0.065,
        type = 'sawtooth',
        cutoffStart = 1100,
        cutoffEnd = 3400
    ) {
        if (this.isMuted() || !this.ctx) return;
        const now = this.ctx.currentTime + startOffset;

        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(cutoffStart, now);
        filter.frequency.exponentialRampToValueAtTime(
            cutoffEnd,
            now + Math.min(duration * 0.4, 0.18)
        );
        filter.frequency.exponentialRampToValueAtTime(750, now + duration);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(volume, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + duration + 0.03);
    }

    playTick(startOffset, volume = 0.025) {
        if (this.isMuted() || !this.ctx) return;
        const now = this.ctx.currentTime + startOffset;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1040, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.035);

        gain.gain.setValueAtTime(volume, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.045);
    }

    // Plays one complete 2.2s cinema flourish cycle
    // Plays one complete 2.2s cinema flourish cycle
    playPremiereFlourish() {
        if (this.isMuted()) return;
        try {
            this.init();
            if (!this.ctx || this.isMuted()) return;

            // Clapperboard snap at start
            this.playTone(195, 0.0, 0.075, 0.14, 'square', 1500, 420);

            // Upbeat cinema fanfare motif (0.10s -> 2.05s)
            this.playTone(293.66, 0.10, 0.2, 0.07, 'sawtooth', 1100, 3200); // D4
            this.playTone(369.99, 0.30, 0.2, 0.07, 'sawtooth', 1200, 3400); // F#4
            this.playTone(440.00, 0.50, 0.32, 0.08, 'sawtooth', 1400, 3600); // A4
            this.playTone(587.33, 0.85, 0.24, 0.075, 'triangle', 1300, 3500); // D5
            this.playTone(659.25, 1.12, 0.24, 0.075, 'triangle', 1400, 3700); // E5
            this.playTone(739.99, 1.40, 0.65, 0.08, 'sawtooth', 1500, 4100); // F#5 climax
            this.playTone(587.33, 1.44, 0.65, 0.06, 'triangle', 1200, 3200); // D5 harmony

            // Crisp upbeat ticks
            for (let t = 0.10; t <= 1.95; t += 0.26) {
                this.playTick(t, 0.022);
            }
        } catch {
            // Ignore if audio context is blocked before user gesture
        }
    }
    // Swell-and-launch cue timed to beam convergence
    playBeamConvergence() {
        if (this.isMuted()) return;
        try {
            this.init();
            if (!this.ctx || this.isMuted()) return;
            const now = this.ctx.currentTime;

            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(140, now);
            osc.frequency.exponentialRampToValueAtTime(420, now + 0.55);
            osc.frequency.exponentialRampToValueAtTime(220, now + 0.85);

            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(0.08, now + 0.5);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.92);
        } catch {
            // Ignore if audio context is blocked before user gesture
        }
    }

    startLoadingLoop() {
        this.stopLoadingLoop();
        if (this.isMuted()) return;
        this.playPremiereFlourish();
        this.loopTimer = setInterval(() => {
            if (this.isMuted()) {
                this.stopLoadingLoop();
                return;
            }
            this.playPremiereFlourish();
        }, this.cycleDurationMs);
    }

    stopLoadingLoop() {
        if (this.loopTimer) {
            clearInterval(this.loopTimer);
            this.loopTimer = null;
        }
    }
}

export const cinemaAudio = new CinemaAudioEngine();