import { GAME_CONFIG } from "../config.js";

/**
 * Passive economy structure. It occupies a dedicated resource pad and pays
 * out at a fixed interval while a wave is active.
 */
export class ResourceGenerator {
  constructor(type, slotIndex, x, y, options = {}) {
    const config = GAME_CONFIG.generators[type];
    if (!config) throw new Error(`Unknown generator type: ${type}`);

    this.type = type;
    this.config = config;
    this.slotIndex = slotIndex;
    this.x = x;
    this.y = y;
    this.level = 1;
    this.costMultiplier = options.costMultiplier ?? 1;
    this.invested = Math.round(config.cost * this.costMultiplier);

    this.interval = config.interval;
    this.timer = config.interval;
    this.totalGenerated = 0;
    this.pulse = Math.random() * 6;
    this.buildAnim = 0;
    this.upgradeAnim = 0;
    this.flash = 0;
  }

  get stats() {
    return this.config.levels[this.level - 1];
  }

  get income() {
    return this.stats.income;
  }

  get maxLevel() {
    return this.config.levels.length;
  }

  get isMaxLevel() {
    return this.level >= this.maxLevel;
  }

  get upgradeCost() {
    if (this.isMaxLevel) return null;
    return Math.round(this.stats.upgradeCost * this.costMultiplier);
  }

  get nextStats() {
    return this.isMaxLevel ? null : this.config.levels[this.level];
  }

  get sellValue() {
    return Math.floor(this.invested * GAME_CONFIG.sellRefundRatio);
  }

  get progress() {
    return 1 - Math.max(0, Math.min(1, this.timer / this.interval));
  }

  upgrade() {
    if (this.isMaxLevel) return false;
    const cost = this.upgradeCost ?? 0;
    this.level += 1;
    this.invested += cost;
    this.upgradeAnim = 1;
    return true;
  }

  update(dt, onIncome, active = true) {
    this.pulse += dt;
    if (this.buildAnim < 1) this.buildAnim = Math.min(1, this.buildAnim + dt * 3);
    if (this.upgradeAnim > 0) this.upgradeAnim = Math.max(0, this.upgradeAnim - dt * 2.2);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 3);

    // Income only ticks while a wave is running, so generators cannot be
    // farmed indefinitely between waves.
    if (!active) return;

    this.timer -= dt;
    while (this.timer <= 0) {
      this.timer += this.interval;
      const amount = this.income;
      this.totalGenerated += amount;
      this.flash = 1;
      onIncome?.(amount);
    }
  }
}
