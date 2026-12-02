import { distance } from "../utils/MathUtils.js";

export class Projectile {
  constructor({
    x,
    y,
    target,
    damage,
    speed,
    color,
    radius = 4,
    splashRadius = 0,
    towerType,
    slow = null,
  }) {
    this.x = x;
    this.y = y;
    this.target = target;
    this.damage = damage;
    this.speed = speed;
    this.color = color;
    this.radius = radius;
    this.splashRadius = splashRadius;
    this.towerType = towerType;
    this.slow = slow;

    this.age = 0;
    this.alive = true;
    this.trail = [];
    this.lastX = x;
    this.lastY = y;
  }

  /**
   * Homes toward the target.
   * Returns "hit" when the target is struck, "fizzle" when the target is gone,
   * or "flying" while still in transit.
   */
  update(dt) {
    this.age += dt;
    if (this.trail.length > 7) this.trail.shift();
    this.trail.push({ x: this.x, y: this.y });

    if (!this.target || !this.target.alive) {
      this.alive = false;
      return "fizzle";
    }

    const dx = this.target.x - this.x;
    const dy = this.target.y - this.y;
    const dist = Math.hypot(dx, dy);
    const step = this.speed * dt;
    const hitDistance = this.target.radius + this.radius;

    if (dist <= hitDistance + step) {
      this.x = this.target.x;
      this.y = this.target.y;
      this.alive = false;
      return "hit";
    }

    this.x += (dx / dist) * step;
    this.y += (dy / dist) * step;

    // Safety valve: projectiles should never chase forever.
    return this.age > 4 ? "fizzle" : "flying";
  }

  distanceTo(target) {
    return distance(this.x, this.y, target.x, target.y);
  }
}
