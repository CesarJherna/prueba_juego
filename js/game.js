import {
  GAME_CONFIG,
  TOWER_TYPES,
  GENERATOR_TYPES,
  towerBarrelLength,
} from "./config.js";
import { Base } from "./entities/Base.js";
import { Enemy } from "./entities/Enemy.js";
import { Projectile } from "./entities/Projectile.js";
import { ResourceGenerator } from "./entities/ResourceGenerator.js";
import { Tower } from "./entities/Tower.js";
import { Effects } from "./rendering/Effects.js";
import { CollisionSystem } from "./systems/CollisionSystem.js";
import { EconomySystem } from "./systems/EconomySystem.js";
import { TargetingSystem } from "./systems/TargetingSystem.js";
import { WaveSystem } from "./systems/WaveSystem.js";
import { AudioSystem } from "./utils/Audio.js";
import { clamp, randomRange } from "./utils/MathUtils.js";
import { Path } from "./utils/Path.js";
import { Storage } from "./utils/Storage.js";

const DEFAULT_SESSION = {
  mode: "quick",
  difficulty: "normal",
  mapId: "outpost",
  missionId: null,
};

export class Game {
  constructor(renderer) {
    this.renderer = renderer;
    this.settings = Storage.loadSettings();
    this.records = Storage.loadRecords();
    this.difficultyRecords = Storage.loadDifficultyRecords();
    this.progress = Storage.loadCampaign();

    this.session = { ...DEFAULT_SESSION };
    this.map = GAME_CONFIG.maps.outpost;
    this.difficulty = GAME_CONFIG.difficulties.normal;
    this.path = new Path(this.map.path);
    this.base = new Base(this.map.base);
    this.economy = new EconomySystem(this.difficulty.startingCoins);
    this.effects = new Effects();
    this.effects.setEnabled(this.settings.effects);
    this.audio = new AudioSystem(this.settings);

    this.targeting = new TargetingSystem();
    this.collision = new CollisionSystem(this.effects, this.audio);
    this.waveSystem = this.createWaveSystem();

    this.state = "menu";
    this.time = 0;
    this.speed = 1;
    this.wave = 1;
    this.waveActive = false;
    this.lastRecordWasNew = false;

    this.enemies = [];
    this.towers = [];
    this.generators = [];
    this.projectiles = [];

    this.selectedTower = null;
    this.selectedGenerator = null;
    this.selectedSlotIndex = null;
    this.selectedResourceIndex = null;
    this.placementType = null;
    this.placementKind = null;
    this.hoverSlotIndex = -1;
    this.hoverResourceIndex = -1;
    this.hoveredTower = null;
    this.hoveredGenerator = null;

    this.blockedSlots = new Set();
    this.computeBlockedSlots();

    this.ui = null;
    this.menuAmbientTimer = 0;
  }

  attachUI(ui) {
    this.ui = ui;
  }

  createWaveSystem() {
    return new WaveSystem().configure({
      countMultiplier: this.difficulty.enemyCountMultiplier,
      intervalMultiplier: this.difficulty.enemyIntervalMultiplier,
    });
  }

  computeBlockedSlots() {
    this.blockedSlots = new Set();
    const count = this.difficulty.blockedSlots ?? 0;
    if (!count) return;
    const candidates = this.map.blockedSlots ?? [];
    for (const index of candidates.slice(0, count)) {
      if (index >= 0 && index < this.map.buildSlots.length) this.blockedSlots.add(index);
    }
  }

  // =============================================================== session flow
  applySession(session = {}) {
    const difficultyId = GAME_CONFIG.difficulties[session.difficulty]
      ? session.difficulty
      : "normal";
    const mapId = GAME_CONFIG.maps[session.mapId] ? session.mapId : "outpost";
    const missionId = session.missionId ?? null;

    this.session = {
      mode: session.mode === "campaign" ? "campaign" : "quick",
      difficulty: difficultyId,
      mapId,
      missionId,
    };
    this.map = GAME_CONFIG.maps[mapId];
    this.difficulty = GAME_CONFIG.difficulties[difficultyId];
    this.path = new Path(this.map.path);
    this.computeBlockedSlots();
  }

  resetGame() {
    this.enemies = [];
    this.towers = [];
    this.generators = [];
    this.projectiles = [];
    this.base = new Base(this.map.base);
    this.economy.reset(this.difficulty.startingCoins);
    this.effects.reset();
    this.waveSystem = this.createWaveSystem();
    this.wave = 1;
    this.waveActive = false;
    this.speed = 1;
    this.selectedTower = null;
    this.selectedGenerator = null;
    this.selectedSlotIndex = null;
    this.selectedResourceIndex = null;
    this.placementType = null;
    this.placementKind = null;
    this.hoverSlotIndex = -1;
    this.hoverResourceIndex = -1;
    this.hoveredTower = null;
    this.hoveredGenerator = null;
    this.lastRecordWasNew = false;
    this.computeBlockedSlots();
  }

  startSession(session) {
    this.applySession(session);
    this.resetGame();
    this.state = "playing";
    this.ui?.closeScreens();
    this.audio.setMusicState("game");
    this.audio.unlock();

    const mission = this.getMission();
    const kicker =
      this.session.mode === "campaign" && mission
        ? `MISSION ${mission.index} · ${this.difficulty.name.toUpperCase()}`
        : `QUICK GAME · ${this.difficulty.name.toUpperCase()}`;
    const subtitle =
      this.session.mode === "campaign" && mission
        ? mission.briefing
        : `${this.map.description} · Survive ${GAME_CONFIG.totalWaves} waves.`;

    this.ui?.showBanner({
      kicker,
      title: this.map.name.toUpperCase(),
      subtitle,
      duration: 3400,
    });
    this.ui?.showRecords(this.records);
  }

  /** Restart the current mission / quick game. */
  startNewGame() {
    this.startSession({ ...this.session });
  }

  startQuickGame(difficultyId = "normal") {
    if (!GAME_CONFIG.difficulties[difficultyId]) return false;
    this.startSession({
      mode: "quick",
      difficulty: difficultyId,
      mapId: "outpost",
      missionId: null,
    });
    return true;
  }

  isMissionUnlocked(missionId) {
    const mission = GAME_CONFIG.campaign.missions.find((item) => item.id === missionId);
    if (!mission) return false;
    return mission.index <= this.progress.unlocked;
  }

  startCampaignMission(missionId) {
    const mission = GAME_CONFIG.campaign.missions.find((item) => item.id === missionId);
    if (!mission) return false;
    if (!this.isMissionUnlocked(missionId)) {
      this.audio.play("denied");
      this.ui?.showToast("Complete the previous mission to unlock this one");
      return false;
    }
    this.startSession({
      mode: "campaign",
      difficulty: mission.difficulty,
      mapId: mission.map,
      missionId: mission.id,
    });
    return true;
  }

  startNextCampaignMission() {
    const current = this.getMission();
    if (!current) return false;
    const next = GAME_CONFIG.campaign.missions[current.index];
    if (!next) return false;
    return this.startCampaignMission(next.id);
  }

  restart() {
    this.startSession({ ...this.session });
  }

  toMenu() {
    this.state = "menu";
    this.resetGame();
    this.ui?.closeScreens();
    this.ui?.openScreen("menu");
    this.ui?.showRecords(this.records);
    this.audio.setMusicState("menu");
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

  getMission(missionId = this.session.missionId) {
    if (!missionId) return null;
    return GAME_CONFIG.campaign.missions.find((item) => item.id === missionId) ?? null;
  }

  getCampaignView() {
    return GAME_CONFIG.campaign.missions.map((mission) => {
      const completed = this.progress.completed[mission.id];
      const unlocked = mission.index <= this.progress.unlocked;
      return {
        ...mission,
        unlocked,
        completed: Boolean(completed),
        bestScore: completed?.bestScore ?? 0,
        status: completed ? "completed" : unlocked ? "unlocked" : "locked",
      };
    });
  }

  getNextMissionName() {
    const current = this.getMission();
    if (!current) return null;
    const next = GAME_CONFIG.campaign.missions[current.index];
    return next?.name ?? null;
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
        color: Math.random() > 0.7 ? "#5fd39a" : "#4fc3e0",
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

    // Passive income is only earned while a wave is running. This prevents
    // infinite idle farming between waves.
    for (const generator of this.generators) {
      generator.update(
        dt,
        (amount) => this.onGeneratorIncome(generator, amount),
        this.waveActive
      );
    }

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
    const difficulty = this.difficulty;
    const hpScale =
      GAME_CONFIG.hpScaleForWave(this.wave) * difficulty.enemyHealthMultiplier;
    const enemy = new Enemy(type, {
      hpScale,
      speedScale: difficulty.enemySpeedMultiplier,
      rewardScale: difficulty.rewardMultiplier,
      damageScale: difficulty.enemyDamageMultiplier,
      scoreScale: difficulty.scoreMultiplier,
      baseRadius: this.base.radius,
    });
    this.enemies.push(enemy);

    const portal = this.path.getPointAt(Math.min(90, this.path.totalLength));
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
    const barrel = towerBarrelLength(tower.type, tower.level);
    const startX = tower.x + Math.cos(tower.angle) * barrel;
    const startY = tower.y + Math.sin(tower.angle) * barrel;
    const radius =
      tower.type === "heavy"
        ? 5.6
        : tower.type === "rapid"
          ? 2.6
          : tower.type === "slow"
            ? 4.6
            : tower.type === "splash"
              ? 5
              : 3.8;

    const projectile = new Projectile({
      x: startX,
      y: startY,
      target,
      damage: tower.damage,
      speed: config.projectileSpeed,
      color: config.color,
      radius,
      splashRadius: tower.splashRadius,
      towerType: tower.type,
      slow:
        tower.slowFactor > 0
          ? { factor: tower.slowFactor, duration: tower.slowDuration }
          : null,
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
      color: "#e8c56a",
      size: 13,
      life: 0.9,
    });
    this.audio.play("kill", { type: enemy.type });
  }

  onEnemyReachedCore(enemy) {
    const destroyed = this.base.takeDamage(enemy.baseDamage);

    this.effects.ring(this.base.x, this.base.y, {
      color: "#e2576a",
      startRadius: 26,
      endRadius: 100,
      life: 0.55,
      width: 3,
    });
    this.effects.burst(this.base.x, this.base.y, {
      color: "#e2576a",
      count: 16,
      speed: 190,
      size: 3,
      life: 0.6,
      gravity: 40,
    });
    this.effects.text(this.base.x, this.base.y - 80, `-${enemy.baseDamage} CORE`, {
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

  onGeneratorIncome(generator, amount) {
    const multiplier = this.difficulty.generatorIncomeMultiplier ?? 1;
    const value = Math.max(1, Math.round(amount * multiplier));
    this.economy.addCoins(value);

    this.effects.text(generator.x, generator.y - 30, `+${value}`, {
      color: "#9ff0c8",
      size: 12,
      life: 0.9,
      vy: -22,
    });
    this.effects.ring(generator.x, generator.y, {
      color: generator.config.color,
      startRadius: 8,
      endRadius: 34,
      life: 0.5,
      width: 2,
    });
    this.audio.play("income");
  }

  completeWave() {
    const completedWave = this.wave;
    const bonus = Math.round(
      GAME_CONFIG.waveClearBonus(completedWave) * this.difficulty.waveClearMultiplier
    );

    this.waveActive = false;
    this.waveSystem.finish();
    this.economy.addCoins(bonus);
    this.economy.addScore(completedWave * 100);
    this.effects.text(this.base.x, this.base.y - 96, `WAVE BONUS +${bonus}`, {
      color: "#e8c56a",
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
    this.audio.setMusicState("game");
    this.ui?.showBanner({
      kicker: `WAVE ${completedWave} CLEARED`,
      title: `+${bonus} COINS`,
      subtitle: `Wave ${this.wave} unlocked — upgrade your defenses`,
      tone: "success",
      duration: 2800,
    });
  }

  computeFinalScore() {
    const healthBonus = Math.round(this.base.health) * 12;
    const coinBonus = Math.floor(this.economy.coins) * 2;
    const waveBonus = this.wave * 100;
    const difficultyBonus = Math.round(
      this.economy.score * (this.difficulty.scoreMultiplier - 1)
    );
    return Math.round(
      this.economy.score + healthBonus + coinBonus + waveBonus + difficultyBonus
    );
  }

  persistRecords(completedWave, score = this.computeFinalScore()) {
    const previous = this.records;
    const isNewRecord =
      score > previous.highScore || completedWave > previous.highWave;
    this.records = Storage.saveRecord(score, completedWave);
    this.lastRecordWasNew = isNewRecord;
    return isNewRecord;
  }

  finalizeRun(wave, score) {
    const newRecord = this.persistRecords(wave, score);
    this.difficultyRecords = Storage.saveDifficultyResult(
      this.session.difficulty,
      score,
      wave
    );
    return newRecord;
  }

  victory() {
    this.state = "victory";
    this.waveActive = false;
    this.waveSystem.finish();
    this.clearSelection();

    const finalScore = this.computeFinalScore();
    const newRecord = this.finalizeRun(GAME_CONFIG.totalWaves, finalScore);

    let unlockedMission = null;
    if (this.session.mode === "campaign" && this.session.missionId) {
      const mission = this.getMission();
      if (mission) {
        const previous = this.progress.completed[mission.id];
        this.progress.completed[mission.id] = {
          bestScore: Math.max(previous?.bestScore ?? 0, finalScore),
          bestWave: GAME_CONFIG.totalWaves,
          completedAt: Date.now(),
        };
        if (mission.index < GAME_CONFIG.campaign.missions.length) {
          const nextIndex = mission.index + 1;
          if (nextIndex > this.progress.unlocked) {
            this.progress.unlocked = nextIndex;
            unlockedMission = GAME_CONFIG.campaign.missions[nextIndex - 1];
          }
        }
        Storage.saveCampaign(this.progress);
      }
    }

    this.effects.shake(0);
    for (let i = 0; i < 3; i += 1) {
      this.effects.ring(this.base.x, this.base.y, {
        color: i % 2 === 0 ? "#5fd39a" : "#4fc3e0",
        startRadius: 20 + i * 12,
        endRadius: 140 + i * 30,
        life: 1.2 + i * 0.2,
        width: 2,
      });
    }
    this.audio.setMusicState("victory");

    this.ui?.showEndScreen({
      victory: true,
      score: finalScore,
      wave: GAME_CONFIG.totalWaves,
      baseHealth: this.base.health,
      coins: this.economy.coins,
      newRecord,
      mission: this.getMission(),
      unlockedMission,
      nextMissionName: this.getNextMissionName(),
    });
    this.ui?.showRecords(this.records);
  }

  defeat() {
    if (this.state !== "playing") return;
    this.state = "defeat";
    this.waveActive = false;
    this.waveSystem.finish();
    this.clearSelection();

    const finalScore = this.computeFinalScore();
    const newRecord = this.finalizeRun(this.wave, finalScore);
    this.audio.setMusicState("defeat");
    this.effects.shake(12);

    this.ui?.showEndScreen({
      victory: false,
      score: finalScore,
      wave: this.wave,
      baseHealth: this.base.health,
      coins: this.economy.coins,
      newRecord,
      mission: this.getMission(),
      unlockedMission: null,
      nextMissionName: null,
    });
    this.ui?.showRecords(this.records);
  }

  getWaveRemaining() {
    const alive = this.enemies.reduce((count, enemy) => count + (enemy.alive ? 1 : 0), 0);
    return alive + this.waveSystem.pending;
  }

  // ==================================================================== economy
  getTowerCost(type) {
    const config = GAME_CONFIG.towers[type];
    if (!config) return 0;
    return Math.round(config.cost * (this.difficulty.costMultiplier ?? 1));
  }

  getGeneratorCost(type) {
    const config = GAME_CONFIG.generators[type];
    if (!config) return 0;
    return Math.round(config.cost * (this.difficulty.costMultiplier ?? 1));
  }

  isGeneratorAvailable(type) {
    const config = GAME_CONFIG.generators[type];
    if (!config) return false;
    if (this.session.mode !== "campaign" || !config.unlockMission) return true;
    return this.progress.unlocked >= config.unlockMission;
  }

  buildTower(type, slotIndex) {
    if (this.state !== "playing") return false;
    const towerConfig = GAME_CONFIG.towers[type];
    const slot = this.map.buildSlots[slotIndex];
    if (!towerConfig || !slot) return false;

    if (this.blockedSlots.has(slotIndex)) {
      this.ui?.showToast("This build pad is blocked on this difficulty");
      this.audio.play("denied");
      return false;
    }

    if (this.getTowerAt(slotIndex)) {
      this.ui?.showToast("That pad is already occupied");
      this.audio.play("denied");
      return false;
    }

    const cost = this.getTowerCost(type);
    if (!this.economy.spend(cost)) {
      this.audio.play("denied");
      this.ui?.showToast(`Need ${cost} coins to build this tower`);
      return false;
    }

    const tower = new Tower(type, slotIndex, slot.x, slot.y, {
      costMultiplier: this.difficulty.costMultiplier ?? 1,
    });
    this.towers.push(tower);
    this.placementType = null;
    this.placementKind = null;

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

  buildGenerator(type, resourceIndex) {
    if (this.state !== "playing") return false;
    const config = GAME_CONFIG.generators[type];
    const slot = this.map.resourceSlots[resourceIndex];
    if (!config || !slot) return false;

    if (!this.isGeneratorAvailable(type)) {
      this.audio.play("denied");
      this.ui?.showToast("Complete mission 3 to unlock the Advanced Reactor");
      return false;
    }

    if (this.getGeneratorAt(resourceIndex)) {
      this.ui?.showToast("That resource pad is already occupied");
      this.audio.play("denied");
      return false;
    }

    const cost = this.getGeneratorCost(type);
    if (!this.economy.spend(cost)) {
      this.audio.play("denied");
      this.ui?.showToast(`Need ${cost} coins to build this generator`);
      return false;
    }

    const generator = new ResourceGenerator(type, resourceIndex, slot.x, slot.y, {
      costMultiplier: this.difficulty.costMultiplier ?? 1,
    });
    this.generators.push(generator);
    this.placementType = null;
    this.placementKind = null;

    this.effects.ring(slot.x, slot.y, {
      color: config.color,
      startRadius: 6,
      endRadius: 50,
      life: 0.5,
      width: 2.5,
    });
    this.effects.burst(slot.x, slot.y, {
      color: config.color,
      count: 12,
      speed: 140,
      size: 2.4,
      life: 0.5,
    });
    this.audio.play("build");
    this.selectGenerator(generator);
    return true;
  }

  upgradeSelected() {
    if (this.selectedGenerator) return this.upgradeSelectedGenerator();
    return this.upgradeSelectedTower();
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
      endRadius: 62,
      life: 0.65,
      width: 3,
    });
    this.effects.burst(tower.x, tower.y, {
      color: config.accent,
      count: 18,
      speed: 140,
      size: 2.6,
      life: 0.7,
      gravity: -20,
    });
    this.effects.text(tower.x, tower.y - 34, `UPGRADE · LEVEL ${tower.level}`, {
      color: "#9ff0c8",
      size: 13,
      life: 1.2,
      vy: -24,
    });
    this.audio.play("upgrade");
    return true;
  }

  upgradeSelectedGenerator() {
    const generator = this.selectedGenerator;
    if (!generator || this.state !== "playing") return false;

    if (generator.isMaxLevel) {
      this.ui?.showToast("This generator is already at maximum level");
      this.audio.play("denied");
      return false;
    }

    const cost = generator.upgradeCost;
    if (!this.economy.spend(cost)) {
      this.audio.play("denied");
      this.ui?.showToast(`Need ${cost} coins to upgrade this generator`);
      return false;
    }

    generator.upgrade();
    this.effects.ring(generator.x, generator.y, {
      color: generator.config.color,
      startRadius: 12,
      endRadius: 58,
      life: 0.6,
      width: 2.8,
    });
    this.effects.burst(generator.x, generator.y, {
      color: generator.config.accent,
      count: 14,
      speed: 120,
      size: 2.4,
      life: 0.6,
      gravity: -18,
    });
    this.effects.text(generator.x, generator.y - 34, `LEVEL ${generator.level}`, {
      color: "#9ff0c8",
      size: 13,
      life: 1,
      vy: -20,
    });
    this.audio.play("upgrade");
    return true;
  }

  sellSelected() {
    if (this.selectedGenerator) return this.sellSelectedGenerator();
    return this.sellSelectedTower();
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
      color: "#e8c56a",
      size: 14,
      life: 0.9,
    });
    this.audio.play("sell");

    this.clearSelection();
    this.ui?.showToast(`Tower sold for ${refund} coins`);
    return true;
  }

  sellSelectedGenerator() {
    const generator = this.selectedGenerator;
    if (!generator || this.state !== "playing") return false;

    const refund = generator.sellValue;
    this.economy.addCoins(refund);
    this.generators = this.generators.filter((item) => item !== generator);

    this.effects.burst(generator.x, generator.y, {
      color: generator.config.color,
      count: 10,
      speed: 110,
      size: 2,
      life: 0.45,
    });
    this.effects.text(generator.x, generator.y - 30, `+${refund}`, {
      color: "#e8c56a",
      size: 14,
      life: 0.9,
    });
    this.audio.play("sell");

    this.clearSelection();
    this.ui?.showToast(`Generator sold for ${refund} coins`);
    return true;
  }

  updateSetting(key, value) {
    if (!(key in this.settings)) return;
    let next;
    if (key === "musicVolume" || key === "sfxVolume") {
      next = clamp(Number(value), 0, 1);
    } else {
      next = Boolean(value);
    }
    this.settings = { ...this.settings, [key]: next };
    Storage.saveSettings(this.settings);
    if (key === "effects") this.effects.setEnabled(next);
    this.audio.setSettings(this.settings);
  }

  resetRecords() {
    Storage.resetRecords();
    this.records = { highScore: 0, highWave: 0 };
    this.difficultyRecords = Storage.loadDifficultyRecords();
    this.ui?.showRecords(this.records);
  }

  // ================================================================== selection
  getTowerAt(slotIndex) {
    return this.towers.find((tower) => tower.slotIndex === slotIndex) ?? null;
  }

  getGeneratorAt(resourceIndex) {
    return this.generators.find((generator) => generator.slotIndex === resourceIndex) ?? null;
  }

  getSlotAt(x, y) {
    let best = -1;
    let bestDistance = 31;
    this.map.buildSlots.forEach((slot, index) => {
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

  getResourceSlotAt(x, y) {
    let best = -1;
    let bestDistance = 31;
    (this.map.resourceSlots ?? []).forEach((slot, index) => {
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

  isSlotBlocked(slotIndex) {
    return this.blockedSlots.has(slotIndex);
  }

  selectTower(tower) {
    this.placementType = null;
    this.placementKind = null;
    this.selectedTower = tower;
    this.selectedGenerator = null;
    this.selectedSlotIndex = tower.slotIndex;
    this.selectedResourceIndex = null;
    this.hoveredTower = tower;
    this.hoveredGenerator = null;
  }

  selectGenerator(generator) {
    this.placementType = null;
    this.placementKind = null;
    this.selectedTower = null;
    this.selectedGenerator = generator;
    this.selectedSlotIndex = null;
    this.selectedResourceIndex = generator.slotIndex;
    this.hoveredTower = null;
    this.hoveredGenerator = generator;
  }

  selectSlot(slotIndex) {
    this.selectedTower = null;
    this.selectedGenerator = null;
    this.selectedResourceIndex = null;
    this.selectedSlotIndex = slotIndex;
    this.placementType = null;
    this.placementKind = null;
  }

  selectResourceSlot(resourceIndex) {
    this.selectedTower = null;
    this.selectedGenerator = null;
    this.selectedSlotIndex = null;
    this.selectedResourceIndex = resourceIndex;
    this.placementType = null;
    this.placementKind = null;
  }

  selectTowerType(type) {
    if (this.state !== "playing") return;
    if (!GAME_CONFIG.towers[type]) return;

    if (this.placementKind === "tower" && this.placementType === type) {
      this.placementType = null;
      this.placementKind = null;
      return;
    }

    this.placementKind = "tower";
    this.placementType = type;
    this.selectedTower = null;
    this.selectedGenerator = null;
    this.selectedSlotIndex = null;
    this.selectedResourceIndex = null;
    this.audio.play("click");
  }

  selectGeneratorType(type) {
    if (this.state !== "playing") return;
    if (!GAME_CONFIG.generators[type]) return;
    if (!this.isGeneratorAvailable(type)) {
      this.audio.play("denied");
      this.ui?.showToast("Complete mission 3 to unlock the Advanced Reactor");
      return;
    }

    if (this.placementKind === "generator" && this.placementType === type) {
      this.placementType = null;
      this.placementKind = null;
      return;
    }

    this.placementKind = "generator";
    this.placementType = type;
    this.selectedTower = null;
    this.selectedGenerator = null;
    this.selectedSlotIndex = null;
    this.selectedResourceIndex = null;
    this.audio.play("click");
  }

  clearSelection() {
    this.selectedTower = null;
    this.selectedGenerator = null;
    this.selectedSlotIndex = null;
    this.selectedResourceIndex = null;
    this.placementType = null;
    this.placementKind = null;
  }

  cancel() {
    if (this.placementType) {
      this.placementType = null;
      this.placementKind = null;
      return;
    }
    this.clearSelection();
  }

  // ====================================================================== input
  onPointerMove(x, y) {
    if (this.state !== "playing") {
      this.hoverSlotIndex = -1;
      this.hoverResourceIndex = -1;
      this.hoveredTower = null;
      this.hoveredGenerator = null;
      return;
    }
    const slot = this.getSlotAt(x, y);
    const resource = this.getResourceSlotAt(x, y);
    this.hoverSlotIndex = slot;
    this.hoverResourceIndex = resource;
    this.hoveredTower = slot >= 0 ? this.getTowerAt(slot) : null;
    this.hoveredGenerator = resource >= 0 ? this.getGeneratorAt(resource) : null;
  }

  onPointerLeave() {
    this.hoverSlotIndex = -1;
    this.hoverResourceIndex = -1;
    this.hoveredTower = null;
    this.hoveredGenerator = null;
  }

  onPointerDown(x, y, button) {
    if (this.state !== "playing") return;

    if (button === 2) {
      this.cancel();
      return;
    }

    const slotIndex = this.getSlotAt(x, y);
    const resourceIndex = this.getResourceSlotAt(x, y);

    if (this.placementKind === "tower") {
      if (slotIndex >= 0) {
        const tower = this.getTowerAt(slotIndex);
        if (tower) {
          this.selectTower(tower);
          return;
        }
        this.buildTower(this.placementType, slotIndex);
        return;
      }
      if (resourceIndex < 0) this.clearSelection();
      return;
    }

    if (this.placementKind === "generator") {
      if (resourceIndex >= 0) {
        const generator = this.getGeneratorAt(resourceIndex);
        if (generator) {
          this.selectGenerator(generator);
          return;
        }
        this.buildGenerator(this.placementType, resourceIndex);
        return;
      }
      if (slotIndex < 0) this.clearSelection();
      return;
    }

    if (slotIndex >= 0) {
      const tower = this.getTowerAt(slotIndex);
      if (tower) this.selectTower(tower);
      else this.selectSlot(slotIndex);
      return;
    }

    if (resourceIndex >= 0) {
      const generator = this.getGeneratorAt(resourceIndex);
      if (generator) this.selectGenerator(generator);
      else this.selectResourceSlot(resourceIndex);
      return;
    }

    this.clearSelection();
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
      } else if (screen === "howto" || screen === "campaign" || screen === "difficulty") {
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

    const towerIndex = ["1", "2", "3", "4", "5"].indexOf(key);
    if (towerIndex >= 0) {
      event.preventDefault();
      this.selectTowerType(TOWER_TYPES[towerIndex]);
      return;
    }

    const generatorIndex = ["6", "7"].indexOf(key);
    if (generatorIndex >= 0) {
      event.preventDefault();
      this.selectGeneratorType(GENERATOR_TYPES[generatorIndex]);
      return;
    }

    if (key === " ") {
      event.preventDefault();
      if (!onButton) this.startWave();
      return;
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
    if (this.wave >= GAME_CONFIG.totalWaves) this.audio.setMusicState("final");
    else if (this.wave >= 7) this.audio.setMusicState("intense");
    else this.audio.setMusicState("game");

    this.ui?.showBanner({
      kicker: `WAVE ${this.wave} / ${GAME_CONFIG.totalWaves}`,
      title: this.wave >= GAME_CONFIG.totalWaves ? "FINAL ASSAULT" : "HOSTILES INBOUND",
      subtitle: WaveSystem.describeWave(
        this.wave,
        this.difficulty.enemyCountMultiplier
      ),
      tone: "danger",
      duration: 2400,
    });
    return true;
  }
}
