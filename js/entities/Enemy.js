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
    this.speed = config.speed;
    this.radius = config.radius;
    this.reward = config.reward;
    this.baseDamage = config.damage;
    this.score = config.score;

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
  }

  get hpRatio() {
    return Math.max(0, this.hp / this.maxHp);
  }

  /** Advances along the path. Returns true when the core is reached. */
  update(dt, path) {
    this.age += dt;
    this.anim += dt * (this.type === "fast" ? 9 : this.type === "heavy" ? 2.4 : 4.5);
    this.spawnFade = Math.min(1, this.spawnFade + dt * 3.5);
    if (this.hitFlash > 0) {
      this.hitFlash = Math.max(0, this.hitFlash - dt * 6);
    }

    const arrivalDistance = path.totalLength - GAME_CONFIG.base.radius - 8;
    this.pathDistance += this.speed * dt;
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
