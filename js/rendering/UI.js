import { GAME_CONFIG, TOWER_TYPES, GENERATOR_TYPES } from "../config.js";
import { formatNumber } from "../utils/MathUtils.js";
import { WaveSystem } from "../systems/WaveSystem.js";

const byId = (id) => document.getElementById(id);

const COIN_ICON = `
  <svg viewBox="0 0 24 24" class="icon icon--sm" aria-hidden="true">
    <circle cx="12" cy="12" r="8.4" fill="none" stroke="currentColor" stroke-width="1.8" />
    <path d="M12 8v8M9.8 10h4.4M9.8 14h4.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
  </svg>
`;

const TOWER_ICONS = {
  assault: `
    <circle cx="24" cy="27" r="14" fill="none" stroke="currentColor" stroke-width="1.4" opacity="0.4" />
    <path d="M24 11 31 27 24 43 17 27Z" fill="currentColor" opacity="0.16" />
    <rect x="22" y="4.5" width="4" height="19" rx="2" fill="currentColor" />
    <rect x="19" y="20" width="10" height="7" rx="2" fill="currentColor" opacity="0.65" />
    <circle cx="24" cy="27" r="4.6" fill="none" stroke="currentColor" stroke-width="1.6" />
  `,
  rapid: `
    <circle cx="24" cy="27" r="14" fill="none" stroke="currentColor" stroke-width="1.4" opacity="0.4" />
    <rect x="18" y="5" width="3.4" height="18" rx="1.7" fill="currentColor" />
    <rect x="24.6" y="5" width="3.4" height="18" rx="1.7" fill="currentColor" />
    <rect x="16.5" y="21" width="13" height="7" rx="2.4" fill="currentColor" opacity="0.65" />
    <circle cx="24" cy="28" r="4.4" fill="none" stroke="currentColor" stroke-width="1.6" />
  `,
  heavy: `
    <circle cx="24" cy="28" r="14" fill="none" stroke="currentColor" stroke-width="1.4" opacity="0.4" />
    <path d="M17 25h13l-2-10h-9Z" fill="currentColor" opacity="0.7" />
    <rect x="19" y="4.5" width="10" height="12" rx="3.2" fill="currentColor" />
    <circle cx="24" cy="18" r="3.4" fill="#070b10" />
    <path d="M14 28h19v7H14Z" fill="currentColor" opacity="0.45" />
    <circle cx="23.5" cy="32" r="3.2" fill="currentColor" />
  `,
  slow: `
    <circle cx="24" cy="27" r="14" fill="none" stroke="currentColor" stroke-width="1.4" opacity="0.4" />
    <circle cx="24" cy="24" r="8.6" fill="none" stroke="currentColor" stroke-width="1.7" />
    <circle cx="24" cy="24" r="3.2" fill="currentColor" />
    <path d="M24 8v8M24 32v7M9 24h8M31 24h7M13.4 13.4l5.6 5.6M29 29l5.6 5.6M34.6 13.4 29 19M19 29l-5.6 5.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity="0.8" />
    <path d="M15 36h18v4H15Z" fill="currentColor" opacity="0.5" />
  `,
  splash: `
    <circle cx="24" cy="28" r="14" fill="none" stroke="currentColor" stroke-width="1.4" opacity="0.4" />
    <path d="M17 27h14v8H17Z" fill="currentColor" opacity="0.5" />
    <path d="M20 23 34 9l4 4-14 14Z" fill="currentColor" opacity="0.8" />
    <circle cx="37" cy="10" r="3.4" fill="currentColor" />
    <circle cx="24" cy="32" r="4" fill="none" stroke="currentColor" stroke-width="1.6" />
    <path d="M11 38h26" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity="0.5" />
  `,
};

const GENERATOR_ICONS = {
  extractor: `
    <path d="M14 20h20v20H14Z" fill="currentColor" opacity="0.16" />
    <rect x="16" y="15" width="16" height="7" rx="2.4" fill="currentColor" opacity="0.7" />
    <rect x="16" y="25" width="16" height="7" rx="2.4" fill="currentColor" opacity="0.45" />
    <rect x="16" y="35" width="16" height="5" rx="2" fill="currentColor" opacity="0.3" />
    <circle cx="24" cy="18.5" r="3" fill="#070b10" />
    <path d="M24 8v5M24 41v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
  `,
  reactor: `
    <path d="M24 6 38 14v20L24 42 10 34V14Z" fill="none" stroke="currentColor" stroke-width="1.8" opacity="0.7" />
    <path d="M24 12 33 17v14L24 36 15 31V17Z" fill="currentColor" opacity="0.18" />
    <circle cx="24" cy="24" r="6" fill="none" stroke="currentColor" stroke-width="1.8" />
    <circle cx="24" cy="24" r="2.6" fill="currentColor" />
    <path d="M24 12v6M24 30v6M15 17l5 3M28 28l5 3M33 17l-5 3M20 28l-5 3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" opacity="0.8" />
  `,
};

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
    this.towerCards = [];
    this.generatorCards = [];

    this.cacheElements();
    this.renderDock();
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
      hudMap: byId("hud-map"),
      hudDifficulty: byId("hud-difficulty"),
      speedButton: byId("speed-button"),
      speedLabel: byId("speed-label"),
      pauseButton: byId("pause-button"),
      settingsButton: byId("settings-button"),
      waveButton: byId("wave-button"),
      waveButtonLabel: byId("wave-button-label"),
      waveStatus: byId("wave-status"),
      towerCards: byId("tower-cards"),
      generatorCards: byId("generator-cards"),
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
      menuCampaignProgress: byId("menu-campaign-progress"),
      menuVersion: byId("menu-version"),
      campaignGrid: byId("campaign-grid"),
      campaignProgress: byId("campaign-progress"),
      difficultyGrid: byId("difficulty-grid"),
      endModal: byId("end-modal"),
      endKicker: byId("end-kicker"),
      endTitle: byId("end-title"),
      endSubtitle: byId("end-subtitle"),
      endStats: byId("end-stats"),
      endBonus: byId("end-bonus"),
      endNext: byId("end-next"),
      endRestart: byId("end-restart"),
      resetScores: byId("reset-scores"),
      toggles: {
        sound: byId("toggle-sound"),
        music: byId("toggle-music"),
        effects: byId("toggle-effects"),
      },
      volumes: {
        musicVolume: { input: byId("music-volume"), value: byId("music-volume-value") },
        sfxVolume: { input: byId("sfx-volume"), value: byId("sfx-volume-value") },
      },
    };
  }

  // ====================================================================== dock
  renderDock() {
    this.els.towerCards.innerHTML = TOWER_TYPES.map((type) => {
      const config = GAME_CONFIG.towers[type];
      return `
        <button class="tower-card" type="button" data-tower="${type}" aria-pressed="false"
          title="${config.name} — ${config.role.toLowerCase()} (${config.cost} coins) [${config.key}]">
          <span class="tower-card__key">${config.key}</span>
          <span class="tower-card__icon tower-card__icon--${type}" aria-hidden="true">
            <svg viewBox="0 0 48 48">${TOWER_ICONS[type]}</svg>
          </span>
          <span class="tower-card__body">
            <span class="tower-card__name">${config.shortName.toUpperCase()}</span>
            <span class="tower-card__cost">${COIN_ICON}<span data-cost>${config.cost}</span></span>
          </span>
          <span class="tower-card__meta" data-meta>${config.role}</span>
        </button>
      `;
    }).join("");

    this.els.generatorCards.innerHTML = GENERATOR_TYPES.map((type) => {
      const config = GAME_CONFIG.generators[type];
      return `
        <button class="tower-card tower-card--generator" type="button" data-generator="${type}" aria-pressed="false"
          title="${config.name} — passive economy (${config.cost} coins) [${config.key}]">
          <span class="tower-card__key">${config.key}</span>
          <span class="tower-card__icon tower-card__icon--${type}" aria-hidden="true">
            <svg viewBox="0 0 48 48">${GENERATOR_ICONS[type]}</svg>
          </span>
          <span class="tower-card__body">
            <span class="tower-card__name">${config.shortName.toUpperCase()}</span>
            <span class="tower-card__cost">${COIN_ICON}<span data-cost>${config.cost}</span></span>
          </span>
          <span class="tower-card__meta" data-meta>${config.role}</span>
        </button>
      `;
    }).join("");

    this.towerCards = [...this.els.towerCards.querySelectorAll("[data-tower]")];
    this.generatorCards = [...this.els.generatorCards.querySelectorAll("[data-generator]")];
  }

  // ==================================================================== events
  on(element, event, handler) {
    if (!element) return;
    element.addEventListener(event, handler);
  }

  bindEvents() {
    const game = this.game;

    this.on(byId("campaign-button"), "click", () => {
      game.audio.unlock();
      this.openScreen("campaign");
    });
    this.on(byId("quick-button"), "click", () => {
      game.audio.unlock();
      this.openScreen("difficulty");
    });
    this.on(byId("howto-button"), "click", () => this.openScreen("howto"));
    this.on(byId("howto-close"), "click", () => this.openScreen("menu"));
    this.on(byId("howto-back"), "click", () => this.openScreen("menu"));
    this.on(byId("menu-settings-button"), "click", () => this.openSettings("menu"));

    this.on(byId("campaign-close"), "click", () => this.openScreen("menu"));
    this.on(byId("campaign-back"), "click", () => this.openScreen("menu"));
    this.on(byId("difficulty-close"), "click", () => this.openScreen("menu"));
    this.on(byId("difficulty-back"), "click", () => this.openScreen("menu"));

    this.on(byId("pause-resume"), "click", () => game.resume());
    this.on(byId("pause-restart"), "click", () => game.restart());
    this.on(byId("pause-settings"), "click", () => this.openSettings("pause"));
    this.on(byId("pause-menu"), "click", () => game.toMenu());

    this.on(byId("settings-close"), "click", () => this.closeSettings());
    this.on(byId("end-restart"), "click", () => game.startNewGame());
    this.on(byId("end-next"), "click", () => game.startNextCampaignMission());
    this.on(byId("end-menu"), "click", () => game.toMenu());

    for (const [key, button] of Object.entries(this.els.toggles)) {
      this.on(button, "click", () => {
        game.audio.unlock();
        game.updateSetting(key, !game.settings[key]);
        this.applySettings();
      });
    }

    for (const [key, entry] of Object.entries(this.els.volumes)) {
      this.on(entry.input, "input", () => {
        game.audio.unlock();
        game.updateSetting(key, Number(entry.input.value) / 100);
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
    this.on(this.els.panelUpgrade, "click", () => game.upgradeSelected());
    this.on(this.els.panelSell, "click", () => game.sellSelected());

    for (const card of this.towerCards) {
      this.on(card, "click", () => game.selectTowerType(card.dataset.tower));
    }
    for (const card of this.generatorCards) {
      this.on(card, "click", () => game.selectGeneratorType(card.dataset.generator));
    }

    // Mission and difficulty cards are rendered dynamically, so delegate.
    this.on(this.els.campaignGrid, "click", (event) => {
      const card = event.target.closest("[data-mission]");
      if (!card || card.disabled) return;
      game.startCampaignMission(card.dataset.mission);
    });
    this.on(this.els.difficultyGrid, "click", (event) => {
      const card = event.target.closest("[data-difficulty]");
      if (!card || card.disabled) return;
      game.startQuickGame(card.dataset.difficulty);
    });
  }

  // ================================================================== settings
  applySettings() {
    for (const [key, button] of Object.entries(this.els.toggles)) {
      if (!button) continue;
      button.setAttribute("aria-checked", String(Boolean(this.game.settings[key])));
    }
    for (const [key, entry] of Object.entries(this.els.volumes)) {
      if (!entry.input) continue;
      const value = Math.round((this.game.settings[key] ?? 0) * 100);
      entry.input.value = String(value);
      entry.value.textContent = `${value}%`;
    }
  }

  showRecords(records) {
    this.els.menuHighScore.textContent = formatNumber(records.highScore || 0);
    this.els.menuHighWave.textContent = String(records.highWave || 0);
    const total = GAME_CONFIG.campaign.missions.length;
    const unlocked = this.game.progress?.unlocked ?? 1;
    const completed = Object.keys(this.game.progress?.completed ?? {}).length;
    this.els.menuCampaignProgress.textContent = `${completed} / ${total}`;
    this.els.menuCampaignProgress.title = `${unlocked} of ${total} missions available`;
    if (this.activeScreen === "difficulty") this.renderDifficulty();
  }

  // =================================================================== screens
  openScreen(name) {
    const layer = this.els.screenLayer;
    const target = this.els.screens[name];
    if (!target) return;

    if (name === "campaign") this.renderCampaign();
    if (name === "difficulty") this.renderDifficulty();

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
      const focusable = target.querySelector(
        "button:not(:disabled):not([hidden]), input:not([disabled]), [tabindex]:not([tabindex='-1'])"
      );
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
    const back = this.settingsReturn || "menu";
    if (back === "pause" && this.game.state !== "paused") {
      this.openScreen("menu");
      return;
    }
    this.openScreen(back);
  }

  // ================================================================== campaign
  renderCampaign() {
    const missions = this.game.getCampaignView();
    const total = missions.length;
    const unlocked = this.game.progress?.unlocked ?? 1;
    const completed = missions.filter((mission) => mission.completed).length;
    this.els.campaignProgress.textContent =
      `${unlocked} of ${total} missions available · ${completed} completed`;

    this.els.campaignGrid.innerHTML = missions.map((mission) => {
      const map = GAME_CONFIG.maps[mission.map];
      const difficulty = GAME_CONFIG.difficulties[mission.difficulty];
      const stateLabel = mission.completed
        ? `COMPLETED · BEST ${formatNumber(mission.bestScore)}`
        : mission.unlocked
          ? "AVAILABLE"
          : "LOCKED";
      const action = mission.completed
        ? "REPLAY"
        : mission.unlocked
          ? "DEPLOY"
          : "LOCKED";
      return `
        <button class="mission-card mission-card--${mission.status}" type="button"
          data-mission="${mission.id}" ${mission.unlocked ? "" : "disabled"}
          aria-label="Mission ${mission.index}: ${mission.name}${mission.unlocked ? "" : " (locked)"}">
          <span class="mission-card__top">
            <span class="mission-card__index">MISSION ${String(mission.index).padStart(2, "0")}</span>
            <span class="mission-card__badge mission-card__badge--${mission.difficulty}">${difficulty.name.toUpperCase()}</span>
          </span>
          <span class="mission-card__name">${mission.name.toUpperCase()}</span>
          <span class="mission-card__map">${map.subtitle.toUpperCase()}</span>
          <span class="mission-card__brief">${mission.briefing}</span>
          <span class="mission-card__foot">
            <span class="mission-card__status">${stateLabel}</span>
            <span class="mission-card__play">${action}${mission.unlocked ? " →" : ""}</span>
          </span>
        </button>
      `;
    }).join("");
  }

  // ================================================================ difficulty
  renderDifficulty() {
    const ids = Object.keys(GAME_CONFIG.difficulties);
    this.els.difficultyGrid.innerHTML = ids.map((id) => {
      const config = GAME_CONFIG.difficulties[id];
      const record = this.game.difficultyRecords?.[id] ?? { bestScore: 0, bestWave: 0, runs: 0 };
      const notes = config.notes
        .map((note) => `<span class="difficulty-card__note">${note}</span>`)
        .join("");
      return `
        <button class="difficulty-card difficulty-card--${id}" type="button" data-difficulty="${id}">
          <span class="difficulty-card__head">
            <span class="difficulty-card__name">${config.name.toUpperCase()}</span>
            <span class="difficulty-card__tag">${config.tagline.toUpperCase()}</span>
          </span>
          <span class="difficulty-card__desc">${config.description}</span>
          <span class="difficulty-card__notes">${notes}</span>
          <span class="difficulty-card__stats">
            <span><b>${config.startingCoins}</b> starting coins</span>
            <span><b>${config.enemyCountMultiplier}×</b> enemy count</span>
            <span><b>${config.rewardMultiplier}×</b> kill rewards</span>
            <span><b>${config.blockedSlots}</b> blocked pads</span>
          </span>
          <span class="difficulty-card__record">
            BEST SCORE ${formatNumber(record.bestScore)} · BEST WAVE ${record.bestWave || 0}
          </span>
          <span class="difficulty-card__play">START QUICK GAME →</span>
        </button>
      `;
    }).join("");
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
    const selectable =
      game.state === "playing" || game.state === "paused";
    const hasSelection =
      selectable &&
      (game.selectedTower ||
        game.selectedGenerator ||
        game.selectedSlotIndex !== null ||
        game.selectedResourceIndex !== null);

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
    const generator = game.selectedGenerator;
    const slotIndex = game.selectedSlotIndex;
    const resourceIndex = game.selectedResourceIndex;
    const coins = Math.floor(game.economy.coins);

    let signature;
    if (tower) signature = `tower|${tower.type}|${tower.level}|${coins}`;
    else if (generator) signature = `gen|${generator.type}|${generator.level}|${coins}|${Math.round(generator.progress * 100)}`;
    else if (resourceIndex !== null) signature = `gen-build|${resourceIndex}|${coins}`;
    else signature = `build|${slotIndex}|${coins}`;

    if (signature === this.panelSignature) return;
    this.panelSignature = signature;

    if (tower) this.renderTowerPanel(tower);
    else if (generator) this.renderGeneratorPanel(generator);
    else if (resourceIndex !== null) this.renderGeneratorBuildPanel(resourceIndex);
    else this.renderBuildPanel(slotIndex);
  }

  statCard(label, value, upgrade = "") {
    return `
      <div class="pstat">
        <span class="pstat__label">${label}</span>
        <span class="pstat__value">${value}${upgrade ? `<span class="up">${upgrade}</span>` : ""}</span>
      </div>
    `;
  }

  renderBuildPanel(slotIndex) {
    const game = this.game;
    const slotNumber = String(slotIndex + 1).padStart(2, "0");
    const blocked = game.isSlotBlocked(slotIndex);

    this.els.panelEyebrow.textContent = `BUILD PAD ${slotNumber}`;
    this.els.panelTitle.textContent = blocked ? "PAD OFFLINE" : "BUILD TOWER";
    this.els.panelDesc.textContent = blocked
      ? "This build pad is blocked on the current difficulty. Choose another position."
      : "Choose a defensive tower. All towers target the first enemy on the path.";
    this.els.panelStats.innerHTML = "";
    this.els.panelBuild.innerHTML = "";
    this.els.panelActions.hidden = true;

    if (blocked) return;

    this.els.panelBuild.innerHTML = TOWER_TYPES.map((type) => {
      const config = GAME_CONFIG.towers[type];
      const stats = config.levels[0];
      const cost = game.getTowerCost(type);
      const affordable = game.economy.canAfford(cost);
      return `
        <button class="build-option ${affordable ? "" : "is-unaffordable"}" type="button" data-build="${type}">
          <span class="build-option__dot" style="--opt-color: ${config.color}"></span>
          <span class="build-option__body">
            <span class="build-option__name">${config.name.toUpperCase()}</span>
            <span class="build-option__meta">DMG ${stats.damage} · RNG ${stats.range} · ${stats.attackSpeed}/s</span>
          </span>
          <span class="build-option__cost">${COIN_ICON}${cost}</span>
        </button>
      `;
    }).join("");

    this.els.panelBuild.querySelectorAll("[data-build]").forEach((button) => {
      button.addEventListener("click", () => {
        this.game.buildTower(button.dataset.build, slotIndex);
      });
    });
  }

  renderGeneratorBuildPanel(resourceIndex) {
    const game = this.game;
    const slotNumber = String(resourceIndex + 1).padStart(2, "0");
    this.els.panelEyebrow.textContent = `RESOURCE PAD ${slotNumber}`;
    this.els.panelTitle.textContent = "BUILD GENERATOR";
    this.els.panelDesc.textContent =
      "Generators pay passive coins at a fixed interval while a wave is active.";
    this.els.panelStats.innerHTML = "";
    this.els.panelActions.hidden = true;

    this.els.panelBuild.innerHTML = GENERATOR_TYPES.map((type) => {
      const config = GAME_CONFIG.generators[type];
      const stats = config.levels[0];
      const cost = game.getGeneratorCost(type);
      const affordable = game.economy.canAfford(cost);
      const available = game.isGeneratorAvailable(type);
      const classes = ["build-option"];
      if (!affordable) classes.push("is-unaffordable");
      if (!available) classes.push("is-locked");
      return `
        <button class="${classes.join(" ")}" type="button" data-generator-build="${type}" ${available ? "" : "disabled"}>
          <span class="build-option__dot" style="--opt-color: ${config.color}"></span>
          <span class="build-option__body">
            <span class="build-option__name">${config.name.toUpperCase()}</span>
            <span class="build-option__meta">+${stats.income} coins / ${config.interval}s${
              available ? "" : " · LOCKED (MISSION 3)"
            }</span>
          </span>
          <span class="build-option__cost">${COIN_ICON}${cost}</span>
        </button>
      `;
    }).join("");

    this.els.panelBuild.querySelectorAll("[data-generator-build]").forEach((button) => {
      button.addEventListener("click", () => {
        this.game.buildGenerator(button.dataset.generatorBuild, resourceIndex);
      });
    });
  }

  renderTowerPanel(tower) {
    const config = tower.config;
    const stats = tower.stats;
    const next = tower.nextStats;

    this.els.panelEyebrow.textContent = `${config.role} · LEVEL ${tower.level} / ${tower.maxLevel}`;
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

    let statsHtml = "";
    statsHtml += this.statCard("DAMAGE", stats.damage, delta(stats.damage, next?.damage ?? stats.damage));
    statsHtml += this.statCard("RANGE", stats.range, delta(stats.range, next?.range ?? stats.range));
    statsHtml += this.statCard(
      "FIRE RATE",
      `${stats.attackSpeed.toFixed(2)}/s`,
      delta(stats.attackSpeed, next?.attackSpeed ?? stats.attackSpeed, 2)
    );
    statsHtml += this.statCard("DPS", (stats.damage * stats.attackSpeed).toFixed(1));

    if (tower.splashRadius > 0) {
      statsHtml += this.statCard(
        "SPLASH RADIUS",
        tower.splashRadius,
        next?.splashRadius ? `+${next.splashRadius - tower.splashRadius}` : ""
      );
    }
    if (tower.slowFactor > 0) {
      statsHtml += this.statCard(
        "SLOW",
        `${Math.round((1 - tower.slowFactor) * 100)}%`,
        next?.slowFactor ? `+${Math.round((tower.slowFactor - next.slowFactor) * 100)}%` : ""
      );
      statsHtml += this.statCard("SLOW TIME", `${tower.slowDuration.toFixed(1)}s`);
    }

    if (this.countStatCards(statsHtml) % 2 === 1) {
      statsHtml += this.statCard("TARGETING", "FIRST IN PATH");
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

  renderGeneratorPanel(generator) {
    const config = generator.config;
    const stats = generator.stats;
    const next = generator.nextStats;

    this.els.panelEyebrow.textContent = `${config.role} · LEVEL ${generator.level} / ${generator.maxLevel}`;
    this.els.panelTitle.textContent = config.name.toUpperCase();
    this.els.panelDesc.textContent = config.description;
    this.els.panelBuild.innerHTML = "";
    this.els.panelActions.hidden = false;

    let statsHtml = "";
    statsHtml += this.statCard("INCOME", `+${stats.income}`);
    statsHtml += this.statCard("CYCLE", `${config.interval}s`);
    statsHtml += this.statCard("PER MINUTE", `+${Math.round((stats.income / config.interval) * 60)}`);
    statsHtml += this.statCard(
      "NEXT",
      next ? `+${next.income}` : "MAX",
      next ? `+${next.income - stats.income}` : ""
    );
    statsHtml += `
      <div class="pstat pstat--wide">
        <span class="pstat__label">NEXT PAYOUT</span>
        <span class="pstat__value">${generator.timer.toFixed(1)}s
          <span class="up">${this.game.waveActive ? "PAYING" : "PAUSED BETWEEN WAVES"}</span>
        </span>
        <span class="pstat__meter"><span style="width: ${(generator.progress * 100).toFixed(1)}%"></span></span>
      </div>
    `;

    this.els.panelStats.innerHTML = statsHtml;

    if (generator.isMaxLevel) {
      this.els.panelUpgrade.textContent = "MAX LEVEL";
      this.els.panelUpgrade.disabled = true;
    } else {
      const cost = generator.upgradeCost;
      this.els.panelUpgrade.textContent = `UPGRADE · ${cost}`;
      this.els.panelUpgrade.disabled = !this.game.economy.canAfford(cost);
    }

    this.els.panelSell.textContent = `SELL · +${generator.sellValue}`;
  }

  countStatCards(html) {
    return (html.match(/class="pstat"/g) ?? []).length;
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
      els.wave.textContent = String(Math.min(game.wave, GAME_CONFIG.totalWaves));
      this.lastHud.wave = game.wave;
    }

    const score = Math.round(game.economy.score);
    if (this.lastHud.score !== score) {
      els.score.textContent = formatNumber(score);
      this.lastHud.score = score;
    }

    const context = `${game.map.id}|${game.difficulty.id}`;
    if (this.lastHud.context !== context) {
      els.hudMap.textContent = game.map.name.toUpperCase();
      els.hudDifficulty.textContent = game.difficulty.name.toUpperCase();
      els.hudDifficulty.classList.toggle("hud__badge--hard", game.session.difficulty === "hard");
      this.lastHud.context = context;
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

    // Cursor feedback over build and resource pads.
    const canvas = game.renderer.canvas;
    const overTowerPad =
      game.hoverSlotIndex >= 0 && !game.getTowerAt(game.hoverSlotIndex);
    const overResourcePad =
      game.hoverResourceIndex >= 0 && !game.getGeneratorAt(game.hoverResourceIndex);
    canvas.classList.toggle("is-over-pad", (overTowerPad || overResourcePad) && !game.placementType);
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
        status = `Next: ${WaveSystem.describeWave(game.wave, game.difficulty.enemyCountMultiplier)}`;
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

    for (const card of this.towerCards) {
      const type = card.dataset.tower;
      const config = GAME_CONFIG.towers[type];
      const cost = game.getTowerCost(type);
      const affordable = game.economy.canAfford(cost);
      const selected = game.placementKind === "tower" && game.placementType === type;
      const costEl = card.querySelector("[data-cost]");
      if (costEl && costEl.textContent !== String(cost)) costEl.textContent = String(cost);
      card.classList.toggle("is-unaffordable", !affordable);
      card.classList.toggle("is-selected", selected);
      card.setAttribute("aria-pressed", String(selected));
      card.disabled = game.state !== "playing";
      card.title = `${config.name} — ${config.role.toLowerCase()} (${cost} coins) [${config.key}]`;
    }

    for (const card of this.generatorCards) {
      const type = card.dataset.generator;
      const config = GAME_CONFIG.generators[type];
      const cost = game.getGeneratorCost(type);
      const affordable = game.economy.canAfford(cost);
      const available = game.isGeneratorAvailable(type);
      const selected = game.placementKind === "generator" && game.placementType === type;
      const costEl = card.querySelector("[data-cost]");
      const metaEl = card.querySelector("[data-meta]");
      if (costEl && costEl.textContent !== String(cost)) costEl.textContent = String(cost);
      if (metaEl) {
        const meta = available ? config.role : "LOCKED";
        if (metaEl.textContent !== meta) metaEl.textContent = meta;
      }
      card.classList.toggle("is-unaffordable", !affordable);
      card.classList.toggle("is-selected", selected);
      card.classList.toggle("is-locked", !available);
      card.setAttribute("aria-pressed", String(selected));
      card.disabled = game.state !== "playing" || !available;
      card.title = available
        ? `${config.name} — passive economy (${cost} coins) [${config.key}]`
        : `${config.name} — unlock by completing mission 3`;
    }
  }

  // ====================================================================== end
  showEndScreen({
    victory,
    score,
    wave,
    baseHealth,
    coins,
    newRecord,
    mission = null,
    unlockedMission = null,
    nextMissionName = null,
  }) {
    const els = this.els;
    els.endModal.classList.toggle("is-victory", victory);
    els.endModal.classList.toggle("is-defeat", !victory);

    const inCampaign = Boolean(mission);
    els.endKicker.textContent = inCampaign
      ? `MISSION ${String(mission.index).padStart(2, "0")} ${victory ? "COMPLETE" : "FAILED"}`
      : victory
        ? "SIMULATION COMPLETE"
        : "SIMULATION FAILED";
    els.endTitle.textContent = victory ? "VICTORY" : "GAME OVER";

    let subtitle;
    if (victory) {
      subtitle = inCampaign
        ? `${mission.name} secured. ${
            unlockedMission ? `${unlockedMission.name} is now unlocked.` : "All missions complete."
          }`
        : `All waves defeated. The core survived.`;
    } else {
      subtitle = inCampaign
        ? `${mission.name} lost. Rebuild and try again.`
        : `The core has been destroyed.`;
    }
    if (newRecord) subtitle += " New record!";
    els.endSubtitle.textContent = subtitle;

    const stats = [
      { label: "SCORE", value: formatNumber(score), highlight: true },
      {
        label: victory ? "WAVES CLEARED" : "WAVE REACHED",
        value: victory
          ? `${GAME_CONFIG.totalWaves} / ${GAME_CONFIG.totalWaves}`
          : `${wave} / ${GAME_CONFIG.totalWaves}`,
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

    const bonusParts = [];
    if (unlockedMission) bonusParts.push(`NEW MISSION UNLOCKED · ${unlockedMission.name.toUpperCase()}`);
    if (victory && nextMissionName) bonusParts.push(`NEXT: ${nextMissionName.toUpperCase()}`);
    els.endBonus.hidden = bonusParts.length === 0;
    els.endBonus.textContent = bonusParts.join("  ·  ");

    const canContinue = victory && inCampaign && Boolean(nextMissionName);
    els.endNext.hidden = !canContinue;
    els.endNext.textContent = nextMissionName
      ? `NEXT MISSION · ${nextMissionName.toUpperCase()}`
      : "NEXT MISSION";
    els.endRestart.textContent = inCampaign ? "REPLAY MISSION" : "PLAY AGAIN";

    this.openScreen("end");
  }
}
