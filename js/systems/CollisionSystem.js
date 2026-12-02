import { distance } from "../utils/MathUtils.js";

/** Applies projectile damage (direct or splash), slow effects and reports kills. */
export class CollisionSystem {
  constructor(effects, audio) {
    this.effects = effects;
    this.audio = audio;
  }

  applySlow(enemy, projectile) {
    if (!projectile.slow || !enemy.alive) return false;
    enemy.applySlow(projectile.slow.factor, projectile.slow.duration);
    return true;
  }

  resolve(projectile, enemies) {
    const hits = [];
    let slowed = false;

    if (projectile.splashRadius > 0) {
      for (const enemy of enemies) {
        if (!enemy.alive) continue;
        const dist = distance(projectile.x, projectile.y, enemy.x, enemy.y);
        if (dist > projectile.splashRadius + enemy.radius * 0.6) continue;

        const falloff = 1 - 0.45 * Math.min(1, dist / projectile.splashRadius);
        const wasAlive = enemy.alive;
        const dealt = enemy.takeDamage(projectile.damage * falloff);
        if (this.applySlow(enemy, projectile)) slowed = true;
        hits.push({ enemy, damage: dealt, killed: wasAlive && !enemy.alive });
      }

      this.effects.ring(projectile.x, projectile.y, {
        color: projectile.color,
        startRadius: 8,
        endRadius: projectile.splashRadius * 1.15,
        life: 0.4,
        width: 3,
      });
      this.effects.burst(projectile.x, projectile.y, {
        color: projectile.color,
        count: 14,
        speed: 180,
        size: 3.2,
        life: 0.5,
        gravity: 40,
      });
      this.effects.shake(3.5);
      this.audio.play("splash");
    } else if (projectile.target && projectile.target.alive) {
      const enemy = projectile.target;
      const wasAlive = enemy.alive;
      const dealt = enemy.takeDamage(projectile.damage);
      if (this.applySlow(enemy, projectile)) slowed = true;
      hits.push({ enemy, damage: dealt, killed: wasAlive && !enemy.alive });

      this.effects.burst(projectile.x, projectile.y, {
        color: projectile.color,
        count: 6,
        speed: 130,
        size: 2.4,
        life: 0.28,
      });
      this.audio.play("hit");
    }

    if (slowed) {
      this.effects.ring(projectile.x, projectile.y, {
        color: "#a7e3f2",
        startRadius: 4,
        endRadius: 30,
        life: 0.35,
        width: 2,
      });
      this.audio.play("slow");
    }

    return hits;
  }
}
