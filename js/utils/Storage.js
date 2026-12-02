import { GAME_CONFIG } from "../config.js";

/** Thin localStorage wrapper that must never break the game. */
export class Storage {
  static readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  static writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be unavailable (private mode / quota). Ignore silently.
    }
  }

  static loadSettings() {
    const saved = Storage.readJSON(GAME_CONFIG.storageKeys.settings, {});
    return { ...GAME_CONFIG.defaultSettings, ...saved };
  }

  static saveSettings(settings) {
    Storage.writeJSON(GAME_CONFIG.storageKeys.settings, settings);
  }

  static loadRecords() {
    try {
      const score = Number(localStorage.getItem(GAME_CONFIG.storageKeys.highScore) || 0);
      const wave = Number(localStorage.getItem(GAME_CONFIG.storageKeys.highWave) || 0);
      return {
        highScore: Number.isFinite(score) ? score : 0,
        highWave: Number.isFinite(wave) ? wave : 0,
      };
    } catch {
      return { highScore: 0, highWave: 0 };
    }
  }

  static saveRecord(score, wave) {
    const records = Storage.loadRecords();
    const nextScore = Math.max(records.highScore, Math.round(score));
    const nextWave = Math.max(records.highWave, Math.round(wave));
    try {
      localStorage.setItem(GAME_CONFIG.storageKeys.highScore, String(nextScore));
      localStorage.setItem(GAME_CONFIG.storageKeys.highWave, String(nextWave));
    } catch {
      // Ignore storage failures.
    }
    return { highScore: nextScore, highWave: nextWave };
  }

  static resetRecords() {
    try {
      localStorage.removeItem(GAME_CONFIG.storageKeys.highScore);
      localStorage.removeItem(GAME_CONFIG.storageKeys.highWave);
    } catch {
      // Ignore storage failures.
    }
  }
}
