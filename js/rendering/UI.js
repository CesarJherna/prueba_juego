import { GAME_CONFIG, TOWER_TYPES } from "../config.js";
import { formatNumber } from "../utils/MathUtils.js";
import { WaveSystem } from "../systems/WaveSystem.js";

const byId = (id) => document.getElementById(id);

/** Owns every DOM element, screen and HUD update. */
export class UI {
  constructor(game) {
    this.game = game;
    this.settingsReturn = "menu";
    this.activeScreen = null;
    this.bannerTimer = null;
    this.toastTimer = null;
    this.panelSignature = "";
    this.waveButtonSignature = "";
    this.lastHud = {};
    this.panelHidden = true;

    this.cacheElements();
    this.bindEvents();
    this.applySettings();
    this.showRecords(game.records);
    this.els.menuVersion.textContent = GAME_CONFIG.version;
    this.openScreen("menu");
  }

  cacheElements() {
    this.els = {
      coreValue: byId("core-value"),
      coreBar: byId("core-bar"),
      coreMeter: byId("core-meter"),
      coins: byId("coins-value"),
      wave: byId("wave-value"),
      score: byId("score-value"),
      speedButton: byId("speed-button"),
      speedLabel: byId("speed-label"),
      pauseButton: byId("pause-button"),
      settingsButton: byId("settings-button"),
      waveButton: byId("wave-button"),
      waveButtonLabel: byId("wave-button-label"),
      waveStatus: byId("wave-status"),
      towerCards: [...document.querySelectorAll(".tower-card")],
      panel: byId("tower-panel"),
      panelEyebrow: byId("panel-eyebrow"),
      panelTitle: byId("panel-title"),
      panelDesc: byId("panel-desc"),
      panelStats: byId("panel-stats"),
      panelBuild: byId("panel-build"),
      panelActions: byId("panel-actions"),
      panelUpgrade: byId("panel-upgrade"),
      panelSell: byId("panel-sell"),
      panelClose: byId("panel-close"),
      banner: byId("banner"),
      bannerKicker: byId("banner-kicker"),
      bannerTitle: byId("banner-title"),
      bannerSubtitle: byId("banner-subtitle"),
      toast: byId("toast"),
      screenLayer: byId("screen-layer"),
      screens: Object.fromEntries(
        [...document.querySelectorAll(".screen")].map((element) => [element.dataset.screen, element])
      ),
      menuHighScore: byId("menu-highscore"),
      menuHighWave: byId("menu-highwave"),
      menuVersion: byId("menu-version"),
      endModal: byId("end-modal"),
      endKicker: byId("end-kicker"),
      endTitle: byId("end-title"),
      endSubtitle: byId("end-subtitle"),
      endStats: byId("end-stats"),
      resetScores: byId("reset-scores"),
      toggles: {
        sound: byId("toggle-sound"),
        music: byId("toggle-music"),
        effects: byId("toggle-effects"),
      },
    };
  }

  on(element, event, handler) {
    if (!element) return;
    element.addEventListener(event, handler);
  }

  bindEvents() {
    const game = this.game;

    this.on(byId("play-button"), "click", () => game.startNewGame());
    this.on(byId("howto-button"), "click", () => this.openScreen("howto"));
    this.on(byId("howto-close"), "click", () => this.openScreen("menu"));
    this.on(byId("howto-back"), "click", () => this.openScreen("menu"));
    this.on(byId("menu-settings-button"), "click", () => this.openSettings("menu"));

    this.on(byId("pause-resume"), "click", () => game.resume());
    this.on(byId("pause-restart"), "click", () => game.restart());
    this.on(byId("pause-settings"), "click", () => this.openSettings("pause"));
    this.on(byId("pause-menu"), "click", () => game.toMenu());

    this.on(byId("settings-close"), "click", () => this.closeSettings());
    this.on(byId("end-restart"), "click", () => game.startNewGame());
    this.on(byId("end-menu"), "click", () => game.toMenu());

    for (const [key, button] of Object.entries(this.els.toggles)) {
      this.on(button, "click", () => {
        game.updateSetting(key, !game.settings[key]);
        this.applySettings();
      });
    }

    this.on(this.els.resetScores, "click", () => {
      game.resetRecords();
      this.showRecords(game.records);
      const original = "RESET RECORDS";
      this.els.resetScores.textContent = "RECORDS CLEARED";
      this.els.resetScores.disabled = true;
      window.setTimeout(() => {
        this.els.resetScores.textContent = original;
        this.els.resetScores.disabled = false;
      }, 1600);
    });

    this.on(this.els.speedButton, "click", () => game.toggleSpeed());
    this.on(this.els.pauseButton, "click", () => game.pause());
    this.on(this.els.settingsButton, "click", () => {
      let from = this.activeScreen ?? "menu";
      if (game.state === "playing") {
        game.pause();
        from = "pause";
      }
      this.openSettings(from);
    });

    this.on(this.els.waveButton, "click", () => game.startWave());
    this.on(this.els.panelClose, "click", () => game.clearSelection());
    this.on(this.els.panelUpgrade, "click", () => game.upgradeSelectedTower());
    this.on(this.els.panelSell, "click", () => game.sellSelectedTower());

    this.els.towerCards.forEach((card) => {
      this.on(card, "click", () => game.selectTowerType(card.dataset.tower));
    });
  }

  // ================================================================== settings
  applySettings() {
    for (const [key, button] of Object.entries(this.els.toggles)) {
      if (!button) continue;
      button.setAttribute("aria-checked", String(Boolean(this.game.settings[key])));
    }
  }

  showRecords(records) {
    this.els.menuHighScore.textContent = formatNumber(records.highScore || 0);
    this.els.menuHighWave.textContent = String(records.highWave || 0);
  }

  // ================================================================== screens
  openScreen(name) {
    const layer = this.els.screenLayer;
    const target = this.els.screens[name];
    if (!target) return;

    layer.classList.add("is-active");
    layer.setAttribute("aria-hidden", "false");

    for (const [key, element] of Object.entries(this.els.screens)) {
      const active = key === name;
      element.hidden = !active;
      element.classList.toggle("is-active", active);
    }

    this.activeScreen = name;

    requestAnimationFrame(() => {
      if (this.activeScreen !== name) return;
      const focusable = target.querySelector("button:not(:disabled)");
      if (focusable) focusable.focus({ preventScroll: true });
    });
  }

  closeScreens() {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.els.screenLayer.classList.remove("is-active");
    this.els.screenLayer.setAttribute("aria-hidden", "true");
    for (const element of Object.values(this.els.screens)) {
      element.hidden = true;
      element.classList.remove("is-active");
    }
    this.activeScreen = null;
  }

  openSettings(from = "menu") {
    this.settingsReturn = from;
    this.openScreen("settings");
  }

  closeSettings() {
    this.openScreen(this.settingsReturn || "menu");
  }

  // ==================================================================== banner
  showBanner({ kicker = "", title = "", subtitle = "", tone = "", duration = 2600 } = {}) {
    const banner = this.els.banner;
    this.els.bannerKicker.textContent = kicker;
    this.els.bannerTitle.textContent = title;
    this.els.bannerSubtitle.textContent = subtitle;
    banner.classList.remove("banner--danger", "banner--success");
    if (tone) banner.classList.add(`banner--${tone}`);

    banner.hidden = false;
    banner.style.animation = "none";
    void banner.offsetWidth;
    banner.style.animation = "";

    window.clearTimeout(this.bannerTimer);
    this.bannerTimer = window.setTimeout(() => {
      banner.hidden = true;
    }, duration);
  }

  showToast(message, duration = 1900) {
    const toast = this.els.toast;
    toast.textContent = message;
    toast.hidden = false;
    toast.style.animation = "none";
    void toast.offsetWidth;
    toast.style.animation = "";
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, duration);
  }

  // ===================================================================== panel
  updatePanel() {
    const game = this.game;
    const hasSelection =
      (game.state === "playing" || game.state === "paused") &&
      (game.selectedTower || game.selectedSlotIndex !== null);

    if (!hasSelection) {
      if (!this.panelHidden) {
        this.els.panel.hidden = true;
        this.panelHidden = true;
        this.panelSignature = "";
      }
      return;
    }

    this.panelHidden = false;
    this.els.panel.hidden = false;

    const tower = game.selectedTower;
    const slotIndex = game.selectedSlotIndex;
    const signature = tower
      ? `tower|${tower.type}|${tower.level}|${Math.floor(game.economy.coins)}`
      : `build|${slotIndex}|${Math.floor(game.economy.coins)}`;

    if (signature === this.panelSignature) return;
    this.panelSignature = signature;

    if (tower) this.renderTowerPanel(tower);
    else this.renderBuildPanel(slotIndex);
  }

  renderBuildPanel(slotIndex) {
    const slotNumber = String(slotIndex + 1).padStart(2, "0");
    this.els.panelEyebrow.textContent = `BUILD PAD ${slotNumber}`;
    this.els.panelTitle.textContent = "BUILD TOWER";
    this.els.panelDesc.textContent = "Choose a defensive tower. All towers target the first enemy on the path.";
    this.els.panelStats.innerHTML = "";
    this.els.panelActions.hidden = true;

    this.els.panelBuild.innerHTML = TOWER_TYPES.map((type) => {
      const config = GAME_CONFIG.towers[type];
      const stats = config.levels[0];
      const affordable = this.game.economy.canAfford(config.cost);
      return `
        <button class="build-option ${affordable ? "" : "is-unaffordable"}" type="button" data-build="${type}">
          <span class="build-option__dot" style="--opt-color: ${config.color}"></span>
          <span class="build-option__body">
            <span class="build-option__name">${config.name.toUpperCase()}</span>
            <span class="build-option__meta">DMG ${stats.damage} · RNG ${stats.range} · ${stats.attackSpeed}/s</span>
          </span>
          <span class="build-option__cost">${config.cost}</span>
        </button>
      `;
    }).join("");

    this.els.panelBuild.querySelectorAll("[data-build]").forEach((button) => {
      button.addEventListener("click", () => {
        this.game.buildTower(button.dataset.build, slotIndex);
      });
    });
  }

  renderTowerPanel(tower) {
    const config = tower.config;
    const stats = tower.stats;
    const next = tower.nextStats;

    this.els.panelEyebrow.textContent = `TOWER ONLINE · LEVEL ${tower.level} / ${tower.maxLevel}`;
    this.els.panelTitle.textContent = config.name.toUpperCase();
    this.els.panelDesc.textContent = config.description;
    this.els.panelBuild.innerHTML = "";
    this.els.panelActions.hidden = false;

    const delta = (current, future, digits = 0) => {
      if (!next) return "";
      const difference = future - current;
      if (difference <= 0) return "";
      return `+${difference.toFixed(digits)}`;
    };

    const statCard = (label, value, upgrade = "") => `
      <div class="pstat">
        <span class="pstat__label">${label}</span>
        <span class="pstat__value">${value}${upgrade ? `<span class="up">${upgrade}</span>` : ""}</span>
      </div>
    `;

    let statsHtml = "";
    statsHtml += statCard("DAMAGE", stats.damage, delta(stats.damage, next?.damage ?? stats.damage));
    statsHtml += statCard("RANGE", stats.range, delta(stats.range, next?.range ?? stats.range));
    statsHtml += statCard(
      "FIRE RATE",
      `${stats.attackSpeed.toFixed(2)}/s`,
      delta(stats.attackSpeed, next?.attackSpeed ?? stats.attackSpeed, 2)
    );
    statsHtml += statCard("DPS", (stats.damage * stats.attackSpeed).toFixed(1));

    if (tower.splashRadius > 0) {
      statsHtml += `
        <div class="pstat pstat--wide">
          <span class="pstat__label">SPLASH RADIUS</span>
          <span class="pstat__value">${tower.splashRadius} <span class="up">area damage</span></span>
        </div>
      `;
    } else {
      statsHtml += `
        <div class="pstat pstat--wide">
          <span class="pstat__label">TARGETING</span>
          <span class="pstat__value">FIRST IN PATH</span>
        </div>
      `;
    }

    this.els.panelStats.innerHTML = statsHtml;

    if (tower.isMaxLevel) {
      this.els.panelUpgrade.textContent = "MAX LEVEL";
      this.els.panelUpgrade.disabled = true;
    } else {
      const cost = tower.upgradeCost;
      this.els.panelUpgrade.textContent = `UPGRADE · ${cost}`;
      this.els.panelUpgrade.disabled = !this.game.economy.canAfford(cost);
    }

    this.els.panelSell.textContent = `SELL · +${tower.sellValue}`;
  }

  // ======================================================================= HUD
  sync() {
    const game = this.game;
    const els = this.els;

    const health = Math.max(0, Math.ceil(game.base.health));
    const healthRatio = game.base.ratio;
    if (this.lastHud.health !== health) {
      els.coreValue.textContent = String(health);
      els.coreMeter.setAttribute("aria-valuenow", String(health));
      this.lastHud.health = health;
    }
    if (this.lastHud.healthRatio !== healthRatio) {
      els.coreBar.style.width = `${Math.max(0, healthRatio * 100)}%`;
      els.coreBar.classList.toggle("is-warning", healthRatio <= 0.6 && healthRatio > 0.3);
      els.coreBar.classList.toggle("is-critical", healthRatio <= 0.3);
      this.lastHud.healthRatio = healthRatio;
    }

    const coins = Math.floor(game.economy.coins);
    if (this.lastHud.coins !== coins) {
      els.coins.textContent = formatNumber(coins);
      this.lastHud.coins = coins;
    }

    if (this.lastHud.wave !== game.wave) {
      els.wave.textContent = String(game.wave);
      this.lastHud.wave = game.wave;
    }

    const score = Math.round(game.economy.score);
    if (this.lastHud.score !== score) {
      els.score.textContent = formatNumber(score);
      this.lastHud.score = score;
    }

    const speed = game.speed;
    if (this.lastHud.speed !== speed) {
      els.speedLabel.textContent = `${speed}×`;
      els.speedButton.title = `Game speed: ${speed}× (click to toggle)`;
      this.lastHud.speed = speed;
    }

    this.updateWaveButton();
    this.updateTowerCards();
    this.updatePanel();

    // Cursor feedback over build pads.
    const canvas = this.game.renderer.canvas;
    const overPad = game.hoverSlotIndex >= 0 && !game.getTowerAt(game.hoverSlotIndex);
    canvas.classList.toggle("is-over-pad", overPad && !game.placementType);
    canvas.classList.toggle("is-placing", Boolean(game.placementType));
  }

  updateWaveButton() {
    const game = this.game;
    let label = "START WAVE";
    let status = "Build your defenses, then start the wave.";
    let disabled = true;
    let ready = false;

    if (game.waveActive) {
      const remaining = game.getWaveRemaining();
      label = `WAVE ${game.wave} ACTIVE`;
      status = `${remaining} hostiles remaining · wave ${game.wave} / ${GAME_CONFIG.totalWaves}`;
    } else if (game.state === "playing" || game.state === "paused") {
      if (game.wave > GAME_CONFIG.totalWaves) {
        label = "ALL WAVES CLEARED";
        status = "The core is safe.";
      } else {
        label = `START WAVE ${game.wave}`;
        status = `Next: ${WaveSystem.describeWave(game.wave)}`;
        disabled = game.state !== "playing";
        ready = game.state === "playing";
      }
    } else if (game.state === "victory") {
      label = "VICTORY";
      status = "All waves defeated.";
    } else if (game.state === "defeat") {
      label = "CORE LOST";
      status = "Defeat.";
    }

    const signature = `${label}|${status}|${disabled}|${ready}`;
    if (signature === this.waveButtonSignature) return;
    this.waveButtonSignature = signature;

    this.els.waveButtonLabel.textContent = label;
    this.els.waveStatus.textContent = status;
    this.els.waveButton.disabled = disabled;
    this.els.waveButton.classList.toggle("is-ready", ready);
  }

  updateTowerCards() {
    const game = this.game;
    for (const card of this.els.towerCards) {
      const type = card.dataset.tower;
      const config = GAME_CONFIG.towers[type];
      const affordable = game.economy.canAfford(config.cost);
      const selected = game.placementType === type;
      card.classList.toggle("is-unaffordable", !affordable);
      card.classList.toggle("is-selected", selected);
      card.setAttribute("aria-pressed", String(selected));
      card.disabled = game.state !== "playing";
    }
  }

  // ====================================================================== end
  showEndScreen({ victory, score, wave, baseHealth, coins, newRecord }) {
    const els = this.els;
    els.endModal.classList.toggle("is-victory", victory);
    els.endModal.classList.toggle("is-defeat", !victory);
    els.endKicker.textContent = victory ? "SIMULATION COMPLETE" : "SIMULATION FAILED";
    els.endTitle.textContent = victory ? "VICTORY" : "GAME OVER";
    els.endSubtitle.textContent = victory
      ? `All waves defeated. The core survived.${newRecord ? " New high score!" : ""}`
      : `The core has been destroyed.${newRecord ? " New high score!" : ""}`;

    const stats = [
      { label: "SCORE", value: formatNumber(score), highlight: true },
      {
        label: victory ? "WAVES CLEARED" : "WAVE REACHED",
        value: victory ? `${GAME_CONFIG.totalWaves} / ${GAME_CONFIG.totalWaves}` : `${wave} / ${GAME_CONFIG.totalWaves}`,
      },
      {
        label: "CORE INTEGRITY",
        value: `${Math.max(0, Math.ceil(baseHealth))} / ${GAME_CONFIG.baseHealth}`,
      },
      { label: "COINS", value: formatNumber(coins) },
    ];

    els.endStats.innerHTML = stats
      .map(
        (stat) => `
        <div class="end-stat ${stat.highlight ? "end-stat--highlight" : ""}">
          <span class="end-stat__label">${stat.label}</span>
          <span class="end-stat__value">${stat.value}</span>
        </div>
      `
      )
      .join("");

    this.openScreen("end");
  }
}
