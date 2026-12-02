// Central configuration. All balance values, maps and campaign data live here.

export const GAME_CONFIG = {
  version: "2.0.0",

  world: { width: 1280, height: 720 },

  baseHealth: 100,
  totalWaves: 10,
  sellRefundRatio: 0.7,
  waveCooldown: 0,

  // Bonus coins granted when a wave is fully cleared (before difficulty scaling).
  waveClearBonus: (wave) => 20 + wave * 8,

  // Restrained tactical sci-fi palette. Bright colours are reserved for
  // selection, energy, alerts and enemies.
  colors: {
    bg: "#070b10",
    bgDeep: "#04070a",
    path: "#1a232e",
    pathEdge: "#394857",
    steel: "#8b9aa8",
    steelDark: "#3b4652",
    cyan: "#4fc3e0",
    cyanSoft: "#a7e3f2",
    green: "#5fd39a",
    greenSoft: "#9ff0c8",
    orange: "#e5a04a",
    red: "#e2576a",
    redBright: "#ff6b7f",
    yellow: "#e8c56a",
    text: "#dfe8ef",
  },

  // ---------------------------------------------------------------- towers
  // Level 1 -> 2 -> 3 damage stays inside the requested 100/135/175 range.
  towers: {
    assault: {
      name: "Assault Turret",
      shortName: "Assault",
      key: "1",
      cost: 50,
      color: "#4fc3e0",
      accent: "#b9efff",
      projectileSpeed: 660,
      description: "Reliable all-rounder. Balanced damage, range and fire rate.",
      role: "BALANCED",
      levels: [
        { damage: 10, range: 135, attackSpeed: 1.05, upgradeCost: 60 },
        { damage: 14, range: 150, attackSpeed: 1.15, upgradeCost: 110 },
        { damage: 17, range: 165, attackSpeed: 1.25, upgradeCost: null },
      ],
    },
    rapid: {
      name: "Rapid Turret",
      shortName: "Rapid",
      key: "2",
      cost: 75,
      color: "#5fd39a",
      accent: "#b8f5d6",
      projectileSpeed: 880,
      description: "Twin-barrel shredder. Low damage per shot, relentless fire rate.",
      role: "ANTI-SWARM",
      levels: [
        { damage: 4, range: 120, attackSpeed: 3.4, upgradeCost: 90 },
        { damage: 5.5, range: 132, attackSpeed: 3.9, upgradeCost: 150 },
        { damage: 7, range: 145, attackSpeed: 4.4, upgradeCost: null },
      ],
    },
    heavy: {
      name: "Heavy Cannon",
      shortName: "Heavy",
      key: "3",
      cost: 120,
      color: "#e0a33e",
      accent: "#ffe0a3",
      projectileSpeed: 500,
      splashRadius: 50,
      description: "Siege cannon. Slow, long range, heavy impact damage.",
      role: "ANTI-ARMOR",
      levels: [
        { damage: 32, range: 175, attackSpeed: 0.55, splashRadius: 50, upgradeCost: 140 },
        { damage: 44, range: 190, attackSpeed: 0.6, splashRadius: 54, upgradeCost: 220 },
        { damage: 56, range: 205, attackSpeed: 0.66, splashRadius: 58, upgradeCost: null },
      ],
    },
    slow: {
      name: "Slow Emitter",
      shortName: "Slow",
      key: "4",
      cost: 85,
      color: "#7fb8e8",
      accent: "#d8ecff",
      projectileSpeed: 540,
      splashRadius: 40,
      slowFactor: 0.65,
      slowDuration: 1.8,
      description: "Cryo emitter. Low damage, but chills groups of enemies.",
      role: "CONTROL",
      levels: [
        { damage: 4, range: 130, attackSpeed: 1.1, splashRadius: 40, slowFactor: 0.65, slowDuration: 1.8, upgradeCost: 100 },
        { damage: 5.5, range: 142, attackSpeed: 1.2, splashRadius: 46, slowFactor: 0.58, slowDuration: 2.1, upgradeCost: 160 },
        { damage: 7, range: 155, attackSpeed: 1.3, splashRadius: 52, slowFactor: 0.5, slowDuration: 2.4, upgradeCost: null },
      ],
    },
    splash: {
      name: "Splash Mortar",
      shortName: "Splash",
      key: "5",
      cost: 105,
      color: "#e2894a",
      accent: "#ffd0a3",
      projectileSpeed: 430,
      splashRadius: 64,
      description: "Area mortar. Medium damage, slow shells, wide explosions.",
      role: "AREA",
      levels: [
        { damage: 18, range: 145, attackSpeed: 0.8, splashRadius: 64, upgradeCost: 120 },
        { damage: 25, range: 158, attackSpeed: 0.85, splashRadius: 72, upgradeCost: 190 },
        { damage: 32, range: 172, attackSpeed: 0.9, splashRadius: 80, upgradeCost: null },
      ],
    },
  },

  // ------------------------------------------------------------ generators
  generators: {
    extractor: {
      name: "Resource Extractor",
      shortName: "Extractor",
      key: "6",
      cost: 100,
      color: "#5fd39a",
      accent: "#b8f5d6",
      interval: 10,
      description: "Steady passive income. Pays while a wave is active.",
      role: "ECONOMY",
      levels: [
        { income: 10, upgradeCost: 90 },
        { income: 15, upgradeCost: 140 },
        { income: 21, upgradeCost: null },
      ],
    },
    reactor: {
      name: "Advanced Reactor",
      shortName: "Reactor",
      key: "7",
      cost: 200,
      color: "#4fc3e0",
      accent: "#b9efff",
      interval: 10,
      unlockMission: 3,
      description: "High-yield reactor. Bigger investment, stronger income.",
      role: "ECONOMY+",
      levels: [
        { income: 25, upgradeCost: 160 },
        { income: 35, upgradeCost: 240 },
        { income: 48, upgradeCost: null },
      ],
    },
  },

  // --------------------------------------------------------- difficulties
  difficulties: {
    normal: {
      id: "normal",
      name: "Normal",
      tagline: "Recommended",
      description: "Standard resources, standard enemies, every build pad open.",
      startingCoins: 100,
      enemyHealthMultiplier: 1,
      enemySpeedMultiplier: 1,
      enemyDamageMultiplier: 1,
      enemyCountMultiplier: 1,
      enemyIntervalMultiplier: 1,
      rewardMultiplier: 1,
      waveClearMultiplier: 1,
      generatorIncomeMultiplier: 1,
      costMultiplier: 1,
      blockedSlots: 0,
      scoreMultiplier: 1,
      notes: ["Standard resources", "Normal enemy count", "All positions open"],
    },
    hard: {
      id: "hard",
      name: "Hard",
      tagline: "Tactical challenge",
      description: "More and tougher enemies, thinner economy and blocked pads.",
      startingCoins: 70,
      enemyHealthMultiplier: 1.24,
      enemySpeedMultiplier: 1.07,
      enemyDamageMultiplier: 1.15,
      enemyCountMultiplier: 1.3,
      enemyIntervalMultiplier: 0.9,
      rewardMultiplier: 0.85,
      waveClearMultiplier: 0.85,
      generatorIncomeMultiplier: 0.8,
      costMultiplier: 1.1,
      blockedSlots: 3,
      scoreMultiplier: 1.6,
      notes: ["More enemies", "Less resources", "Blocked positions", "Tougher enemies"],
    },
  },

  // ---------------------------------------------------------------- maps
  // All geometry is data-driven so new maps can be added without touching
  // the renderer or the game loop.
  maps: {
    outpost: {
      id: "outpost",
      name: "Outpost",
      subtitle: "Installation exterior",
      description: "A clean approach lane. Good for learning tower placement.",
      path: [
        { x: -60, y: 620 },
        { x: 200, y: 620 },
        { x: 200, y: 130 },
        { x: 470, y: 130 },
        { x: 470, y: 440 },
        { x: 760, y: 440 },
        { x: 760, y: 130 },
        { x: 1080, y: 130 },
        { x: 1080, y: 560 },
        { x: 560, y: 560 },
      ],
      base: { x: 560, y: 560, radius: 44, shieldRadius: 62 },
      buildSlots: [
        { x: 274, y: 500 },
        { x: 274, y: 300 },
        { x: 132, y: 400 },
        { x: 335, y: 202 },
        { x: 398, y: 330 },
        { x: 542, y: 250 },
        { x: 542, y: 360 },
        { x: 692, y: 300 },
        { x: 828, y: 202 },
        { x: 828, y: 320 },
        { x: 1152, y: 340 },
        { x: 800, y: 638 },
        { x: 960, y: 638 },
        { x: 640, y: 470 },
      ],
      resourceSlots: [
        { x: 360, y: 660 },
        { x: 930, y: 610 },
      ],
      blockedSlots: [3, 8, 13],
    },
    industrial: {
      id: "industrial",
      name: "Industrial Zone",
      subtitle: "Reclaimed factory",
      description: "Tight switchbacks and long lanes. Control the corners.",
      path: [
        { x: -60, y: 120 },
        { x: 180, y: 120 },
        { x: 180, y: 300 },
        { x: 380, y: 300 },
        { x: 380, y: 120 },
        { x: 620, y: 120 },
        { x: 620, y: 420 },
        { x: 880, y: 420 },
        { x: 880, y: 200 },
        { x: 1080, y: 200 },
        { x: 1080, y: 560 },
        { x: 700, y: 560 },
      ],
      base: { x: 700, y: 560, radius: 44, shieldRadius: 62 },
      buildSlots: [
        { x: 90, y: 220 },
        { x: 260, y: 200 },
        { x: 300, y: 380 },
        { x: 460, y: 210 },
        { x: 520, y: 320 },
        { x: 700, y: 210 },
        { x: 740, y: 340 },
        { x: 800, y: 500 },
        { x: 960, y: 300 },
        { x: 960, y: 460 },
        { x: 820, y: 650 },
        { x: 600, y: 650 },
        { x: 450, y: 500 },
        { x: 210, y: 430 },
      ],
      resourceSlots: [
        { x: 90, y: 420 },
        { x: 500, y: 620 },
        { x: 1180, y: 400 },
      ],
      blockedSlots: [2, 7, 11],
    },
    laboratory: {
      id: "laboratory",
      name: "Laboratory",
      subtitle: "Research complex",
      description: "Two build zones split by the central containment lane.",
      path: [
        { x: -60, y: 640 },
        { x: 160, y: 640 },
        { x: 160, y: 160 },
        { x: 420, y: 160 },
        { x: 420, y: 520 },
        { x: 680, y: 520 },
        { x: 680, y: 160 },
        { x: 940, y: 160 },
        { x: 940, y: 520 },
        { x: 1120, y: 520 },
        { x: 1120, y: 360 },
        { x: 760, y: 360 },
      ],
      base: { x: 760, y: 360, radius: 42, shieldRadius: 60 },
      buildSlots: [
        { x: 90, y: 300 },
        { x: 260, y: 300 },
        { x: 300, y: 450 },
        { x: 300, y: 250 },
        { x: 560, y: 320 },
        { x: 560, y: 450 },
        { x: 540, y: 600 },
        { x: 90, y: 500 },
        { x: 800, y: 250 },
        { x: 1020, y: 250 },
        { x: 1040, y: 620 },
        { x: 820, y: 620 },
        { x: 1060, y: 440 },
        { x: 600, y: 180 },
      ],
      resourceSlots: [
        { x: 200, y: 690 },
        { x: 1180, y: 680 },
        { x: 360, y: 60 },
        { x: 1000, y: 60 },
      ],
      blockedSlots: [1, 6, 10],
    },
    energy: {
      id: "energy",
      name: "Energy Core",
      subtitle: "Power distribution hub",
      description: "A crossing route with several overlapping fields of fire.",
      path: [
        { x: -60, y: 360 },
        { x: 180, y: 360 },
        { x: 180, y: 600 },
        { x: 520, y: 600 },
        { x: 520, y: 240 },
        { x: 260, y: 240 },
        { x: 260, y: 80 },
        { x: 1020, y: 80 },
        { x: 1020, y: 360 },
        { x: 700, y: 360 },
        { x: 700, y: 640 },
        { x: 1120, y: 640 },
        { x: 900, y: 640 },
      ],
      base: { x: 900, y: 640, radius: 44, shieldRadius: 62 },
      buildSlots: [
        { x: 80, y: 480 },
        { x: 300, y: 480 },
        { x: 320, y: 340 },
        { x: 400, y: 160 },
        { x: 640, y: 160 },
        { x: 860, y: 180 },
        { x: 1140, y: 240 },
        { x: 900, y: 280 },
        { x: 600, y: 300 },
        { x: 600, y: 500 },
        { x: 820, y: 480 },
        { x: 1180, y: 480 },
        { x: 780, y: 700 },
        { x: 480, y: 700 },
      ],
      resourceSlots: [
        { x: 100, y: 700 },
        { x: 420, y: 60 },
        { x: 1160, y: 700 },
      ],
      blockedSlots: [2, 6, 9],
    },
    mainbase: {
      id: "mainbase",
      name: "Main Base",
      subtitle: "Core command",
      description: "The final stronghold. Many pads, no room for waste.",
      path: [
        { x: -60, y: 600 },
        { x: 240, y: 600 },
        { x: 240, y: 180 },
        { x: 500, y: 180 },
        { x: 500, y: 420 },
        { x: 760, y: 420 },
        { x: 760, y: 180 },
        { x: 1040, y: 180 },
        { x: 1040, y: 600 },
        { x: 520, y: 600 },
      ],
      base: { x: 520, y: 600, radius: 46, shieldRadius: 64 },
      buildSlots: [
        { x: 120, y: 480 },
        { x: 340, y: 480 },
        { x: 340, y: 300 },
        { x: 120, y: 300 },
        { x: 430, y: 80 },
        { x: 620, y: 280 },
        { x: 620, y: 520 },
        { x: 700, y: 520 },
        { x: 880, y: 300 },
        { x: 880, y: 80 },
        { x: 1140, y: 300 },
        { x: 1140, y: 480 },
        { x: 900, y: 680 },
        { x: 620, y: 680 },
        { x: 440, y: 520 },
        { x: 960, y: 420 },
      ],
      resourceSlots: [
        { x: 60, y: 700 },
        { x: 400, y: 60 },
        { x: 1180, y: 700 },
        { x: 700, y: 60 },
      ],
      blockedSlots: [2, 7, 12, 14],
    },
  },

  // ------------------------------------------------------------- campaign
  campaign: {
    missions: [
      {
        id: "m1",
        index: 1,
        name: "Outpost",
        map: "outpost",
        difficulty: "normal",
        briefing: "Establish the first defensive line outside the installation.",
      },
      {
        id: "m2",
        index: 2,
        name: "Industrial Zone",
        map: "industrial",
        difficulty: "normal",
        briefing: "Reclaim the factory lanes and keep the supply route open.",
      },
      {
        id: "m3",
        index: 3,
        name: "Laboratory",
        map: "laboratory",
        difficulty: "normal",
        briefing: "Protect the research complex. Advanced reactors come online.",
      },
      {
        id: "m4",
        index: 4,
        name: "Energy Core",
        map: "energy",
        difficulty: "hard",
        briefing: "Hold the power hub against a hardened assault. Pads are blocked.",
      },
      {
        id: "m5",
        index: 5,
        name: "Main Base",
        map: "mainbase",
        difficulty: "hard",
        briefing: "Final stand at core command. Everything is on the line.",
      },
    ],
  },

  // --------------------------------------------------------------- enemies
  enemies: {
    basic: {
      name: "Crawler",
      hp: 34,
      speed: 70,
      reward: 10,
      damage: 8,
      radius: 15,
      score: 10,
      color: "#e2576a",
      glow: "#ff8a9a",
    },
    fast: {
      name: "Drone",
      hp: 22,
      speed: 128,
      reward: 15,
      damage: 6,
      radius: 12,
      score: 15,
      color: "#ff4d6a",
      glow: "#ffb0bf",
    },
    heavy: {
      name: "Brute",
      hp: 130,
      speed: 48,
      reward: 30,
      damage: 20,
      radius: 21,
      score: 30,
      color: "#e58b4a",
      glow: "#ffd2a8",
    },
  },

  // Each wave is a list of spawn groups. `delay` is relative to wave start.
  waves: [
    { groups: [{ type: "basic", count: 5, interval: 0.9, delay: 0 }] },
    { groups: [{ type: "basic", count: 7, interval: 0.8, delay: 0 }] },
    {
      groups: [
        { type: "basic", count: 7, interval: 0.8, delay: 0 },
        { type: "fast", count: 2, interval: 1.2, delay: 3.5 },
      ],
    },
    {
      groups: [
        { type: "basic", count: 9, interval: 0.75, delay: 0 },
        { type: "fast", count: 4, interval: 0.9, delay: 2.5 },
      ],
    },
    {
      groups: [
        { type: "basic", count: 9, interval: 0.7, delay: 0 },
        { type: "fast", count: 4, interval: 0.9, delay: 2 },
        { type: "heavy", count: 1, interval: 2, delay: 6 },
      ],
    },
    {
      groups: [
        { type: "basic", count: 10, interval: 0.65, delay: 0 },
        { type: "fast", count: 6, interval: 0.8, delay: 2 },
        { type: "heavy", count: 2, interval: 2.4, delay: 5 },
      ],
    },
    {
      groups: [
        { type: "basic", count: 12, interval: 0.6, delay: 0 },
        { type: "fast", count: 6, interval: 0.75, delay: 3 },
        { type: "heavy", count: 3, interval: 2.2, delay: 5 },
      ],
    },
    {
      groups: [
        { type: "basic", count: 12, interval: 0.55, delay: 0 },
        { type: "fast", count: 9, interval: 0.65, delay: 2 },
        { type: "heavy", count: 3, interval: 2.0, delay: 4 },
      ],
    },
    {
      groups: [
        { type: "basic", count: 14, interval: 0.5, delay: 0 },
        { type: "fast", count: 10, interval: 0.6, delay: 2 },
        { type: "heavy", count: 4, interval: 1.8, delay: 4 },
      ],
    },
    {
      groups: [
        { type: "basic", count: 16, interval: 0.45, delay: 0 },
        { type: "fast", count: 12, interval: 0.55, delay: 2 },
        { type: "heavy", count: 6, interval: 1.6, delay: 4 },
      ],
    },
  ],

  // Enemy HP multiplier applied per wave: 1.0, 1.085, ...
  hpScaleForWave: (wave) => 1 + (wave - 1) * 0.085,

  storageKeys: {
    highScore: "neonDefenseHighScore",
    highWave: "neonDefenseHighWave",
    settings: "neonDefenseSettings",
    campaign: "neonDefenseCampaign",
    difficultyRecords: "neonDefenseDifficultyRecords",
  },

  defaultSettings: {
    sound: true,
    music: true,
    effects: true,
    musicVolume: 0.6,
    sfxVolume: 0.8,
  },

  ambient: {
    moteCount: 20,
  },
};

// Convenience aliases kept for any external scripts / older modules.
GAME_CONFIG.path = GAME_CONFIG.maps.outpost.path;
GAME_CONFIG.buildSlots = GAME_CONFIG.maps.outpost.buildSlots;
GAME_CONFIG.base = GAME_CONFIG.maps.outpost.base;

export const TOWER_TYPES = Object.keys(GAME_CONFIG.towers);
export const GENERATOR_TYPES = Object.keys(GAME_CONFIG.generators);
export const ENEMY_TYPES = Object.keys(GAME_CONFIG.enemies);

/** Barrel length used for muzzle offsets, shared by the game and renderer. */
export function towerBarrelLength(type, level = 1) {
  switch (type) {
    case "heavy":
      return 30 + level * 3;
    case "rapid":
      return 24;
    case "slow":
      return 20;
    case "splash":
      return 22 + level;
    case "assault":
    default:
      return 28 + level * 2;
  }
}
