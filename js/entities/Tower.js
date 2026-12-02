import { GAME_CONFIG } from "../config.js";
import { angleDiff, rotateTowards } from "../utils/MathUtils.js";

export class Tower {
  constructor(type, slotIndex, x, y, options = {}) {
    const config = GAME_CONFIG.towers[type];
    if (!config) throw new Error(`Unknown tower type: ${type}`);

    this.type = type;
    this.config = config;
    this.slotIndex = slotIndex;
    this.x = x;
    this.y = y;
    this.level = 1;
    this.costMultiplier = options.costMultiplier ?? 1;
    this.invested = Math.round(config.cost * this.costMultiplier);

    this.angle = -Math.PI / 2;
    this.target = null;
    this.cooldown = 0;
    this.flash = 0;
    this.recoil = 0;
    this.buildAnim = 0;
    this.upgradeAnim = 0;
    this.turnSpeed = type === "heavy" ? 6 : type === "slow" ? 11 : 9;
  }

  get stats() {
    return this.config.levels[this.level - 1];
  }

  get damage() {
    return this.stats.damage;
  }

  get range() {
    return this.stats.range;
  }

  get attackSpeed() {
    return this.stats.attackSpeed;
  }

  get dps() {
    return this.damage * this.attackSpeed;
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

  get splashRadius() {
    return this.stats.splashRadius ?? this.config.splashRadius ?? 0;
  }

  get slowFactor() {
    return this.stats.slowFactor ?? this.config.slowFactor ?? 0;
  }

  get slowDuration() {
    return this.stats.slowDuration ?? this.config.slowDuration ?? 0;
  }

  get sellValue() {
    return Math.floor(this.invested * GAME_CONFIG.sellRefundRatio);
  }

  upgrade() {
    if (this.isMaxLevel) return false;
    const cost = this.upgradeCost ?? 0;
    this.level += 1;
    this.invested += cost;
    this.upgradeAnim = 1;
    return true;
  }

  update(dt, context) {
    if (this.buildAnim < 1) this.buildAnim = Math.min(1, this.buildAnim + dt * 3.2);
    if (this.upgradeAnim > 0) this.upgradeAnim = Math.max(0, this.upgradeAnim - dt * 2.2);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 5);
    if (this.recoil > 0) this.recoil = Math.max(0, this.recoil - dt * 7);
    if (this.cooldown > 0) this.cooldown -= dt;

    // Brief stop while the upgrade animation plays, then resume firing.
    if (this.upgradeAnim > 0.55) return;

    const target = context.targeting.findFirst(this, context.enemies);
    this.target = target;

    if (!target) return;

    const desiredAngle = Math.atan2(target.y - this.y, target.x - this.x);
    this.angle = rotateTowards(this.angle, desiredAngle, this.turnSpeed * dt);

    const aligned = Math.abs(angleDiff(this.angle, desiredAngle)) < 0.35;
    if (aligned && this.cooldown <= 0) {
      this.cooldown = 1 / this.attackSpeed;
      this.flash = 1;
      this.recoil = 1;
      context.fire(this, target);
    }
  }
}
