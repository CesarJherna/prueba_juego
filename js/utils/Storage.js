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

  static clampVolume(value, fallback) {
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.max(0, Math.min(1, number));
  }

  static loadSettings() {
    const saved = Storage.readJSON(GAME_CONFIG.storageKeys.settings, {});
    const merged = { ...GAME_CONFIG.defaultSettings, ...saved };
    merged.musicVolume = Storage.clampVolume(merged.musicVolume, GAME_CONFIG.defaultSettings.musicVolume);
    merged.sfxVolume = Storage.clampVolume(merged.sfxVolume, GAME_CONFIG.defaultSettings.sfxVolume);
    merged.sound = Boolean(merged.sound);
    merged.music = Boolean(merged.music);
    merged.effects = Boolean(merged.effects);
    return merged;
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
      localStorage.removeItem(GAME_CONFIG.storageKeys.difficultyRecords);
    } catch {
      // Ignore storage failures.
    }
  }

  // ------------------------------------------------------------- campaign
  static loadCampaign() {
    const saved = Storage.readJSON(GAME_CONFIG.storageKeys.campaign, null);
    const fallback = { unlocked: 1, completed: {} };
    if (!saved || typeof saved !== "object") return fallback;
    const max = GAME_CONFIG.campaign.missions.length;
    return {
      unlocked: Math.max(1, Math.min(max, Number(saved.unlocked) || 1)),
      completed: saved.completed && typeof saved.completed === "object" ? saved.completed : {},
    };
  }

  static saveCampaign(progress) {
    Storage.writeJSON(GAME_CONFIG.storageKeys.campaign, progress);
  }

  // ------------------------------------------------------ difficulty records
  static defaultDifficultyRecords() {
    return {
      normal: { bestScore: 0, bestWave: 0, runs: 0 },
      hard: { bestScore: 0, bestWave: 0, runs: 0 },
    };
  }

  static loadDifficultyRecords() {
    const saved = Storage.readJSON(GAME_CONFIG.storageKeys.difficultyRecords, {});
    const fallback = Storage.defaultDifficultyRecords();
    for (const id of Object.keys(fallback)) {
      const entry = saved?.[id];
      if (!entry) continue;
      fallback[id] = {
        bestScore: Math.max(0, Number(entry.bestScore) || 0),
        bestWave: Math.max(0, Number(entry.bestWave) || 0),
        runs: Math.max(0, Number(entry.runs) || 0),
      };
    }
    return fallback;
  }

  static saveDifficultyResult(difficultyId, score, wave) {
    const records = Storage.loadDifficultyRecords();
    const entry = records[difficultyId] ?? { bestScore: 0, bestWave: 0, runs: 0 };
    entry.bestScore = Math.max(entry.bestScore, Math.round(score));
    entry.bestWave = Math.max(entry.bestWave, Math.round(wave));
    entry.runs += 1;
    records[difficultyId] = entry;
    Storage.writeJSON(GAME_CONFIG.storageKeys.difficultyRecords, records);
    return records;
  }
}
