# Assets

This project deliberately ships **no external image or audio assets**.

Everything visual is generated at runtime:

- **Canvas drawing** — map, towers, enemies, projectiles, particles and effects (`js/rendering/Renderer.js`, `js/rendering/Effects.js`).
- **Inline SVG** — HUD icons, tower icons, logo mark (`index.html`).
- **CSS** — gradients, glows, panels, menus and animations (`css/`).
- **Web Audio API** — synthesized sounds and ambient music (`js/utils/Audio.js`).

## Folders

- `svg/` contains the static favicon (`favicon.svg`) used by the browser tab.
- `generated/` is reserved for any future exported procedural assets. It is intentionally empty.

No copyrighted, paid or third-party assets are required. This keeps the game free, portable and fully offline-capable.
