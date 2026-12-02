import { GAME_CONFIG } from "../config.js";

/** Turns wave definitions into a timed spawn queue. */
export class WaveSystem {
  constructor(config = GAME_CONFIG) {
    this.config = config;
    this.active = false;
    this.finishedSpawning = true;
    this.wave = 0;
    this.time = 0;
    this.queue = [];
    this.total = 0;
    this.spawned = 0;
    this.countMultiplier = 1;
    this.intervalMultiplier = 1;
  }

  configure({ countMultiplier = 1, intervalMultiplier = 1 } = {}) {
    this.countMultiplier = Math.max(0.1, countMultiplier);
    this.intervalMultiplier = Math.max(0.1, intervalMultiplier);
    return this;
  }

  start(wave) {
    const definition = this.config.waves[wave - 1];
    if (!definition) return false;

    this.wave = wave;
    this.time = 0;
    this.spawned = 0;
    this.queue = [];
    this.active = true;
    this.finishedSpawning = false;

    for (const group of definition.groups) {
      const count = Math.max(1, Math.round(group.count * this.countMultiplier));
      const interval = Math.max(0.12, group.interval * this.intervalMultiplier);
      for (let i = 0; i < count; i += 1) {
        this.queue.push({
          type: group.type,
          time: group.delay + i * interval,
        });
      }
    }

    this.queue.sort((a, b) => a.time - b.time);
    this.total = this.queue.length;
    return true;
  }

  update(dt, spawnFn) {
    if (!this.active) return;
    this.time += dt;

    while (this.queue.length && this.queue[0].time <= this.time) {
      const entry = this.queue.shift();
      this.spawned += 1;
      spawnFn(entry.type);
    }

    if (this.queue.length === 0) {
      this.finishedSpawning = true;
    }
  }

  finish() {
    this.active = false;
    this.finishedSpawning = true;
    this.queue.length = 0;
  }

  get pending() {
    return this.queue.length;
  }

  static describeWave(wave, countMultiplier = 1) {
    const definition = GAME_CONFIG.waves[wave - 1];
    if (!definition) return "";
    const counts = new Map();
    for (const group of definition.groups) {
      const count = Math.max(1, Math.round(group.count * countMultiplier));
      counts.set(group.type, (counts.get(group.type) ?? 0) + count);
    }
    return [...counts.entries()]
      .map(([type, count]) => `${count}× ${GAME_CONFIG.enemies[type].name}`)
      .join(" · ");
  }

  static totalEnemies(wave, countMultiplier = 1) {
    const definition = GAME_CONFIG.waves[wave - 1];
    if (!definition) return 0;
    return definition.groups.reduce(
      (sum, group) => sum + Math.max(1, Math.round(group.count * countMultiplier)),
      0
    );
  }
}
