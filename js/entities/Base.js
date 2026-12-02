import { GAME_CONFIG } from "../config.js";

export class Base {
  constructor() {
    this.maxHealth = GAME_CONFIG.baseHealth;
    this.health = this.maxHealth;
    this.flash = 0;
    this.pulse = 0;
  }

  get ratio() {
    return Math.max(0, this.health / this.maxHealth);
  }

  get isDestroyed() {
    return this.health <= 0;
  }

  reset() {
    this.health = this.maxHealth;
    this.flash = 0;
  }

  update(dt) {
    this.pulse += dt;
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 2.2);
  }

  takeDamage(amount) {
    this.health = Math.max(0, this.health - amount);
    this.flash = 1;
    return this.health <= 0;
  }

  heal(amount) {
    this.health = Math.min(this.maxHealth, this.health + amount);
  }
}
