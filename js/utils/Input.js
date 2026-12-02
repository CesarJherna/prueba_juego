/** Pointer + keyboard input, translated into world coordinates. */
export class Input {
  constructor(canvas, game) {
    this.canvas = canvas;
    this.game = game;

    canvas.addEventListener("pointermove", (event) => {
      const point = game.renderer.screenToWorld(event.clientX, event.clientY);
      game.onPointerMove(point.x, point.y);
    });

    canvas.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 && event.button !== 2) return;
      if (event.pointerType === "touch") event.preventDefault();
      game.audio.unlock();
      const point = game.renderer.screenToWorld(event.clientX, event.clientY);
      game.onPointerDown(point.x, point.y, event.button);
    });

    canvas.addEventListener("pointerleave", () => {
      game.onPointerLeave();
    });

    canvas.addEventListener("contextmenu", (event) => {
      event.preventDefault();
    });

    window.addEventListener("keydown", (event) => {
      game.audio.unlock();
      game.onKey(event.key, event);
    });
  }
}
