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
      for (let i = 0; i < group.count; i += 1) {
        this.queue.push({
          type: group.type,
          time: group.delay + i * group.interval,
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

  static describeWave(wave) {
    const definition = GAME_CONFIG.waves[wave - 1];
    if (!definition) return "";
    const counts = new Map();
    for (const group of definition.groups) {
      counts.set(group.type, (counts.get(group.type) ?? 0) + group.count);
    }
    return [...counts.entries()]
      .map(([type, count]) => `${count}× ${GAME_CONFIG.enemies[type].name}`)
      .join(" · ");
  }

  static totalEnemies(wave) {
    const definition = GAME_CONFIG.waves[wave - 1];
    if (!definition) return 0;
    return definition.groups.reduce((sum, group) => sum + group.count, 0);
  }
}
