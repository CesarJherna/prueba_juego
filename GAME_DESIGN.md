# Neon Defense — Game Design

## Theme

A tactical sci-fi defense simulation. The player protects a core from robotic
hostiles that march along fixed routes. The visual language is restrained:
dark metallic greys, blue-black surfaces, steel structures, modest cyan and
green technology accents, orange alerts and red enemies. Bright colour is
reserved for selection, energy, shots, alerts and hostiles.

## Core loop

```text
Menu → Campaign / Quick Game → choose difficulty/mission → build towers and generators
     → start wave → enemies follow path → towers auto-fire
     → kills grant coins → wave clears (+bonus) → upgrade/build → next wave
     → wave 10 cleared ? victory : core destroyed ? defeat
```

## Maps

Virtual resolution: **1280 × 720** (16:9, letterboxed). Each map has its own
path, build pads, resource pads, blockers and base position. Map data lives in
`js/config.js`; the renderer and game loop are data-driven.

| Map | Campaign | Path points | Build pads | Resource pads | Core | Blocked pads on Hard |
| --- | --- | --- | --- | --- | --- | --- |
| Outpost | Mission 1 | 10 | 14 | 2 | (560, 560) | 3 |
| Industrial Zone | Mission 2 | 12 | 14 | 3 | (700, 560) | 3 |
| Laboratory | Mission 3 | 12 | 14 | 4 | (760, 360) | 3 |
| Energy Core | Mission 4 | 13 | 14 | 3 | (900, 640) | 3 |
| Main Base | Mission 5 | 10 | 16 | 4 | (520, 600) | 3 |

Approximate route length on Outpost: ~2 900 px. Hard mode blocks the first
three listed blocked pads on the active map.

## Economy

- Start: **100 coins** (Normal) / **70 coins** (Hard).
- Rewards: Crawler 10, Drone 15, Brute 30 (before difficulty scaling).
- Wave clear bonus: `20 + wave × 8` (×0.85 on Hard).
- Score per wave clear: `wave × 100`.
- Sell refund: **70%** of everything invested in the tower or generator.
- Generators pay only while a wave is active. Idle farming is not possible.
- Resource pads are limited per map (2–4), so economy capacity is finite.

### Final score

```text
Score = kill score
      + wave clear score
      + remaining core HP × 12
      + remaining coins × 2
      + wave × 100
      + difficulty bonus (score × (difficulty multiplier − 1))
```

Hard uses a **1.6×** score multiplier.

## Towers

All towers target the **first enemy along the path** inside range. Projectiles
home onto their target.

### Assault — 50 coins

| Level | Damage | Range | Fire rate | Upgrade |
| --- | --- | --- | --- | --- |
| 1 | 10 | 135 | 1.05/s | 60 |
| 2 | 14 | 150 | 1.15/s | 110 |
| 3 | 17 | 165 | 1.25/s | — |

### Rapid — 75 coins

Twin barrels, anti-swarm.

| Level | Damage | Range | Fire rate | Upgrade |
| --- | --- | --- | --- | --- |
| 1 | 4 | 120 | 3.40/s | 90 |
| 2 | 5.5 | 132 | 3.90/s | 150 |
| 3 | 7 | 145 | 4.40/s | — |

### Heavy — 120 coins

Slow, long range, splash damage.

| Level | Damage | Range | Fire rate | Splash | Upgrade |
| --- | --- | --- | --- | --- | --- |
| 1 | 32 | 175 | 0.55/s | 50 | 140 |
| 2 | 44 | 190 | 0.60/s | 54 | 220 |
| 3 | 56 | 205 | 0.66/s | 58 | — |

### Slow — 85 coins

Cryo emitter. Low damage, group slow.

| Level | Damage | Range | Fire rate | Splash | Slow / duration | Upgrade |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 4 | 130 | 1.10/s | 40 | 65% / 1.8 s | 100 |
| 2 | 5.5 | 142 | 1.20/s | 46 | 58% / 2.1 s | 160 |
| 3 | 7 | 155 | 1.30/s | 52 | 50% / 2.4 s | — |

### Splash — 105 coins

Area mortar with slow shells and a wide blast.

| Level | Damage | Range | Fire rate | Splash | Upgrade |
| --- | --- | --- | --- | --- | --- |
| 1 | 18 | 145 | 0.80/s | 64 | 120 |
| 2 | 25 | 158 | 0.85/s | 72 | 190 |
| 3 | 32 | 172 | 0.90/s | 80 | — |

Splash damage falls off to **55%** at the edge of the radius.

### Damage progression

Level 2 is roughly **130–140%** of level 1 damage; level 3 is roughly
**160–180%**. No tower reaches a state where one level-3 unit can cover the
whole map, so mixed defenses remain necessary.

### Visual levels

- **Level 1:** basic metallic turret with a single energy ring.
- **Level 2:** added armour, side components, brighter ring and an extra barrel/detail.
- **Level 3:** larger structure, advanced barrel array or emitter, three energy
  pips, extra rotating/pulsing elements and a stronger accent glow.

Upgrading briefly pauses the tower, plays a build/energy effect and shows
`UPGRADE! LEVEL 2/3`.

## Economy structures

| Structure | Cost | Income per 10 s | Upgrade costs | Unlock |
| --- | --- | --- | --- | --- |
| Resource Extractor | 100 | 10 / 15 / 21 | 90 / 140 | Always |
| Advanced Reactor | 200 | 25 / 35 / 48 | 160 / 240 | Complete Mission 3 |

Both are limited to the map's resource pads and pay only during active waves.
Hard multiplies generator income by **0.8** and tower/generator costs by **1.1**.

## Difficulties

| Parameter | Normal | Hard |
| --- | --- | --- |
| Starting coins | 100 | 70 |
| Enemy HP | 1× | 1.24× |
| Enemy speed | 1× | 1.07× |
| Enemy damage | 1× | 1.15× |
| Enemy count | 1× | 1.3× |
| Spawn interval | 1× | 0.9× |
| Kill reward | 1× | 0.85× |
| Wave clear bonus | 1× | 0.85× |
| Generator income | 1× | 0.8× |
| Tower/generator cost | 1× | 1.1× |
| Blocked build pads | 0 | 3 |
| Score multiplier | 1× | 1.6× |

The difficulty curve comes from count, composition, speed, economy and blocked
positions rather than a single large HP increase.

## Campaign

| Mission | Map | Difficulty | Briefing |
| --- | --- | --- | --- |
| 1 | Outpost | Normal | Establish the first defensive line. |
| 2 | Industrial Zone | Normal | Reclaim the factory lanes. |
| 3 | Laboratory | Normal | Protect the research complex; Reactors unlock. |
| 4 | Energy Core | Hard | Hold the power hub against a hardened assault. |
| 5 | Main Base | Hard | Final stand at core command. |

Mission 1 starts unlocked. Completing a mission unlocks the next one and stores
the best score. Completed missions remain replayable for higher scores and
different strategies.

## Waves

Ten waves per run. Each wave is a set of spawn groups with type, count, interval
and delay. Later waves combine Crawlers, Drones and Brutes.

| Wave | Crawlers | Drones | Brutes | Total (Normal) |
| --- | --- | --- | --- | --- |
| 1 | 5 | — | — | 5 |
| 2 | 7 | — | — | 7 |
| 3 | 7 | 2 | — | 9 |
| 4 | 9 | 4 | — | 13 |
| 5 | 9 | 4 | 1 | 14 |
| 6 | 10 | 6 | 2 | 18 |
| 7 | 12 | 6 | 3 | 21 |
| 8 | 12 | 9 | 3 | 24 |
| 9 | 14 | 10 | 4 | 28 |
| 10 | 16 | 12 | 6 | 34 |

Enemy HP scales by **+8.5% per wave** (`1 + (wave − 1) × 0.085`). Hard applies
its count and stat multipliers on top.

## Enemies

| Type | HP | Speed | Core damage | Reward | Score | Radius |
| --- | --- | --- | --- | --- | --- | --- |
| Crawler | 34 | 70 | 8 | 10 | 10 | 15 |
| Drone | 22 | 128 | 6 | 15 | 15 | 12 |
| Brute | 130 | 48 | 20 | 30 | 30 | 21 |

The enemy schema is data-driven, so bosses, healers, shields or flying enemies
can be added in `config.js` later.

## UI

- **HUD:** core integrity + meter, coins, wave, score, map/difficulty context,
  speed toggle, pause and settings.
- **Dock:** five tower cards, two generator cards, wave status and start button.
- **Tower panel:** selected tower, current stats, next-level preview, upgrade and
  sell actions.
- **Generator panel:** income, timer meter, upgrade and sell actions.
- **Screens:** main menu, campaign mission grid, difficulty selection, how to
  play, settings, pause and end screen with stats and next-mission shortcut.

## Audio

All audio is synthesized with the Web Audio API; no files or copyrighted assets
are used. Music states:

```text
menu · game · intense (waves 7–9) · final (wave 10) · victory · defeat
```

Settings provide independent music and SFX toggles, music volume and SFX volume.
Preferences persist in `localStorage`. Audio starts only after a user gesture,
respecting browser autoplay policies.

## Performance and responsiveness

- Canvas renders the battlefield; DOM is used for menus and HUD.
- UI updates are guarded by value comparisons to avoid unnecessary DOM writes.
- Effects use pooled arrays and capped particle counts.
- Delta time is capped at 50 ms to avoid tunnelling after tab switches.
- Layout targets desktop, laptop and tablet, with compact cards, scrollable
  docks and full-width panels below 900 px.
- World space stays 1280×720 and is letterboxed into any canvas size.
