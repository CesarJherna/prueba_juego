# Tower Defense Web Game — OpenCode Project Specification

## 1. Project Overview

Create a simple **Tower Defense game that runs entirely in a web browser**.

The objective is to build a playable, visually polished but technically simple game that can be developed and maintained with **OpenCode as the coding agent**.

The game should not require a paid game engine, paid assets, or external proprietary services.

OpenCode must be able to generate the game's visual assets and interface using code, preferably with:

- SVG
- CSS
- HTML
- Canvas
- CSS gradients and shapes
- Simple procedural effects

Avoid depending on copyrighted or paid image assets.

---

# 2. Main Objective

The player must defend a base by placing defensive towers along a map.

Enemies will follow a predefined path toward the base.

Towers automatically attack enemies within their range.

The player earns coins by defeating enemies and uses those coins to build or upgrade towers.

The game ends when the player's base loses all of its health.

The game should be easy to understand and playable within a few minutes.

---

# 3. Target Platform

The primary platform is:

**Web browser**

The game must work on:

- Google Chrome
- Microsoft Edge
- Firefox

The game should be responsive enough to work on:

- Desktop
- Laptop
- Tablet

Mobile support is desirable, but desktop browser gameplay has priority.

The application must be deployable as a static website.

---

# 4. Recommended Technology Stack

Use a lightweight frontend stack.

## Core

- HTML5
- CSS3
- JavaScript

## Game Rendering

Use:

**HTML5 Canvas**

Canvas should handle:

- Map
- Enemy movement
- Towers
- Projectiles
- Effects
- Health bars
- Game animations

HTML/CSS should handle:

- Main menu
- HUD
- Buttons
- Tower selection
- Upgrade panel
- Game-over screen
- Victory screen

No backend is required for the first version.

---

# 5. Architecture

Use a simple modular architecture.

Suggested structure:

```text
tower-defense/
│
├── index.html
│
├── README.md
├── GAME_DESIGN.md
│
├── assets/
│   ├── svg/
│   └── generated/
│
├── css/
│   ├── reset.css
│   ├── style.css
│   └── game-ui.css
│
├── js/
│   ├── main.js
│   ├── game.js
│   ├── config.js
│   │
│   ├── entities/
│   │   ├── Enemy.js
│   │   ├── Tower.js
│   │   ├── Projectile.js
│   │   └── Base.js
│   │
│   ├── systems/
│   │   ├── WaveSystem.js
│   │   ├── CollisionSystem.js
│   │   ├── TargetingSystem.js
│   │   └── EconomySystem.js
│   │
│   ├── rendering/
│   │   ├── Renderer.js
│   │   ├── Effects.js
│   │   └── UI.js
│   │
│   └── utils/
│       ├── MathUtils.js
│       └── Input.js
│
└── assets/
    └── README.md
```

OpenCode may modify this structure if a simpler architecture is more appropriate, but the final project must remain easy to understand.

---

# 6. Game Concept

## Theme

Use a simple futuristic defense theme.

The player protects a central energy core from waves of hostile creatures or robots.

Suggested visual identity:

- Dark futuristic environment
- Neon accents
- Energy-based towers
- Robotic or alien enemies
- Glowing projectiles
- Subtle particle effects

The design should look polished without requiring complex 3D graphics.

---

# 7. Main Gameplay Loop

The gameplay loop is:

```text
Start Game
    ↓
Wave begins
    ↓
Enemies enter the map
    ↓
Player places towers
    ↓
Towers automatically attack
    ↓
Enemies are defeated
    ↓
Player earns coins
    ↓
Wave ends
    ↓
Player upgrades/builds towers
    ↓
Next wave
    ↓
Difficulty increases
    ↓
Victory or defeat
```

---

# 8. Map

Create one initial map.

The map should contain:

- Enemy spawn point
- Enemy path
- Base/core
- Buildable tower locations

Use a fixed path for the first version.

Example:

```text
Spawn
  ↓
 ┌───────────────┐
 │               ↓
 │     ┌───────────────┐
 │     │               │
 │     ↓               │
 │ ┌───────────┐       │
 │ │           │       │
 │ │   BASE    │ ←─────┘
 │ │           │
 │ └───────────┘
```

The exact path can be designed by OpenCode.

---

# 9. Towers

Implement three tower types.

## 9.1 Basic Tower

Purpose:

General-purpose defensive tower.

Properties:

- Low cost
- Medium range
- Medium damage
- Medium attack speed

Visual design:

- Small futuristic turret
- Rotating barrel
- Blue energy projectile

---

## 9.2 Rapid Tower

Purpose:

Fast attacks with lower individual damage.

Properties:

- Medium cost
- Short/medium range
- Low damage
- Very high attack speed

Visual design:

- Twin barrels
- Fast firing animation
- Yellow/orange projectile

---

## 9.3 Heavy Tower

Purpose:

Slow but powerful attacks.

Properties:

- High cost
- Long range
- High damage
- Slow attack speed

Visual design:

- Large cannon
- Heavy firing animation
- Red/purple projectile
- Small impact explosion

---

# 10. Tower Upgrade System

Each tower can have multiple upgrade levels.

Initial version:

```text
Level 1
Level 2
Level 3
```

Upgrades may increase:

- Damage
- Range
- Attack speed

Example:

```text
Basic Tower

Level 1
Damage: 10
Range: 100
Attack Speed: 1.0/s

Level 2
Damage: 16
Range: 115
Attack Speed: 1.15/s

Level 3
Damage: 25
Range: 130
Attack Speed: 1.30/s
```

Balance values may be adjusted during development.

---

# 11. Enemies

Implement at least three enemy types.

## 11.1 Basic Enemy

- Normal health
- Normal speed
- Normal reward

Visual:

Small robotic creature.

---

## 11.2 Fast Enemy

- Low health
- High movement speed
- Medium reward

Visual:

Small lightweight drone.

---

## 11.3 Heavy Enemy

- High health
- Low speed
- High reward

Visual:

Large armored machine.

---

# 12. Enemy Health

Every enemy must display a small health bar.

Example:

```text
██████████
```

The health bar should:

- Follow the enemy
- Update when damaged
- Disappear when the enemy dies

---

# 13. Waves

The game should contain approximately:

**10 waves**

Wave difficulty must increase progressively.

Example:

```text
Wave 1
5 basic enemies

Wave 2
7 basic enemies

Wave 3
8 basic + 2 fast

Wave 4
10 basic + 3 fast

Wave 5
10 basic + 4 fast + 1 heavy

...

Wave 10
Large mixed wave
```

The exact composition can be balanced by OpenCode.

---

# 14. Economy

Player starts with:

**100 coins**

Coins are earned when enemies are defeated.

Example:

```text
Basic Enemy = +10
Fast Enemy = +15
Heavy Enemy = +30
```

Coins are spent on:

- Building towers
- Upgrading towers

The HUD must display the current coin amount.

---

# 15. Base

The player has a base/core.

Initial health:

**100 HP**

When an enemy reaches the base:

```text
Base HP -= enemy damage
```

The enemy disappears.

If:

```text
Base HP <= 0
```

the game ends.

---

# 16. Victory Condition

The player wins after successfully completing the final wave.

Display:

```text
VICTORY
All waves defeated.
```

Include:

- Final score
- Remaining base health
- Coins
- Restart button

---

# 17. Defeat Condition

If the base reaches zero health:

```text
GAME OVER
The core has been destroyed.
```

Include:

- Score
- Wave reached
- Restart button

---

# 18. Player Controls

Desktop:

### Mouse

- Click build location
- Click tower to select
- Click upgrade button
- Click start wave

Optional:

- Right click to cancel tower placement

Keyboard:

```text
1 = Basic Tower
2 = Rapid Tower
3 = Heavy Tower
Space = Start next wave
Esc = Cancel selection
```

---

# 19. User Interface

Create a polished HUD.

Top area:

```text
┌──────────────────────────────────────────────┐
│ ❤️ CORE: 100     💰 COINS: 150     WAVE 3/10 │
└──────────────────────────────────────────────┘
```

Bottom area:

```text
┌──────────────────────────────────────────────┐
│ [Basic] [Rapid] [Heavy]       [START WAVE]   │
└──────────────────────────────────────────────┘
```

When a tower is selected:

```text
┌──────────────────────┐
│ BASIC TOWER          │
│ Level 2              │
│                      │
│ Damage: 16           │
│ Range: 115           │
│ Speed: 1.15/s        │
│                      │
│ [UPGRADE - 80]       │
│ [SELL]               │
└──────────────────────┘
```

---

# 20. Visual Design Requirements

OpenCode must generate the visual design.

Do not depend on external image assets unless absolutely necessary.

Prefer:

- SVG icons
- CSS gradients
- Canvas drawing
- Geometric shapes
- Procedural particles
- CSS animations

The visual style should be:

**Modern + Futuristic + Minimal + Game-like**

Use a consistent design system.

Suggested colors:

- Background: very dark blue/black
- Primary: cyan/blue
- Secondary: purple
- Warning: orange
- Enemy: red
- Positive: green
- UI: translucent dark panels

Do not overuse gradients.

---

# 21. Procedural Game Assets

OpenCode should create assets programmatically when possible.

Examples:

### Tower

Draw using:

- Circles
- Rectangles
- Lines
- SVG paths

### Enemy

Use:

- Geometric body
- Glowing eyes
- Simple animated movement

### Projectile

Use:

- Small glowing circle
- Trail effect

### Explosion

Use:

- Expanding circles
- Particles
- Opacity animation

This avoids dependency on external asset libraries.

---

# 22. Animations

Include lightweight animations:

- Enemy movement
- Tower rotation
- Projectile movement
- Hit effect
- Explosion
- Coin reward animation
- Tower placement effect
- Tower upgrade effect
- Wave announcement

Animations must not significantly reduce performance.

---

# 23. Game Engine Loop

Use `requestAnimationFrame`.

Basic structure:

```javascript
function gameLoop(timestamp) {
    update(timestamp);
    render();
    requestAnimationFrame(gameLoop);
}
```

The game must separate:

```text
Update
Render
Input
Game State
```

---

# 24. Game State

Create a central game state.

Example:

```javascript
const gameState = {
    running: false,
    paused: false,
    wave: 1,
    coins: 100,
    baseHealth: 100,
    score: 0,
    enemies: [],
    towers: [],
    projectiles: []
};
```

Use a controlled state structure rather than storing important information directly inside UI elements.

---

# 25. Target Selection

Towers must automatically select enemies within range.

Default targeting:

**First enemy on the path**

Possible future targeting modes:

- First
- Last
- Strongest
- Weakest

For version 1, only implement:

**First**

---

# 26. Collision and Damage

When a projectile reaches an enemy:

```text
Enemy HP -= Tower Damage
```

If:

```text
Enemy HP <= 0
```

then:

```text
Enemy dies
Player receives coins
Player receives score
```

---

# 27. Responsive Design

The website must adapt to different screen sizes.

Desktop layout:

```text
Header
Game Canvas
Tower Controls
```

Tablet layout:

```text
Header
Game Canvas
Compact Controls
```

Avoid making the game unusable on smaller screens.

---

# 28. Audio

Audio is optional for version 1.

If implemented, use browser-compatible audio files or Web Audio API-generated sounds.

Suggested sounds:

- Tower shot
- Enemy hit
- Enemy death
- Tower placement
- Upgrade
- Wave start
- Victory
- Defeat

Do not require external paid audio libraries.

---

# 29. Menus

Create:

## Main Menu

```text
TOWER DEFENSE

Defend the Core

[PLAY]
[HOW TO PLAY]
```

## How To Play

Explain:

1. Build towers.
2. Wait for enemies.
3. Towers attack automatically.
4. Earn coins.
5. Upgrade towers.
6. Survive all waves.

## Pause

```text
PAUSED

[RESUME]
[RESTART]
[MAIN MENU]
```

---

# 30. Game Settings

Include a small settings menu if practical.

Options:

- Sound ON/OFF
- Music ON/OFF
- Effects ON/OFF

Settings may be stored using:

```javascript
localStorage
```

---

# 31. Save System

Version 1 does not require accounts or a backend.

Use `localStorage` for:

- Highest score
- Highest wave
- Settings

Example:

```javascript
localStorage.setItem("towerDefenseHighScore", score);
```

---

# 32. Performance Requirements

The game should run smoothly in a modern browser.

Requirements:

- Avoid unnecessary DOM manipulation inside the game loop.
- Use Canvas for game objects.
- Avoid creating excessive objects every frame.
- Remove destroyed enemies/projectiles from arrays.
- Use delta time for movement.
- Keep particle effects limited.

Target:

**Approximately 60 FPS on a normal modern laptop.**

---

# 33. Accessibility

The UI should have:

- Readable text
- Good contrast
- Visible focus states
- Buttons large enough to click
- Tooltips for tower statistics
- Clear game state messages

Do not rely exclusively on color to communicate important information.

---

# 34. Security

Since version 1 is a static website:

- Do not include secrets.
- Do not include API keys.
- Do not collect personal information.
- Do not use unnecessary external APIs.

---

# 35. Deployment

The final game should be deployable as a static website.

It should work with:

- GitHub Pages
- Netlify
- Vercel
- Cloudflare Pages
- Hostinger static hosting

No backend is required.

The final project must be runnable locally by opening the project through a simple local server.

Recommended local command:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

---

# 36. OpenCode Development Strategy

OpenCode should develop the project incrementally.

Do not generate the entire project blindly in one step.

Use this sequence.

## Phase 1 — Project Foundation

Create:

- HTML
- CSS
- JavaScript
- Canvas
- Basic menu
- Basic game state

Verify that the website loads.

---

## Phase 2 — Map

Implement:

- Canvas
- Background
- Path
- Spawn point
- Base
- Build locations

Verify that the map renders correctly.

---

## Phase 3 — Enemy System

Implement:

- Enemy class
- Enemy movement
- Health
- Base damage
- Death

Verify enemies can reach the base.

---

## Phase 4 — Tower System

Implement:

- Tower classes
- Tower placement
- Tower range
- Target selection
- Tower rotation

Verify towers can detect enemies.

---

## Phase 5 — Combat

Implement:

- Projectiles
- Damage
- Enemy death
- Rewards
- Score

Verify the complete combat loop.

---

## Phase 6 — Waves

Implement:

- Wave manager
- Spawn timing
- Increasing difficulty
- Wave completion

Verify all 10 waves.

---

## Phase 7 — Economy and Upgrades

Implement:

- Coins
- Tower prices
- Tower upgrades
- Sell option

Verify balance.

---

## Phase 8 — UI

Implement:

- HUD
- Tower menu
- Tower information
- Upgrade panel
- Pause menu
- Victory screen
- Defeat screen

---

## Phase 9 — Visual Polish

Improve:

- Colors
- Animations
- Particles
- Effects
- Typography
- Buttons
- Icons
- Transitions

---

## Phase 10 — Testing

Test:

- Starting game
- Placing towers
- Insufficient coins
- Upgrading towers
- Enemy movement
- Enemy death
- Base damage
- Wave transitions
- Victory
- Defeat
- Restart
- Pause
- Responsive layout
- LocalStorage

---

# 37. Design Generation Instructions for OpenCode

OpenCode is responsible for creating the game's visual design.

When a visual element is needed:

1. Prefer Canvas drawing or SVG.
2. Avoid downloading random images from the internet.
3. Create reusable visual components.
4. Keep the style consistent.
5. Use simple shapes and effects.
6. Make the UI look intentionally designed rather than like a prototype.

The game should look like a small independent browser game.

---

# 38. Code Quality Rules

Follow these rules:

- Use ES6+ JavaScript.
- Use classes where they improve organization.
- Keep files focused on one responsibility.
- Avoid giant JavaScript files.
- Use meaningful variable names.
- Avoid duplicated code.
- Add comments only where they explain non-obvious logic.
- Keep configuration values in `config.js`.
- Do not hardcode game balance values throughout multiple files.
- Avoid unnecessary dependencies.

---

# 39. Configuration

Create a central configuration object.

Example:

```javascript
export const GAME_CONFIG = {
    startingCoins: 100,
    baseHealth: 100,
    totalWaves: 10,

    towers: {
        basic: {
            cost: 50,
            damage: 10,
            range: 100,
            attackSpeed: 1
        },

        rapid: {
            cost: 75,
            damage: 5,
            range: 90,
            attackSpeed: 3
        },

        heavy: {
            cost: 120,
            damage: 30,
            range: 140,
            attackSpeed: 0.5
        }
    }
};
```

Values may be changed during balancing.

---

# 40. Definition of Done

The project is considered complete when:

- [ ] Website loads without errors.
- [ ] Main menu works.
- [ ] Game starts.
- [ ] Map renders.
- [ ] Enemies spawn.
- [ ] Enemies follow the path.
- [ ] Towers can be placed.
- [ ] Towers automatically target enemies.
- [ ] Towers shoot projectiles.
- [ ] Enemies receive damage.
- [ ] Enemies can die.
- [ ] Player receives coins.
- [ ] Towers can be upgraded.
- [ ] Base receives damage.
- [ ] Waves progress.
- [ ] Difficulty increases.
- [ ] Victory works.
- [ ] Defeat works.
- [ ] Restart works.
- [ ] Pause works.
- [ ] UI is visually polished.
- [ ] Game is responsive.
- [ ] No paid assets are required.
- [ ] No backend is required.
- [ ] Project can be deployed as a static website.
- [ ] No console errors remain.

---

# 41. Instructions to OpenCode

You are the primary development agent for this project.

Before writing code:

1. Analyze this specification.
2. Propose the project structure.
3. Identify potential technical problems.
4. Define the minimum viable version.
5. Implement the project incrementally.

After each major phase:

1. Run or inspect the project.
2. Check for errors.
3. Fix errors before continuing.
4. Do not break previously implemented functionality.

Do not add unnecessary frameworks or libraries.

Prefer the simplest implementation that satisfies the requirements.

If a requirement is ambiguous, choose the simplest implementation consistent with this specification and document the decision in `README.md`.

---

# 42. First OpenCode Task

Start by creating the project foundation.

Implement only:

1. Project structure.
2. `index.html`.
3. Base CSS.
4. Canvas.
5. Main menu.
6. Game screen.
7. Basic HUD.
8. Game state.
9. Game loop.
10. Empty map with a visible enemy path.
11. Placeholder base.
12. Placeholder tower build locations.

Do not implement enemies, combat, upgrades, or waves yet.

Once the foundation works, continue to the next phase.

---

# 43. Final Product Vision

The final website should feel like a complete small browser game, not merely a programming demonstration.

The user should be able to:

```text
Open website
    ↓
Press PLAY
    ↓
See attractive game map
    ↓
Place towers
    ↓
Start wave
    ↓
Watch towers defend the base
    ↓
Earn coins
    ↓
Upgrade towers
    ↓
Survive increasingly difficult waves
    ↓
Win or lose
    ↓
Restart and play again
```

The first version should prioritize:

**Playable > Simple > Stable > Visually polished > Expandable**
