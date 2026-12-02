// Central configuration. All balance values live here.
export const GAME_CONFIG = {
  version: "1.0.0",

  world: { width: 1280, height: 720 },

  startingCoins: 100,
  baseHealth: 100,
  totalWaves: 10,
  sellRefundRatio: 0.7,
  waveCooldown: 0,

  // Bonus coins granted when a wave is fully cleared.
  waveClearBonus: (wave) => 20 + wave * 8,

  colors: {
    bg: "#050a12",
    path: "#0e1b2c",
    pathEdge: "#1d3a58",
    cyan: "#43d9ff",
    cyanSoft: "#9be8ff",
    violet: "#a06bff",
    orange: "#ffb347",
    red: "#ff5573",
    green: "#57f0a5",
    yellow: "#ffd166",
    text: "#e8f4ff",
  },

  base: {
    x: 560,
    y: 560,
    radius: 44,
    shieldRadius: 62,
  },

  // Fixed serpentine route: spawn (left) -> top lane -> middle hook -> right lane -> core.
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

  // Build pads are hand-placed close to the path so every range value is meaningful.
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

  towers: {
    basic: {
      name: "Basic Tower",
      shortName: "Basic",
      key: "1",
      cost: 50,
      color: "#43d9ff",
      accent: "#c8f6ff",
      projectileSpeed: 640,
      description: "Reliable all-rounder. Balanced damage, range and fire rate.",
      levels: [
        { damage: 10, range: 135, attackSpeed: 1.0, upgradeCost: 60 },
        { damage: 16, range: 150, attackSpeed: 1.15, upgradeCost: 110 },
        { damage: 25, range: 165, attackSpeed: 1.3, upgradeCost: null },
      ],
    },
    rapid: {
      name: "Rapid Tower",
      shortName: "Rapid",
      key: "2",
      cost: 75,
      color: "#ffb347",
      accent: "#ffe0a8",
      projectileSpeed: 820,
      description: "Twin-barrel shredder. Low damage per shot, relentless fire rate.",
      levels: [
        { damage: 4, range: 120, attackSpeed: 3.2, upgradeCost: 90 },
        { damage: 6, range: 132, attackSpeed: 3.8, upgradeCost: 150 },
        { damage: 10, range: 144, attackSpeed: 4.4, upgradeCost: null },
      ],
    },
    heavy: {
      name: "Heavy Tower",
      shortName: "Heavy",
      key: "3",
      cost: 120,
      color: "#a06bff",
      accent: "#e3d1ff",
      projectileSpeed: 460,
      splashRadius: 54,
      description: "Siege cannon. Slow, long range, massive splash damage.",
      levels: [
        { damage: 34, range: 175, attackSpeed: 0.55, upgradeCost: 130 },
        { damage: 52, range: 190, attackSpeed: 0.62, upgradeCost: 210 },
        { damage: 80, range: 205, attackSpeed: 0.7, upgradeCost: null },
      ],
    },
  },

  enemies: {
    basic: {
      name: "Crawler",
      hp: 34,
      speed: 70,
      reward: 10,
      damage: 8,
      radius: 15,
      score: 10,
      color: "#ff5d5d",
      glow: "#ff8a8a",
    },
    fast: {
      name: "Drone",
      hp: 22,
      speed: 128,
      reward: 15,
      damage: 6,
      radius: 12,
      score: 15,
      color: "#ff2d78",
      glow: "#ff9dc2",
    },
    heavy: {
      name: "Brute",
      hp: 130,
      speed: 48,
      reward: 30,
      damage: 20,
      radius: 21,
      score: 30,
      color: "#ff8a3d",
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

  // Enemy HP multiplier applied per wave: 1.0, 1.08, ...
  hpScaleForWave: (wave) => 1 + (wave - 1) * 0.08,

  storageKeys: {
    highScore: "neonDefenseHighScore",
    highWave: "neonDefenseHighWave",
    settings: "neonDefenseSettings",
  },

  defaultSettings: {
    sound: true,
    music: false,
    effects: true,
  },

  ambient: {
    moteCount: 26,
  },
};

export const TOWER_TYPES = Object.keys(GAME_CONFIG.towers);
export const ENEMY_TYPES = Object.keys(GAME_CONFIG.enemies);
