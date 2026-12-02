import { Game } from "./game.js";
import { UI } from "./rendering/UI.js";
import { Renderer } from "./rendering/Renderer.js";
import { Input } from "./utils/Input.js";

const canvas = document.getElementById("game-canvas");

const renderer = new Renderer(canvas);
const game = new Game(renderer);
const ui = new UI(game);
game.attachUI(ui);

// eslint-disable-next-line no-new
new Input(canvas, game);

// Small debug handle, handy for tuning balance from the browser console.
window.neonDefense = { game, ui, renderer };

let lastTimestamp = performance.now();

function frame(timestamp) {
  const dt = Math.min(0.05, Math.max(0, (timestamp - lastTimestamp) / 1000));
  lastTimestamp = timestamp;

  game.update(dt);
  renderer.render(game);
  ui.sync();

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// Pause when the player switches tabs; avoids unfair "offline" damage.
document.addEventListener("visibilitychange", () => {
  if (document.hidden && game.state === "playing") {
    game.pause();
  }
});

// Keep the layout honest on orientation changes.
window.addEventListener("orientationchange", () => {
  window.setTimeout(() => renderer.resize(), 120);
});
