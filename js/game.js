import { GAME_CONFIG, TOWER_TYPES } from "./config.js";
import { Base } from "./entities/Base.js";
import { Enemy } from "./entities/Enemy.js";
import { Projectile } from "./entities/Projectile.js";
import { Tower } from "./entities/Tower.js";
import { Effects } from "./rendering/Effects.js";
import { CollisionSystem } from "./systems/CollisionSystem.js";
import { EconomySystem } from "./systems/EconomySystem.js";
import { TargetingSystem } from "./systems/TargetingSystem.js";
import { WaveSystem } from "./systems/WaveSystem.js";
import { AudioSystem } from "./utils/Audio.js";
import { randomRange } from "./utils/MathUtils.js";
import { Path } from "./utils/Path.js";
import { Storage } from "./utils/Storage.js";

export class Game {
  constructor(renderer) {
    this.renderer = renderer;
    this.settings = Storage.loadSettings();
    this.records = Storage.loadRecords();

    this.path = new Path(GAME_CONFIG.path);
    this.base = new Base();
    this.economy = new EconomySystem();
    this.effects = new Effects();
    this.effects.setEnabled(this.settings.effects);
    this.audio = new AudioSystem(this.settings);

    this.targeting = new TargetingSystem();
    this.collision = new CollisionSystem(this.effects, this.audio);
    this.waveSystem = new WaveSystem();

    this.state = "menu";
    this.time = 0;
    this.speed = 1;
    this.wave = 1;
    this.waveActive = false;
    this.lastRecordWasNew = false;

    this.enemies = [];
    this.towers = [];
    this.projectiles = [];

    this.selectedTower = null;
    this.selectedSlotIndex = null;
    this.placementType = null;
    this.hoverSlotIndex = -1;
    this.hoveredTower = null;

    this.ui = null;
    this.menuAmbientTimer = 0;
  }

  attachUI(ui) {
    this.ui = ui;
  }

  // =============================================================== session flow
  resetGame() {
    this.enemies = [];
    this.towers = [];
    this.projectiles = [];
    this.base.reset();
    this.economy.reset();
    this.effects.reset();
    this.waveSystem = new WaveSystem();
    this.wave = 1;
    this.waveActive = false;
    this.speed = 1;
    this.selectedTower = null;
    this.selectedSlotIndex = null;
    this.placementType = null;
    this.hoverSlotIndex = -1;
    this.hoveredTower = null;
    this.lastRecordWasNew = false;
  }

  startNewGame() {
    this.audio.unlock();
    this.resetGame();
    this.state = "playing";
    this.ui?.closeScreens();
    this.ui?.showBanner({
      kicker: "WAVE 1 READY",
      title: "DEFEND THE CORE",
      subtitle: "Build towers, then start the wave",
      duration: 3200,
    });
    this.ui?.showRecords(this.records);
    if (this.settings.music) this.audio.startMusic();
  }

  restart() {
    this.startNewGame();
  }

  toMenu() {
    this.state = "menu";
    this.resetGame();
    this.ui?.closeScreens();
    this.ui?.openScreen("menu");
    this.ui?.showRecords(this.records);
  }

  pause() {
    if (this.state !== "playing") return;
    this.state = "paused";
    this.audio.play("click");
    this.ui?.openScreen("pause");
  }

  resume() {
    if (this.state !== "paused") return;
    this.state = "playing";
    this.ui?.closeScreens();
  }

  togglePause() {
    if (this.state === "playing") this.pause();
    else if (this.state === "paused") this.resume();
  }

  toggleSpeed() {
    if (this.state !== "playing") return;
    this.speed = this.speed === 1 ? 2 : 1;
    this.audio.play("click");
  }

  // ===================================================================== update
  update(dtRaw) {
    this.time += dtRaw;
    this.base.update(dtRaw);

    if (this.state === "playing") {
      this.updateBattle(dtRaw * this.speed);
      return;
    }

    if (this.state === "menu") {
      this.updateMenuAmbience(dtRaw);
    }
    if (this.state === "menu" || this.state === "victory" || this.state === "defeat") {
      this.effects.update(dtRaw);
    }
  }

  updateMenuAmbience(dt) {
    this.menuAmbientTimer -= dt;
    if (this.menuAmbientTimer <= 0) {
      this.menuAmbientTimer = randomRange(0.35, 0.8);
      this.effects.burst(randomRange(120, GAME_CONFIG.world.width - 120), GAME_CONFIG.world.height - 40, {
        color: Math.random() > 0.7 ? "#a06bff" : "#43d9ff",
        count: 1,
        speed: 12,
        size: 1.4,
        life: 4.5,
        gravity: -9,
        spread: 0.6,
        angle: -Math.PI / 2,
      });
    }
  }

  updateBattle(dt) {
    this.waveSystem.update(dt, (type) => this.spawnEnemy(type));

    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      const reachedCore = enemy.update(dt, this.path);
      if (reachedCore) {
        enemy.alive = false;
        this.onEnemyReachedCore(enemy);
        if (this.state !== "playing") break;
      }
    }

    if (this.state === "playing") {
      const towerContext = {
        enemies: this.enemies,
        targeting: this.targeting,
        fire: (tower, target) => this.fireProjectile(tower, target),
      };
      for (const tower of this.towers) {
        tower.update(dt, towerContext);
      }

      this.updateProjectiles(dt);
    }

    this.enemies = this.enemies.filter((enemy) => enemy.alive);
    this.projectiles = this.projectiles.filter((projectile) => projectile.alive);

    if (
      this.state === "playing" &&
      this.waveActive &&
      this.waveSystem.finishedSpawning &&
      this.enemies.length === 0
    ) {
      this.completeWave();
    }

    this.effects.update(dt);
  }

  updateProjectiles(dt) {
    for (const projectile of this.projectiles) {
      const result = projectile.update(dt);
      if (result === "hit") {
        this.resolveProjectile(projectile);
      } else if (result === "fizzle") {
        this.effects.burst(projectile.x, projectile.y, {
          color: projectile.color,
          count: 3,
          speed: 60,
          size: 1.6,
          life: 0.22,
        });
      }
    }
  }

  spawnEnemy(type) {
    const hpScale = GAME_CONFIG.hpScaleForWave(this.wave);
    const enemy = new Enemy(type, { hpScale });
    this.enemies.push(enemy);

    const portal = this.path.getPointAt(90);
    this.effects.burst(portal.x, portal.y, {
      color: enemy.config.color,
      count: 4,
      speed: 80,
      size: 2,
      life: 0.35,
      spread: 1.4,
      angle: 0,
    });
  }

  fireProjectile(tower, target) {
    const config = tower.config;
    const barrelLength = tower.type === "heavy" ? 31 : tower.type === "rapid" ? 26 : 28;
    const startX = tower.x + Math.cos(tower.angle) * barrelLength;
    const startY = tower.y + Math.sin(tower.angle) * barrelLength;

    const projectile = new Projectile({
      x: startX,
      y: startY,
      target,
      damage: tower.damage,
      speed: config.projectileSpeed,
      color: config.color,
      radius: tower.type === "heavy" ? 5.6 : tower.type === "rapid" ? 2.6 : 3.8,
      splashRadius: tower.splashRadius,
      towerType: tower.type,
    });

    this.projectiles.push(projectile);
    this.effects.burst(startX, startY, {
      color: config.accent,
      count: 3,
      speed: 90,
      size: 1.8,
      life: 0.14,
      spread: 0.8,
      angle: tower.angle,
    });
    this.audio.play("shoot", { towerType: tower.type });
  }

  resolveProjectile(projectile) {
    const hits = this.collision.resolve(projectile, this.enemies);
    for (const hit of hits) {
      if (hit.killed) this.onEnemyKilled(hit.enemy);
    }
  }

  onEnemyKilled(enemy) {
    this.economy.addCoins(enemy.reward);
    this.economy.addScore(enemy.score);

    this.effects.burst(enemy.x, enemy.y, {
      color: enemy.config.color,
      count: 12,
      speed: 170,
      size: 3,
      life: 0.55,
      gravity: 30,
    });
    this.effects.ring(enemy.x, enemy.y, {
      color: enemy.config.glow,
      startRadius: 4,
      endRadius: enemy.radius * 2.4,
      life: 0.4,
      width: 2,
    });
    this.effects.text(enemy.x, enemy.y - enemy.radius - 8, `+${enemy.reward}`, {
      color: "#ffd166",
      size: 13,
      life: 0.9,
    });
    this.audio.play("kill", { type: enemy.type });
  }

  onEnemyReachedCore(enemy) {
    const destroyed = this.base.takeDamage(enemy.baseDamage);

    this.effects.ring(GAME_CONFIG.base.x, GAME_CONFIG.base.y, {
      color: "#ff5573",
      startRadius: 26,
      endRadius: 100,
      life: 0.55,
      width: 3,
    });
    this.effects.burst(GAME_CONFIG.base.x, GAME_CONFIG.base.y, {
      color: "#ff5573",
      count: 16,
      speed: 190,
      size: 3,
      life: 0.6,
      gravity: 40,
    });
    this.effects.text(GAME_CONFIG.base.x, GAME_CONFIG.base.y - 80, `-${enemy.baseDamage} CORE`, {
      color: "#ff8fa3",
      size: 14,
      life: 1,
    });
    this.effects.shake(6);
    this.audio.play("damage");

    if (destroyed || this.base.isDestroyed) {
      this.defeat();
    }
  }

  completeWave() {
    const completedWave = this.wave;
    const bonus = GAME_CONFIG.waveClearBonus(completedWave);

    this.waveActive = false;
    this.waveSystem.finish();
    this.economy.addCoins(bonus);
    this.economy.addScore(completedWave * 100);
    this.effects.text(GAME_CONFIG.base.x, GAME_CONFIG.base.y - 96, `WAVE BONUS +${bonus}`, {
      color: "#ffd166",
      size: 16,
      life: 1.5,
      vy: -26,
    });
    this.audio.play("waveClear");

    this.persistRecords(completedWave);
    this.ui?.showRecords(this.records);

    if (completedWave >= GAME_CONFIG.totalWaves) {
      this.victory();
      return;
    }

    this.wave = completedWave + 1;
    this.ui?.showBanner({
      kicker: `WAVE ${completedWave} CLEARED`,
      title: `+${bonus} COINS`,
      subtitle: `Wave ${this.wave} unlocked — upgrade your defenses`,
      tone: "success",
      duration: 2800,
    });
  }

  victory() {
    this.state = "victory";
    this.waveActive = false;
    this.waveSystem.finish();
    this.placementType = null;
    this.selectedTower = null;
    this.selectedSlotIndex = null;

    const bonus = Math.round(this.base.health) * 10;
    this.economy.addScore(bonus);
    const newRecord = this.persistRecords(GAME_CONFIG.totalWaves);

    this.effects.shake(0);
    for (let i = 0; i < 3; i += 1) {
      this.effects.ring(GAME_CONFIG.base.x, GAME_CONFIG.base.y, {
        color: i % 2 === 0 ? "#57f0a5" : "#43d9ff",
        startRadius: 20 + i * 12,
        endRadius: 140 + i * 30,
        life: 1.2 + i * 0.2,
        width: 2,
      });
    }
    this.audio.play("victory");

    this.ui?.showEndScreen({
      victory: true,
      score: this.economy.score,
      wave: GAME_CONFIG.totalWaves,
      baseHealth: this.base.health,
      coins: this.economy.coins,
      newRecord,
    });
    this.ui?.showRecords(this.records);
  }

  defeat() {
    if (this.state !== "playing") return;
    this.state = "defeat";
    this.waveActive = false;
    this.waveSystem.finish();
    this.placementType = null;
    this.selectedTower = null;
    this.selectedSlotIndex = null;

    const newRecord = this.persistRecords(this.wave);
    this.audio.play("defeat");
    this.effects.shake(12);

    this.ui?.showEndScreen({
      victory: false,
      score: this.economy.score,
      wave: this.wave,
      baseHealth: this.base.health,
      coins: this.economy.coins,
      newRecord,
    });
    this.ui?.showRecords(this.records);
  }

  persistRecords(completedWave) {
    const previous = this.records;
    const isNewRecord =
      this.economy.score > previous.highScore || completedWave > previous.highWave;
    this.records = Storage.saveRecord(this.economy.score, completedWave);
    this.lastRecordWasNew = isNewRecord;
    return isNewRecord;
  }

  getWaveRemaining() {
    const alive = this.enemies.reduce((count, enemy) => count + (enemy.alive ? 1 : 0), 0);
    return alive + this.waveSystem.pending;
  }

  // ==================================================================== economy
  buildTower(type, slotIndex) {
    if (this.state !== "playing") return false;
    const towerConfig = GAME_CONFIG.towers[type];
    const slot = GAME_CONFIG.buildSlots[slotIndex];
    if (!towerConfig || !slot) return false;

    if (this.getTowerAt(slotIndex)) {
      this.ui?.showToast("That pad is already occupied");
      this.audio.play("denied");
      return false;
    }

    if (!this.economy.spend(towerConfig.cost)) {
      this.audio.play("denied");
      this.ui?.showToast(`Need ${towerConfig.cost} coins to build this tower`);
      return false;
    }

    const tower = new Tower(type, slotIndex, slot.x, slot.y);
    this.towers.push(tower);
    this.placementType = null;

    this.effects.ring(slot.x, slot.y, {
      color: towerConfig.color,
      startRadius: 6,
      endRadius: 52,
      life: 0.5,
      width: 2.5,
    });
    this.effects.burst(slot.x, slot.y, {
      color: towerConfig.color,
      count: 12,
      speed: 150,
      size: 2.6,
      life: 0.5,
    });
    this.audio.play("build");
    this.selectTower(tower);
    return true;
  }

  upgradeSelectedTower() {
    const tower = this.selectedTower;
    if (!tower || this.state !== "playing") return false;

    if (tower.isMaxLevel) {
      this.ui?.showToast("This tower is already at maximum level");
      this.audio.play("denied");
      return false;
    }

    const cost = tower.upgradeCost;
    if (!this.economy.spend(cost)) {
      this.audio.play("denied");
      this.ui?.showToast(`Need ${cost} coins to upgrade this tower`);
      return false;
    }

    tower.upgrade();
    const config = tower.config;
    this.effects.ring(tower.x, tower.y, {
      color: config.color,
      startRadius: 12,
      endRadius: 58,
      life: 0.55,
      width: 2.5,
    });
    this.effects.burst(tower.x, tower.y, {
      color: config.accent,
      count: 14,
      speed: 130,
      size: 2.4,
      life: 0.6,
      gravity: -20,
    });
    this.effects.text(tower.x, tower.y - 32, `LEVEL ${tower.level}`, {
      color: "#57f0a5",
      size: 14,
      life: 1,
    });
    this.audio.play("upgrade");
    return true;
  }

  sellSelectedTower() {
    const tower = this.selectedTower;
    if (!tower || this.state !== "playing") return false;

    const refund = tower.sellValue;
    this.economy.addCoins(refund);
    this.towers = this.towers.filter((item) => item !== tower);

    this.effects.burst(tower.x, tower.y, {
      color: tower.config.color,
      count: 10,
      speed: 120,
      size: 2.2,
      life: 0.45,
    });
    this.effects.text(tower.x, tower.y - 30, `+${refund}`, {
      color: "#ffd166",
      size: 14,
      life: 0.9,
    });
    this.audio.play("sell");

    this.selectedTower = null;
    this.selectedSlotIndex = null;
    this.ui?.showToast(`Tower sold for ${refund} coins`);
    return true;
  }

  updateSetting(key, value) {
    if (!(key in this.settings)) return;
    this.settings = { ...this.settings, [key]: value };
    Storage.saveSettings(this.settings);
    if (key === "effects") this.effects.setEnabled(value);
    this.audio.setSettings(this.settings);
  }

  resetRecords() {
    Storage.resetRecords();
    this.records = { highScore: 0, highWave: 0 };
    this.ui?.showRecords(this.records);
  }

  // ================================================================== selection
  getTowerAt(slotIndex) {
    return this.towers.find((tower) => tower.slotIndex === slotIndex) ?? null;
  }

  getSlotAt(x, y) {
    let best = -1;
    let bestDistance = 31;
    GAME_CONFIG.buildSlots.forEach((slot, index) => {
      const dx = x - slot.x;
      const dy = y - slot.y;
      const distance = Math.hypot(dx, dy);
      if (distance <= bestDistance) {
        bestDistance = distance;
        best = index;
      }
    });
    return best;
  }

  selectTower(tower) {
    this.placementType = null;
    this.selectedTower = tower;
    this.selectedSlotIndex = tower.slotIndex;
    this.hoveredTower = tower;
  }

  selectSlot(slotIndex) {
    const tower = this.getTowerAt(slotIndex);
    if (tower) {
      this.selectTower(tower);
      return;
    }
    this.selectedTower = null;
    this.selectedSlotIndex = slotIndex;
    this.placementType = null;
  }

  selectTowerType(type) {
    if (this.state !== "playing") return;
    if (!GAME_CONFIG.towers[type]) return;

    if (this.placementType === type) {
      this.placementType = null;
      return;
    }

    this.placementType = type;
    this.selectedTower = null;
    this.selectedSlotIndex = null;
    this.audio.play("click");
  }

  clearSelection() {
    this.selectedTower = null;
    this.selectedSlotIndex = null;
    this.placementType = null;
  }

  cancel() {
    if (this.placementType) {
      this.placementType = null;
      return;
    }
    this.clearSelection();
  }

  // ====================================================================== input
  onPointerMove(x, y) {
    if (this.state !== "playing") {
      this.hoverSlotIndex = -1;
      this.hoveredTower = null;
      return;
    }
    const slot = this.getSlotAt(x, y);
    this.hoverSlotIndex = slot;
    this.hoveredTower = slot >= 0 ? this.getTowerAt(slot) : null;
  }

  onPointerLeave() {
    this.hoverSlotIndex = -1;
    this.hoveredTower = null;
  }

  onPointerDown(x, y, button) {
    if (this.state !== "playing") return;

    if (button === 2) {
      this.cancel();
      return;
    }

    const slotIndex = this.getSlotAt(x, y);
    if (slotIndex < 0) {
      this.clearSelection();
      return;
    }

    const tower = this.getTowerAt(slotIndex);

    if (this.placementType) {
      if (tower) {
        this.selectTower(tower);
        return;
      }
      this.buildTower(this.placementType, slotIndex);
      return;
    }

    if (tower) {
      this.selectTower(tower);
    } else {
      this.selectSlot(slotIndex);
    }
  }

  onKey(key, event) {
    const target = event.target;
    const onButton =
      target instanceof HTMLElement &&
      ["BUTTON", "INPUT", "TEXTAREA", "SELECT", "A"].includes(target.tagName);

    if (key === "Escape") {
      if (event.repeat) return;
      event.preventDefault();
      const screen = this.ui?.activeScreen;
      if (screen === "settings") {
        this.ui.closeSettings();
      } else if (screen === "howto") {
        this.ui.openScreen("menu");
      } else if (screen === "pause") {
        this.resume();
      } else if (!screen && this.state === "playing") {
        this.cancel();
      }
      return;
    }

    if (key.toLowerCase() === "p") {
      const screen = this.ui?.activeScreen;
      if (!event.repeat && (screen === null || screen === "pause")) {
        event.preventDefault();
        this.togglePause();
        return;
      }
    }

    if (this.ui?.activeScreen) return;
    if (event.repeat) return;

    const towerIndex = ["1", "2", "3"].indexOf(key);
    if (towerIndex >= 0) {
      event.preventDefault();
      this.selectTowerType(TOWER_TYPES[towerIndex]);
      return;
    }

    if (key === " ") {
      event.preventDefault();
      if (!onButton) this.startWave();
      return;
    }

    if (key === "Enter" && this.state === "menu" && !onButton) {
      this.startNewGame();
    }
  }

  // ====================================================================== waves
  startWave() {
    if (this.state !== "playing") return false;
    if (this.waveActive) {
      this.ui?.showToast("A wave is already in progress");
      return false;
    }
    if (this.wave > GAME_CONFIG.totalWaves) return false;
    if (!this.waveSystem.start(this.wave)) return false;

    this.waveActive = true;
    this.audio.play("wave");
    this.ui?.showBanner({
      kicker: `WAVE ${this.wave} / ${GAME_CONFIG.totalWaves}`,
      title: "HOSTILES INBOUND",
      subtitle: WaveSystem.describeWave(this.wave),
      tone: "danger",
      duration: 2400,
    });
    return true;
  }
}
