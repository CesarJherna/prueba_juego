/** Lightweight WebAudio synth — no audio files, no dependencies. */
export class AudioSystem {
  constructor(settings) {
    this.settings = { ...settings };
    this.ctx = null;
    this.master = null;
    this.musicTimer = null;
    this.musicGain = null;
    this.lastShotAt = 0;
    this.unlocked = false;
  }

  setSettings(settings) {
    this.settings = { ...settings };
    // Effects are gated in tone/noise; music has its own gain, so the master
    // stays open to keep the two toggles independent.
    if (this.settings.music) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  /** Must be called from a user gesture before audio can start. */
  unlock() {
    this.ensureContext();
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
  }

  ensureContext() {
    if (this.ctx) return this.ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
    return this.ctx;
  }

  // ---------------------------------------------------------------- primitives
  tone({ freq, endFreq, duration, type = "sine", gain = 0.08, delay = 0, when }) {
    if (!this.settings.sound) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const start = when ?? ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
    }

    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), start + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(env);
    env.connect(this.master);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  noise({ duration = 0.08, gain = 0.05, filterFreq = 1200, delay = 0 }) {
    if (!this.settings.sound) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const frames = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = filterFreq;

    const env = ctx.createGain();
    env.gain.setValueAtTime(gain, start);
    env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    source.connect(filter);
    filter.connect(env);
    env.connect(this.master);
    source.start(start);
    source.stop(start + duration + 0.02);
  }

  // ------------------------------------------------------------------- effects
  play(name, options = {}) {
    if (!this.settings.sound) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    switch (name) {
      case "shoot": {
        const now = performance.now();
        const minGap = options.towerType === "rapid" ? 90 : 55;
        if (now - this.lastShotAt < minGap) return;
        this.lastShotAt = now;
        if (options.towerType === "heavy") {
          this.tone({ freq: 240, endFreq: 90, duration: 0.18, type: "sawtooth", gain: 0.06 });
          this.noise({ duration: 0.12, gain: 0.03, filterFreq: 700 });
        } else if (options.towerType === "rapid") {
          this.tone({ freq: 1100, endFreq: 760, duration: 0.05, type: "square", gain: 0.025 });
        } else {
          this.tone({ freq: 760, endFreq: 520, duration: 0.07, type: "triangle", gain: 0.04 });
        }
        break;
      }
      case "hit":
        this.noise({ duration: 0.05, gain: 0.028, filterFreq: 1800 });
        break;
      case "splash":
        this.noise({ duration: 0.28, gain: 0.06, filterFreq: 500 });
        this.tone({ freq: 120, endFreq: 55, duration: 0.28, type: "sine", gain: 0.06 });
        break;
      case "kill": {
        const base = options.type === "heavy" ? 320 : options.type === "fast" ? 620 : 480;
        this.tone({ freq: base, endFreq: base * 0.4, duration: 0.16, type: "triangle", gain: 0.045 });
        this.noise({ duration: 0.1, gain: 0.02, filterFreq: 900 });
        break;
      }
      case "coin": {
        this.tone({ freq: 1320, endFreq: 1760, duration: 0.07, type: "sine", gain: 0.025 });
        break;
      }
      case "build":
        this.tone({ freq: 260, endFreq: 520, duration: 0.16, type: "triangle", gain: 0.05 });
        this.noise({ duration: 0.2, gain: 0.02, filterFreq: 2400, delay: 0.02 });
        break;
      case "upgrade":
        [523, 659, 784].forEach((freq, index) => {
          this.tone({ freq, duration: 0.16, type: "triangle", gain: 0.045, delay: index * 0.075 });
        });
        break;
      case "sell":
        this.tone({ freq: 520, endFreq: 300, duration: 0.18, type: "sine", gain: 0.04 });
        break;
      case "wave":
        this.tone({ freq: 90, endFreq: 180, duration: 0.5, type: "sawtooth", gain: 0.035 });
        this.tone({ freq: 180, endFreq: 320, duration: 0.6, type: "sine", gain: 0.03, delay: 0.08 });
        break;
      case "waveClear":
        [392, 523, 659, 784].forEach((freq, index) => {
          this.tone({ freq, duration: 0.22, type: "triangle", gain: 0.04, delay: index * 0.09 });
        });
        break;
      case "damage":
        this.noise({ duration: 0.22, gain: 0.07, filterFreq: 420 });
        this.tone({ freq: 110, endFreq: 70, duration: 0.3, type: "sawtooth", gain: 0.045 });
        break;
      case "denied":
        this.tone({ freq: 220, endFreq: 180, duration: 0.12, type: "square", gain: 0.03 });
        break;
      case "victory":
        [523, 659, 784, 1046].forEach((freq, index) => {
          this.tone({ freq, duration: 0.5, type: "triangle", gain: 0.05, delay: index * 0.16 });
        });
        break;
      case "defeat":
        [392, 330, 262, 196].forEach((freq, index) => {
          this.tone({ freq, duration: 0.45, type: "sawtooth", gain: 0.04, delay: index * 0.18 });
        });
        break;
      case "click":
        this.tone({ freq: 640, duration: 0.04, type: "sine", gain: 0.02 });
        break;
      default:
        break;
    }
  }

  // -------------------------------------------------------------------- music
  startMusic() {
    if (this.musicTimer) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = 0.0001;
    this.musicGain.connect(this.master);
    this.musicGain.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 2.5);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 620;
    filter.Q.value = 0.7;
    filter.connect(this.musicGain);

    const roots = [110, 130.81, 98, 146.83];
    let step = 0;

    const playChord = () => {
      if (!this.ctx || !this.musicGain) return;
      const root = roots[step % roots.length];
      step += 1;
      const chord = [root, root * 1.5, root * 2];

      chord.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = index === 0 ? "triangle" : "sine";
        osc.frequency.value = freq;
        osc.detune.value = index * 4;
        const now = ctx.currentTime;
        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(0.09 / (index + 1), now + 1.2);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 6.4);
        osc.connect(env);
        env.connect(filter);
        osc.start(now);
        osc.stop(now + 6.6);
      });
    };

    playChord();
    this.musicTimer = setInterval(playChord, 6400);
  }

  stopMusic() {
    if (!this.musicTimer) return;
    clearInterval(this.musicTimer);
    this.musicTimer = null;
    if (this.musicGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setValueAtTime(this.musicGain.gain.value || 0.0001, now);
      this.musicGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    }
    this.musicGain = null;
  }
}
