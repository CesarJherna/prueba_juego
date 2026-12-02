/**
 * Lightweight WebAudio synth — no audio files, no dependencies.
 * Handles SFX, independent volume buses and state-driven music.
 */
const MUSIC_PATTERNS = {
  menu: {
    duration: 6.2,
    roots: [110, 98, 130.81, 87.31],
    filter: 560,
    chordGain: 0.05,
    third: 1.189,
    bass: false,
    arp: false,
  },
  game: {
    duration: 4.2,
    roots: [110, 130.81, 146.83, 98],
    filter: 720,
    chordGain: 0.045,
    third: 1.189,
    bass: true,
    arp: false,
  },
  intense: {
    duration: 3.1,
    roots: [98, 116.54, 130.81, 87.31],
    filter: 900,
    chordGain: 0.048,
    third: 1.189,
    bass: true,
    arp: true,
  },
  final: {
    duration: 2.3,
    roots: [87.31, 103.83, 116.54, 98],
    filter: 1100,
    chordGain: 0.05,
    third: 1.189,
    bass: true,
    arp: true,
  },
  victory: {
    duration: 2.6,
    roots: [130.81, 164.81, 196, 261.63],
    filter: 1700,
    chordGain: 0.045,
    third: 1.26,
    bass: false,
    arp: true,
  },
  defeat: {
    duration: 3.6,
    roots: [98, 82.41, 73.42, 65.41],
    filter: 470,
    chordGain: 0.045,
    third: 1.189,
    bass: true,
    arp: false,
  },
};

export class AudioSystem {
  constructor(settings) {
    this.settings = { ...settings };
    this.ctx = null;
    this.master = null;
    this.sfxBus = null;
    this.musicBus = null;
    this.musicTimer = null;
    this.musicState = "menu";
    this.musicStep = 0;
    this.lastShotAt = 0;
    this.unlocked = false;
  }

  setSettings(settings) {
    this.settings = { ...settings };
    this.applyVolumes();
    if (this.settings.music) {
      if (this.unlocked) this.startMusic(this.musicState);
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
    if (this.settings.music) this.startMusic(this.musicState);
  }

  ensureContext() {
    if (this.ctx) return this.ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 1;
      this.master.connect(this.ctx.destination);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.connect(this.master);

      this.musicBus = this.ctx.createGain();
      this.musicBus.connect(this.master);

      this.applyVolumes();
    } catch {
      this.ctx = null;
    }
    return this.ctx;
  }

  applyVolumes() {
    if (!this.ctx || !this.sfxBus || !this.musicBus) return;
    const now = this.ctx.currentTime;
    const sfx = this.settings.sound ? Math.max(0, Math.min(1, this.settings.sfxVolume ?? 0.8)) : 0;
    const music = this.settings.music ? Math.max(0, Math.min(1, this.settings.musicVolume ?? 0.6)) : 0;
    this.sfxBus.gain.setTargetAtTime(sfx, now, 0.04);
    this.musicBus.gain.setTargetAtTime(music, now, 0.12);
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
    env.connect(this.sfxBus);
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
    env.connect(this.sfxBus);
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
          this.tone({ freq: 1100, endFreq: 760, duration: 0.05, type: "square", gain: 0.022 });
        } else if (options.towerType === "slow") {
          this.tone({ freq: 520, endFreq: 880, duration: 0.12, type: "sine", gain: 0.03 });
        } else if (options.towerType === "splash") {
          this.tone({ freq: 320, endFreq: 150, duration: 0.12, type: "triangle", gain: 0.04 });
        } else {
          this.tone({ freq: 760, endFreq: 520, duration: 0.07, type: "triangle", gain: 0.038 });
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
      case "slow":
        this.tone({ freq: 900, endFreq: 420, duration: 0.18, type: "sine", gain: 0.025 });
        break;
      case "kill": {
        const base = options.type === "heavy" ? 320 : options.type === "fast" ? 620 : 480;
        this.tone({ freq: base, endFreq: base * 0.4, duration: 0.16, type: "triangle", gain: 0.045 });
        this.noise({ duration: 0.1, gain: 0.02, filterFreq: 900 });
        break;
      }
      case "coin":
        this.tone({ freq: 1320, endFreq: 1760, duration: 0.07, type: "sine", gain: 0.022 });
        break;
      case "income":
        this.tone({ freq: 880, endFreq: 1180, duration: 0.12, type: "sine", gain: 0.025 });
        break;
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
  setMusicState(state) {
    const next = MUSIC_PATTERNS[state] ? state : "menu";
    const changed = next !== this.musicState;
    this.musicState = next;
    if (!this.settings.music) {
      this.stopMusic();
      return;
    }
    if (!this.unlocked) return;
    if (changed && (next === "victory" || next === "defeat")) {
      this.playJingle(next);
    }
    this.startMusic(next);
  }

  startMusic(state = this.musicState) {
    this.musicState = MUSIC_PATTERNS[state] ? state : this.musicState;
    const ctx = this.ensureContext();
    if (!ctx || !this.settings.music) return;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    if (this.musicTimer) return;

    this.musicStep = 0;
    this.playMusicStep();
    this.scheduleNextMusicStep();
  }

  scheduleNextMusicStep() {
    if (!this.settings.music) return;
    const pattern = MUSIC_PATTERNS[this.musicState] ?? MUSIC_PATTERNS.game;
    this.musicTimer = window.setTimeout(() => {
      this.musicTimer = null;
      if (!this.settings.music) return;
      this.playMusicStep();
      this.scheduleNextMusicStep();
    }, pattern.duration * 1000);
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  musicNote(freq, { duration = 2, gain = 0.04, type = "sine", delay = 0, filterFreq = 900 } = {}) {
    if (!this.ctx || !this.musicBus) return;
    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    filter.type = "lowpass";
    filter.frequency.value = filterFreq;
    filter.Q.value = 0.6;

    osc.type = type;
    osc.frequency.value = freq;
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), start + 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.musicBus);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  playMusicStep() {
    const pattern = MUSIC_PATTERNS[this.musicState] ?? MUSIC_PATTERNS.game;
    const root = pattern.roots[this.musicStep % pattern.roots.length];
    this.musicStep += 1;

    const chord = [root, root * pattern.third, root * 1.5];
    if (this.musicState === "victory") chord.push(root * 2);

    chord.forEach((freq, index) => {
      this.musicNote(freq, {
        duration: pattern.duration * 0.95,
        gain: pattern.chordGain / (index + 1),
        type: index === 0 ? "triangle" : "sine",
        filterFreq: pattern.filter,
      });
    });

    if (pattern.bass) {
      this.musicNote(root * 0.5, {
        duration: pattern.duration * 0.7,
        gain: pattern.chordGain * 0.9,
        type: "triangle",
        filterFreq: pattern.filter * 0.6,
      });
    }

    if (pattern.arp) {
      const arpRoots = [root * 2, root * 2.5, root * 3, root * 4];
      arpRoots.forEach((freq, index) => {
        this.musicNote(freq, {
          duration: 0.32,
          gain: pattern.chordGain * 0.35,
          type: "sine",
          delay: index * (pattern.duration / arpRoots.length) * 0.5,
          filterFreq: pattern.filter,
        });
      });
    }
  }

  playJingle(state) {
    const notes =
      state === "victory" ? [523, 659, 784, 1046] : [392, 330, 262, 196];
    notes.forEach((freq, index) => {
      this.musicNote(freq, {
        duration: state === "victory" ? 0.55 : 0.7,
        gain: 0.05,
        type: "triangle",
        delay: index * 0.18,
        filterFreq: state === "victory" ? 1800 : 620,
      });
    });
  }
}
