import { GAME_CONFIG } from "../config.js";
import { TAU } from "../utils/MathUtils.js";

export class Enemy {
  constructor(type, options = {}) {
    const config = GAME_CONFIG.enemies[type];
    if (!config) throw new Error(`Unknown enemy type: ${type}`);

    this.type = type;
    this.config = config;
    this.maxHp = Math.max(1, Math.round(config.hp * (options.hpScale ?? 1)));
    this.hp = this.maxHp;
    this.speed = config.speed * (options.speedScale ?? 1);
    this.radius = config.radius;
    this.reward = Math.max(1, Math.round(config.reward * (options.rewardScale ?? 1)));
    this.baseDamage = Math.max(1, Math.round(config.damage * (options.damageScale ?? 1)));
    this.score = Math.max(1, Math.round(config.score * (options.scoreScale ?? 1)));
    this.baseRadius = options.baseRadius ?? GAME_CONFIG.base.radius;

    this.pathDistance = options.startDistance ?? 0;
    this.x = 0;
    this.y = 0;
    this.angle = 0;

    this.alive = true;
    this.arrived = false;
    this.hitFlash = 0;
    this.age = 0;
    this.anim = Math.random() * TAU;
    this.spawnFade = 0;

    // Slow is a timed multiplier. The strongest effect wins, durations refresh.
    this.slowFactor = 1;
    this.slowTimer = 0;
    this.slowDuration = 0;
  }

  get hpRatio() {
    return Math.max(0, this.hp / this.maxHp);
  }

  get slowActive() {
    return this.slowTimer > 0;
  }

  get effectiveSpeed() {
    return this.speed * (this.slowTimer > 0 ? this.slowFactor : 1);
  }

  applySlow(factor, duration) {
    if (!this.alive) return;
    const f = Math.max(0.15, Math.min(1, factor));
    const d = Math.max(0, duration);
    if (this.slowTimer <= 0 || f <= this.slowFactor) this.slowFactor = f;
    this.slowTimer = Math.max(this.slowTimer, d);
    this.slowDuration = Math.max(this.slowDuration, d);
  }

  /** Advances along the path. Returns true when the core is reached. */
  update(dt, path) {
    this.age += dt;
    const moveSpeed = this.effectiveSpeed;
    this.anim += dt * (this.type === "fast" ? 9 : this.type === "heavy" ? 2.4 : 4.5) * (this.slowActive ? 0.55 : 1);
    this.spawnFade = Math.min(1, this.spawnFade + dt * 3.5);
    if (this.hitFlash > 0) {
      this.hitFlash = Math.max(0, this.hitFlash - dt * 6);
    }
    if (this.slowTimer > 0) {
      this.slowTimer = Math.max(0, this.slowTimer - dt);
      if (this.slowTimer === 0) {
        this.slowFactor = 1;
        this.slowDuration = 0;
      }
    }

    const arrivalDistance = path.totalLength - this.baseRadius - 8;
    this.pathDistance += moveSpeed * dt;
    if (this.pathDistance >= arrivalDistance) {
      this.pathDistance = arrivalDistance;
      this.arrived = true;
    }

    const point = path.getPointAt(this.pathDistance);
    this.x = point.x;
    this.y = point.y;
    this.angle = point.angle;

    return this.arrived;
  }

  takeDamage(amount) {
    if (!this.alive) return 0;
    const dealt = Math.min(this.hp, amount);
    this.hp -= amount;
    this.hitFlash = 1;
    if (this.hp <= 0) {
      this.hp = 0;
      this.alive = false;
    }
    return dealt;
  }
}
