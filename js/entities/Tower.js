import { GAME_CONFIG } from "../config.js";
import { angleDiff, rotateTowards } from "../utils/MathUtils.js";

export class Tower {
  constructor(type, slotIndex, x, y) {
    const config = GAME_CONFIG.towers[type];
    if (!config) throw new Error(`Unknown tower type: ${type}`);

    this.type = type;
    this.config = config;
    this.slotIndex = slotIndex;
    this.x = x;
    this.y = y;
    this.level = 1;
    this.invested = config.cost;

    this.angle = -Math.PI / 2;
    this.target = null;
    this.cooldown = 0;
    this.flash = 0;
    this.recoil = 0;
    this.buildAnim = 0;
    this.upgradeAnim = 0;
    this.turnSpeed = 9;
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
    return this.isMaxLevel ? null : this.stats.upgradeCost;
  }

  get nextStats() {
    return this.isMaxLevel ? null : this.config.levels[this.level];
  }

  get splashRadius() {
    return this.config.splashRadius ?? 0;
  }

  get sellValue() {
    return Math.floor(this.invested * GAME_CONFIG.sellRefundRatio);
  }

  upgrade() {
    if (this.isMaxLevel) return false;
    const cost = this.stats.upgradeCost ?? 0;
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
