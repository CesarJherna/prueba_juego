import { distance } from "../utils/MathUtils.js";

/** Version 1 targeting mode: the enemy furthest along the path inside range. */
export class TargetingSystem {
  findFirst(tower, enemies) {
    let best = null;
    let bestProgress = -Infinity;

    for (const enemy of enemies) {
      if (!enemy.alive) continue;
      if (distance(tower.x, tower.y, enemy.x, enemy.y) > tower.range + enemy.radius) continue;
      if (enemy.pathDistance > bestProgress) {
        bestProgress = enemy.pathDistance;
        best = enemy;
      }
    }

    return best;
  }
}
