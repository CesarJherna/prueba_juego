import { GAME_CONFIG } from "../config.js";

export class EconomySystem {
  constructor() {
    this.coins = GAME_CONFIG.startingCoins;
    this.score = 0;
  }

  reset() {
    this.coins = GAME_CONFIG.startingCoins;
    this.score = 0;
  }

  addCoins(amount) {
    this.coins += Math.round(amount);
    return this.coins;
  }

  canAfford(cost) {
    return this.coins >= cost;
  }

  spend(cost) {
    if (!this.canAfford(cost)) return false;
    this.coins -= cost;
    return true;
  }

  addScore(amount) {
    this.score += Math.round(amount);
    return this.score;
  }
}
