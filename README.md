# Neon Defense — Tactical Tower Defense

A small, polished **tower defense game** that runs entirely in the browser.

Build five kinds of towers and two kinds of economy structures, survive ten escalating waves and keep the core alive across a five-mission campaign or a quick game. No frameworks, no build step, no external assets, no backend.

![genre](https://img.shields.io/badge/genre-tower%20defense-4fc3e0) ![stack](https://img.shields.io/badge/stack-HTML%20%2B%20CSS%20%2B%20JS-5fd39a) ![assets](https://img.shields.io/badge/assets-procedural-e5a04a)

---

## Features

- **Five tower types** — Assault, Rapid, Heavy, Slow and Splash — each with three levels, distinct silhouettes and clearly different level 1/2/3 visuals.
- **Passive economy** — Resource Extractor and Advanced Reactor, limited to the resource pads on each map. Income only ticks while a wave is active.
- **Two difficulties** — Normal and Hard. Hard has fewer starting coins, more and tougher enemies, lower rewards and income, higher tower costs and three blocked build pads.
- **Five-mission campaign** — Outpost, Industrial Zone, Laboratory, Energy Core and Main Base, each with its own path, build pads, resource pads and base position. Missions unlock progressively and can be replayed.
- **Quick Game** — pick Normal or Hard and play a full ten-wave run on the Outpost map.
- **Tactical sci-fi presentation** — dark metallic surfaces, restrained cyan and green tech accents, orange alerts and red hostiles, all drawn procedurally with Canvas, SVG and CSS.
- **State-driven procedural music and SFX** — menu, game, intense, final wave, victory and defeat states, with separate music/SFX toggles and volume sliders.
- **Local persistence** — campaign progress, high scores, per-difficulty records and audio settings are stored in `localStorage`.
- **Responsive layout** — desktop, laptop and tablet, with a compact dock and full-width panels on smaller screens.

---

## Run it locally

ES modules require a local server (opening `index.html` directly with `file://` will not work in most browsers).

```bash
# from the project folder
python -m http.server 8000
```

Then open <http://localhost:8000>.

Alternatives:

```bash
npx serve .
# or
npx http-server .
```

## Deployment

The project is a static site. Upload the folder as-is to:

- GitHub Pages
- Netlify
- Vercel
- Cloudflare Pages
- Any static hosting

No environment variables, secrets or APIs are needed.

### Share it online in a few minutes

The fastest route is Netlify Drop:

1. Zip the **contents** of this folder so `index.html` is at the root of the archive.
2. Open <https://app.netlify.com/drop> and sign in.
3. Drag the zip (or the whole folder) onto the page.
4. Share the generated `https://…netlify.app` URL.

For GitHub Pages, push the folder to a repository and enable **Settings → Pages → Deploy from a branch → `main` / root**.

> Upload the complete folder, not just `index.html`. The game loads ES modules and CSS from relative paths, so the `js/`, `css/` and `assets/` folders must keep their structure.

---

## How to play

1. Click **CAMPAIGN** and pick an unlocked mission, or **QUICK GAME** and pick a difficulty.
2. Pick a tower with the dock or keys `1`–`5`, then click a glowing build pad. Clicking an empty pad also opens a build menu.
3. Pick an economy structure with keys `6`–`7` or the generator cards, then click a resource pad.
4. Press **START WAVE** (or `SPACE`).
5. Towers automatically target the first enemy in range and fire. Kills grant coins.
6. Upgrade or sell towers between waves, then start the next one.
7. Survive all **10 waves** to win. If the core reaches **0 HP**, the run ends.

### Controls

| Input | Action |
| --- | --- |
| Mouse click | Build, select tower/generator, use UI |
| Right click | Cancel placement / selection |
| `1` `2` `3` `4` `5` | Select Assault / Rapid / Heavy / Slow / Splash |
| `6` `7` | Select Resource Extractor / Advanced Reactor |
| `SPACE` | Start next wave |
| `P` | Pause / resume |
| `ESC` | Cancel selection, close panel, close menu |

### Towers

| Tower | Cost | Role | Notes |
| --- | --- | --- | --- |
| Assault | 50 | Balanced | Reliable damage, range and fire rate. |
| Rapid | 75 | Anti-swarm | Twin barrels, very high fire rate, low damage per shot. |
| Heavy | 120 | Anti-armor | Slow, long range, heavy impact and splash. |
| Slow | 85 | Control | Low damage; chills groups and reduces their speed. |
| Splash | 105 | Area | Slow shells with a wide explosion radius. |

Each tower upgrades to **level 3** and can be sold for **70%** of the total invested. Damage scales roughly **100% → 137% → 175%**, so level 3 is strong without replacing mixed defenses.

### Economy structures

| Structure | Cost | Income | Unlock |
| --- | --- | --- | --- |
| Resource Extractor | 100 | +10 coins every 10 s | Always |
| Advanced Reactor | 200 | +25 coins every 10 s | Complete Mission 3 (always available in Quick Game) |

Both can be upgraded to level 3. Income is paid **only while a wave is active**, so generators cannot be farmed indefinitely between waves. Each map has a fixed number of resource pads (2–4), which limits total economy capacity.

### Difficulties

| | Normal | Hard |
| --- | --- | --- |
| Starting coins | 100 | 70 |
| Enemy count | 1× | 1.3× |
| Enemy HP / speed / damage | 1× / 1× / 1× | 1.24× / 1.07× / 1.15× |
| Kill rewards | 1× | 0.85× |
| Wave / generator income | 1× / 1× | 0.85× / 0.8× |
| Tower costs | 1× | 1.1× |
| Blocked build pads | 0 | 3 |
| Score multiplier | 1× | 1.6× |

### Campaign

| Mission | Map | Difficulty | Layout focus |
| --- | --- | --- | --- |
| 1 | Outpost | Normal | Simple approach lane. |
| 2 | Industrial Zone | Normal | Factory switchbacks and corners. |
| 3 | Laboratory | Normal | Two build zones; Reactor unlocks. |
| 4 | Energy Core | Hard | Hardened assault with blocked pads. |
| 5 | Main Base | Hard | Multiple strategic lanes and 16 build pads. |

Completing a mission unlocks the next one and saves the best score. Completed missions remain replayable.

### Enemies

| Enemy | Traits |
| --- | --- |
| Crawler | Standard health and speed. |
| Drone | Fast, fragile. |
| Brute | Slow, heavily armored, hits the core hard. |

Enemy HP scales by **+8.5% per wave**. Wave composition shifts toward more Drones and Brutes in the later waves.

---

## Persistence

The following `localStorage` keys are used:

- `neonDefenseHighScore`
- `neonDefenseHighWave`
- `neonDefenseSettings`
- `neonDefenseCampaign`
- `neonDefenseDifficultyRecords`

No personal information is stored. Failures are swallowed so private browsing cannot break the game.

---

## Project structure

```text
game/
├── index.html                 # Markup, HUD, screens, inline SVG icons
├── README.md
├── GAME_DESIGN.md             # Design, balance and wave notes
├── css/
│   ├── reset.css
│   ├── style.css              # Theme tokens, shared components
│   └── game-ui.css            # HUD, dock, panels, screens, animations
├── js/
│   ├── main.js                # Entry point + requestAnimationFrame loop
│   ├── game.js                # State, sessions, selection, combat orchestration
│   ├── config.js              # Towers, generators, maps, campaign, difficulties, waves
│   ├── entities/
│   │   ├── Enemy.js
│   │   ├── Tower.js
│   │   ├── Projectile.js
│   │   ├── ResourceGenerator.js
│   │   └── Base.js
│   ├── systems/
│   │   ├── WaveSystem.js
│   │   ├── TargetingSystem.js
│   │   ├── CollisionSystem.js
│   │   └── EconomySystem.js
│   ├── rendering/
│   │   ├── Renderer.js        # Canvas world, maps, towers, generators, effects
│   │   ├── Effects.js         # Particles, rings, floating text, shake
│   │   └── UI.js              # DOM screens, HUD sync, cards and panels
│   └── utils/
│       ├── MathUtils.js
│       ├── Path.js
│       ├── Input.js
│       ├── Storage.js
│       └── Audio.js           # WebAudio synth (no audio files)
└── assets/
    ├── README.md
    └── svg/favicon.svg
```

## Technical decisions

- **Plain ES modules with no bundler.** The game is easy to read, edit and host. A local server is required only because browsers block module imports from `file://`.
- **Canvas for the battlefield, DOM for UI.** Keeps HUD/menus accessible and responsive while the game loop avoids DOM churn.
- **Data-driven maps and balance.** All tower stats, generators, maps, difficulties and campaign missions live in `js/config.js`.
- **World-space letterboxing.** The simulation always runs at a 1280×720 virtual resolution; pointer input is converted into world coordinates, so the game scales cleanly to any screen.
- **Delta-time simulation** capped at 50 ms per frame, with a 1×/2× speed option.
- **Procedural artwork and audio.** Towers, maps, icons and effects are drawn with Canvas/SVG/CSS; music and SFX are synthesized with the Web Audio API.
- **Wave-gated passive income.** Generators only pay while a wave is running to prevent infinite idle farming.
- **Settings and progress in `localStorage`.** Audio starts only after a user gesture, as required by browser autoplay policies.
- **Effects can be disabled.** Turning off visual effects removes particles, rings, floating text and screen shake for performance or comfort.

## Known limitations

- The simulation is single-lane per map; there are no flying or boss enemies yet.
- Music is a generated ambient/strategy loop set rather than a full soundtrack.
- Progress is not saved mid-run; only settings, records and campaign completion persist.
- Possible future work: more maps, boss enemies, targeting modes and save/resume.

## License

Code and procedural artwork are original to this project. Use and modify freely.
