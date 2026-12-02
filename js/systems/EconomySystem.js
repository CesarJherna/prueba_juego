import { GAME_CONFIG } from "../config.js";

export class EconomySystem {
  constructor(startingCoins = GAME_CONFIG.startingCoins ?? 100) {
    this.coins = startingCoins;
    this.score = 0;
    this.totalEarned = 0;
  }

  reset(startingCoins = GAME_CONFIG.startingCoins ?? 100) {
    this.coins = startingCoins;
    this.score = 0;
    this.totalEarned = 0;
  }

  addCoins(amount) {
    const value = Math.round(amount);
    this.coins += value;
    if (value > 0) this.totalEarned += value;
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
