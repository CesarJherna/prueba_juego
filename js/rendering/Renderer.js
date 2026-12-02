import { GAME_CONFIG, towerBarrelLength } from "../config.js";
import { clamp, easeOutCubic, TAU } from "../utils/MathUtils.js";

const WORLD = GAME_CONFIG.world;
const COLORS = GAME_CONFIG.colors;

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function hexagonPath(ctx, radius) {
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const angle = -Math.PI / 2 + (TAU / 6) * i;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function diamondPath(ctx, radius) {
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.lineTo(radius, 0);
  ctx.lineTo(0, radius);
  ctx.lineTo(-radius, 0);
  ctx.closePath();
}

function healthColor(ratio) {
  if (ratio > 0.58) return "#5fd39a";
  if (ratio > 0.28) return "#e8c56a";
  return "#e2576a";
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.dpr = 1;
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.cssWidth = 1;
    this.cssHeight = 1;
    this.time = 0;

    this.motes = Array.from({ length: GAME_CONFIG.ambient.moteCount }, (_, index) => ({
      x: Math.random() * WORLD.width,
      y: Math.random() * WORLD.height,
      size: 0.7 + Math.random() * 1.5,
      phase: Math.random() * TAU,
      speed: 0.12 + Math.random() * 0.34,
      drift: 0.06 + Math.random() * 0.18,
      shade: index % 5 === 0 ? "#5fd39a" : index % 3 === 0 ? "#9fb2c2" : "#4fc3e0",
    }));

    this.resize();
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => this.resize());
      this.resizeObserver.observe(canvas);
    }
    window.addEventListener("resize", () => this.resize());
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const cssWidth = Math.max(1, rect.width);
    const cssHeight = Math.max(1, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pixelWidth = Math.round(cssWidth * dpr);
    const pixelHeight = Math.round(cssHeight * dpr);
    if (this.canvas.width !== pixelWidth || this.canvas.height !== pixelHeight) {
      this.canvas.width = pixelWidth;
      this.canvas.height = pixelHeight;
    }

    this.cssWidth = cssWidth;
    this.cssHeight = cssHeight;
    this.dpr = dpr;
    this.scale = Math.min(cssWidth / WORLD.width, cssHeight / WORLD.height);
    this.offsetX = (cssWidth - WORLD.width * this.scale) / 2;
    this.offsetY = (cssHeight - WORLD.height * this.scale) / 2;
  }

  screenToWorld(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const x = (clientX - rect.left - this.offsetX) / this.scale;
    const y = (clientY - rect.top - this.offsetY) / this.scale;
    return { x, y };
  }

  // ============================================================== main render
  render(game) {
    const { ctx } = this;
    this.time = game.time;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = COLORS.bgDeep;
    ctx.fillRect(0, 0, this.cssWidth, this.cssHeight);

    const shake = game.effects.getShakeOffset();
    ctx.save();
    ctx.translate(
      this.offsetX + shake.x * this.scale,
      this.offsetY + shake.y * this.scale
    );
    ctx.scale(this.scale, this.scale);
    ctx.beginPath();
    ctx.rect(0, 0, WORLD.width, WORLD.height);
    ctx.clip();

    this.drawBackgroundWithMotes();
    this.drawPath(game);
    this.drawSpawnPortal(game);
    this.drawResourcePads(game);
    this.drawBuildSlots(game);
    this.drawBase(game);
    this.drawGenerators(game);
    this.drawTowers(game);
    this.drawProjectiles(game);
    this.drawEnemies(game);
    this.drawInteraction(game);
    game.effects.draw(ctx);
    this.drawFieldFrame();

    ctx.restore();
    this.drawScreenOverlays(game);
  }

  // ================================================================ background
  drawBackgroundWithMotes() {
    const ctx = this.ctx;
    const gradient = ctx.createLinearGradient(0, 0, 0, WORLD.height);
    gradient.addColorStop(0, "#101820");
    gradient.addColorStop(0.55, "#0a1016");
    gradient.addColorStop(1, "#05080c");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);

    // Large, restrained atmospheric glows.
    const glowA = ctx.createRadialGradient(230, 140, 20, 230, 140, 470);
    glowA.addColorStop(0, "rgba(44, 112, 140, 0.14)");
    glowA.addColorStop(1, "rgba(44, 112, 140, 0)");
    ctx.fillStyle = glowA;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);

    const glowB = ctx.createRadialGradient(1040, 540, 20, 1040, 540, 440);
    glowB.addColorStop(0, "rgba(56, 128, 102, 0.1)");
    glowB.addColorStop(1, "rgba(56, 128, 102, 0)");
    ctx.fillStyle = glowB;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);

    // Grid.
    ctx.save();
    ctx.strokeStyle = "rgba(124, 150, 170, 0.055)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= WORLD.width; x += 64) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, WORLD.height);
    }
    for (let y = 0; y <= WORLD.height; y += 64) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(WORLD.width, y + 0.5);
    }
    ctx.stroke();

    ctx.strokeStyle = "rgba(79, 195, 224, 0.045)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= WORLD.width; x += 256) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, WORLD.height);
    }
    for (let y = 0; y <= WORLD.height; y += 256) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(WORLD.width, y + 0.5);
    }
    ctx.stroke();
    ctx.restore();

    // Decorative circuit traces.
    ctx.save();
    ctx.strokeStyle = "rgba(124, 158, 175, 0.09)";
    ctx.lineWidth = 1;
    const traces = [
      [60, 60, 300, 60, 300, 90],
      [1220, 90, 1130, 90, 1130, 270],
      [70, 690, 320, 690],
      [1230, 640, 1010, 640],
    ];
    for (const trace of traces) {
      ctx.beginPath();
      ctx.moveTo(trace[0], trace[1]);
      for (let i = 2; i < trace.length; i += 2) {
        ctx.lineTo(trace[i], trace[i + 1]);
      }
      ctx.stroke();
      ctx.fillStyle = "rgba(95, 211, 154, 0.24)";
      ctx.beginPath();
      ctx.arc(trace[trace.length - 2], trace[trace.length - 1], 2, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    // Ambient motes.
    ctx.save();
    for (const mote of this.motes) {
      const x = (mote.x + Math.sin(this.time * mote.drift + mote.phase) * 26 + WORLD.width) % WORLD.width;
      const y = (mote.y - this.time * mote.speed * 9 + WORLD.height) % WORLD.height;
      const alpha = 0.1 + 0.18 * (0.5 + 0.5 * Math.sin(this.time * mote.speed * 2 + mote.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = mote.shade;
      ctx.beginPath();
      ctx.arc(x, y, mote.size, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    // Vignette.
    const vignette = ctx.createRadialGradient(
      WORLD.width / 2,
      WORLD.height / 2,
      WORLD.height * 0.35,
      WORLD.width / 2,
      WORLD.height / 2,
      WORLD.width * 0.72
    );
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(0, 0, 0, 0.58)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  }

  // ====================================================================== path
  drawPath(game) {
    const ctx = this.ctx;
    const points = game.map.path;
    if (!points || points.length < 2) return;

    const stroke = (width, color, alpha = 1, dash = null, offset = 0) => {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i].x, points[i].y);
      ctx.stroke();
      if (dash) {
        ctx.setLineDash(dash);
        ctx.lineDashOffset = offset;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.globalAlpha = 1;
    };

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.setLineDash([]);

    // Wide ambient glow around the track.
    stroke(86, "rgba(79, 195, 224, 0.06)");
    ctx.shadowColor = "rgba(79, 195, 224, 0.18)";
    ctx.shadowBlur = 22;
    stroke(64, "rgba(14, 20, 27, 0.96)");
    ctx.shadowBlur = 0;

    // Track body + edges.
    stroke(58, "rgba(42, 54, 64, 0.95)");
    stroke(48, "#101820");
    stroke(1.4, "rgba(124, 158, 175, 0.18)");

    // Center lane marker.
    stroke(2, "rgba(79, 195, 224, 0.22)", 1, [18, 24], -game.time * 30);
    stroke(1, "rgba(167, 227, 242, 0.3)", 1, [2, 64], -game.time * 30);

    // Flow chevrons showing direction.
    ctx.save();
    ctx.fillStyle = "rgba(232, 197, 106, 0.22)";
    const spacing = 176;
    const offset = (game.time * 34) % spacing;
    for (let distance = 70 + offset; distance < game.path.totalLength - 46; distance += spacing) {
      const point = game.path.getPointAt(distance);
      ctx.save();
      ctx.translate(point.x, point.y);
      ctx.rotate(point.angle);
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(-4, -5);
      ctx.lineTo(-4, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  drawSpawnPortal(game) {
    const ctx = this.ctx;
    const point = game.path.getPointAt(Math.min(92, game.path.totalLength - 4));
    const x = point.x;
    const y = point.y;
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 2.2);

    const glow = ctx.createRadialGradient(x, y, 4, x, y, 58);
    glow.addColorStop(0, "rgba(226, 87, 106, 0.3)");
    glow.addColorStop(1, "rgba(226, 87, 106, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 70, y - 70, 140, 140);

    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = "rgba(226, 87, 106, 0.6)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 27, 0, TAU);
    ctx.stroke();

    ctx.rotate(this.time * 0.8);
    ctx.setLineDash([10, 9]);
    ctx.strokeStyle = "rgba(255, 107, 127, 0.72)";
    ctx.beginPath();
    ctx.arc(0, 0, 33 + pulse * 2, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.rotate(-this.time * 1.6);
    ctx.strokeStyle = "rgba(255, 176, 188, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 1.35);
    ctx.stroke();

    const inner = ctx.createRadialGradient(0, 0, 1, 0, 0, 21);
    inner.addColorStop(0, "rgba(255, 224, 230, 0.85)");
    inner.addColorStop(0.4, "rgba(226, 87, 106, 0.5)");
    inner.addColorStop(1, "rgba(226, 40, 70, 0)");
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.arc(0, 0, 21 + pulse * 3, 0, TAU);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = "rgba(255, 150, 165, 0.68)";
    ctx.font = '600 10px "Consolas", monospace';
    ctx.textAlign = "center";
    ctx.fillText("SPAWN", x, y + 52);
    ctx.restore();
  }

  // ================================================================= build pads
  drawBuildSlots(game) {
    const ctx = this.ctx;
    const occupied = new Set(game.towers.map((tower) => tower.slotIndex));
    const selecting = game.placementKind === "tower";

    game.map.buildSlots.forEach((slot, index) => {
      if (occupied.has(index)) return;

      const blocked = game.isSlotBlocked(index);
      const hovered = game.hoverSlotIndex === index;
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 2.4 + index);

      ctx.save();
      ctx.translate(slot.x, slot.y);

      if (selecting && !blocked) {
        ctx.strokeStyle = `rgba(79, 195, 224, ${0.1 + pulse * 0.12})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, 31 + pulse * 3, 0, TAU);
        ctx.stroke();
      }

      const fill = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
      if (blocked) {
        fill.addColorStop(0, hovered ? "rgba(110, 44, 44, 0.4)" : "rgba(70, 32, 34, 0.3)");
        fill.addColorStop(1, "rgba(10, 12, 16, 0.1)");
      } else {
        fill.addColorStop(0, hovered ? "rgba(58, 92, 110, 0.34)" : "rgba(34, 56, 70, 0.3)");
        fill.addColorStop(1, "rgba(8, 14, 20, 0.12)");
      }
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(0, 0, 25, 0, TAU);
      ctx.fill();

      // Hex platform.
      hexagonPath(ctx, 21);
      ctx.fillStyle = blocked
        ? hovered
          ? "rgba(62, 28, 32, 0.85)"
          : "rgba(42, 22, 26, 0.72)"
        : hovered
          ? "rgba(30, 52, 66, 0.85)"
          : "rgba(18, 30, 40, 0.72)";
      ctx.fill();
      ctx.strokeStyle = blocked
        ? hovered
          ? "rgba(226, 87, 106, 0.8)"
          : "rgba(226, 87, 106, 0.4)"
        : hovered
          ? "rgba(167, 227, 242, 0.85)"
          : "rgba(124, 158, 175, 0.42)";
      ctx.lineWidth = hovered ? 2 : 1.2;
      ctx.stroke();

      // Dashed outer guide.
      ctx.setLineDash([5, 7]);
      ctx.lineDashOffset = -this.time * 12;
      ctx.strokeStyle = blocked
        ? "rgba(226, 87, 106, 0.24)"
        : hovered
          ? "rgba(167, 227, 242, 0.5)"
          : "rgba(124, 158, 175, 0.2)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, 27, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);

      if (blocked) {
        // Hazard cross.
        ctx.strokeStyle = "rgba(255, 130, 145, 0.65)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-7, -7);
        ctx.lineTo(7, 7);
        ctx.moveTo(7, -7);
        ctx.lineTo(-7, 7);
        ctx.stroke();
        ctx.strokeStyle = "rgba(226, 87, 106, 0.28)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, TAU);
        ctx.stroke();
      } else if (!hovered) {
        // Center marker.
        ctx.strokeStyle = "rgba(167, 227, 242, 0.34)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.lineTo(4, 0);
        ctx.moveTo(0, -4);
        ctx.lineTo(0, 4);
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(167, 227, 242, 0.8)";
        ctx.beginPath();
        ctx.arc(0, 0, 2.5, 0, TAU);
        ctx.fill();
      }

      ctx.restore();
    });
  }

  drawResourcePads(game) {
    const ctx = this.ctx;
    const slots = game.map.resourceSlots ?? [];
    const occupied = new Set(game.generators.map((generator) => generator.slotIndex));
    const selecting = game.placementKind === "generator";

    slots.forEach((slot, index) => {
      if (occupied.has(index)) return;

      const hovered = game.hoverResourceIndex === index;
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 2.1 + index * 1.7);

      ctx.save();
      ctx.translate(slot.x, slot.y);

      if (selecting) {
        ctx.strokeStyle = `rgba(95, 211, 154, ${0.1 + pulse * 0.14})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, 29 + pulse * 3, 0, TAU);
        ctx.stroke();
      }

      diamondPath(ctx, 24);
      ctx.fillStyle = hovered ? "rgba(26, 54, 44, 0.85)" : "rgba(16, 34, 28, 0.72)";
      ctx.fill();
      ctx.strokeStyle = hovered ? "rgba(159, 240, 200, 0.85)" : "rgba(95, 211, 154, 0.4)";
      ctx.lineWidth = hovered ? 2 : 1.2;
      ctx.stroke();

      diamondPath(ctx, 15);
      ctx.strokeStyle = "rgba(95, 211, 154, 0.24)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Small resource stack symbol.
      ctx.strokeStyle = hovered ? "rgba(200, 255, 225, 0.9)" : "rgba(95, 211, 154, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-6, 5);
      ctx.lineTo(0, -6);
      ctx.lineTo(6, 5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-6, 5);
      ctx.lineTo(6, 5);
      ctx.stroke();

      ctx.restore();
    });
  }

  // ======================================================================= base
  drawBase(game) {
    const ctx = this.ctx;
    const base = game.base;
    const x = base.x;
    const y = base.y;
    const radius = base.radius;
    const shieldRadius = base.shieldRadius ?? radius + 18;
    const ratio = base.ratio;
    const pulse = 0.5 + 0.5 * Math.sin(base.pulse * 2.1);
    const danger = ratio < 0.3;
    const accent = danger ? COLORS.red : ratio < 0.6 ? COLORS.orange : COLORS.cyan;

    // Floor glow.
    const glow = ctx.createRadialGradient(x, y, 8, x, y, shieldRadius + 60);
    glow.addColorStop(0, danger ? "rgba(226, 87, 106, 0.24)" : "rgba(79, 195, 224, 0.16)");
    glow.addColorStop(1, "rgba(30, 120, 160, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - shieldRadius - 70, y - shieldRadius - 70, (shieldRadius + 70) * 2, (shieldRadius + 70) * 2);

    ctx.save();
    ctx.translate(x, y);

    // Orbiting shield segments.
    ctx.rotate(this.time * 0.22);
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      const start = (TAU / 3) * i;
      ctx.strokeStyle = i === 0 ? "rgba(79, 195, 224, 0.42)" : "rgba(124, 158, 175, 0.22)";
      ctx.beginPath();
      ctx.arc(0, 0, shieldRadius, start, start + 0.9);
      ctx.stroke();
    }
    ctx.rotate(-this.time * 0.62);
    ctx.setLineDash([3, 10]);
    ctx.strokeStyle = "rgba(79, 195, 224, 0.2)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, shieldRadius + 9, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);

    // Shield dome.
    const shield = ctx.createRadialGradient(0, 0, radius * 0.4, 0, 0, shieldRadius);
    shield.addColorStop(0, "rgba(40, 110, 140, 0)");
    shield.addColorStop(0.78, danger ? "rgba(226, 87, 106, 0.05)" : "rgba(79, 195, 224, 0.05)");
    shield.addColorStop(1, danger ? "rgba(226, 87, 106, 0.18)" : "rgba(79, 195, 224, 0.13)");
    ctx.fillStyle = shield;
    ctx.beginPath();
    ctx.arc(0, 0, shieldRadius - 3 + pulse * 2, 0, TAU);
    ctx.fill();

    // Core plate.
    hexagonPath(ctx, radius);
    const plate = ctx.createLinearGradient(0, -radius, 0, radius);
    plate.addColorStop(0, "#243642");
    plate.addColorStop(1, "#0b1218");
    ctx.fillStyle = plate;
    ctx.fill();
    ctx.strokeStyle = danger ? "rgba(226, 87, 106, 0.85)" : "rgba(79, 195, 224, 0.6)";
    ctx.lineWidth = 2;
    ctx.stroke();

    hexagonPath(ctx, radius - 8);
    ctx.strokeStyle = "rgba(124, 158, 175, 0.25)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Energy core.
    const coreRadius = radius * 0.36 + pulse * 2;
    const core = ctx.createRadialGradient(0, 0, 1, 0, 0, coreRadius + 10);
    core.addColorStop(0, "#f4fbff");
    if (danger) {
      core.addColorStop(0.35, "#ff9aaa");
      core.addColorStop(1, "rgba(226, 60, 90, 0)");
    } else {
      core.addColorStop(0.3, "#a7e3f2");
      core.addColorStop(1, "rgba(79, 195, 224, 0)");
    }
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, coreRadius + 10, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.rotate(-this.time * 0.9);
    ctx.strokeStyle = danger ? "rgba(255, 176, 188, 0.8)" : "rgba(220, 245, 255, 0.75)";
    ctx.lineWidth = 1.5;
    hexagonPath(ctx, radius * 0.22);
    ctx.stroke();
    ctx.restore();

    // Health ring.
    const ringRadius = radius + 7;
    ctx.strokeStyle = "rgba(8, 12, 16, 0.9)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, ringRadius, 0, TAU);
    ctx.stroke();

    ctx.strokeStyle = danger ? COLORS.red : ratio < 0.6 ? COLORS.orange : COLORS.green;
    ctx.lineWidth = 3.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, 0, ringRadius, -Math.PI / 2, -Math.PI / 2 + TAU * ratio);
    ctx.stroke();
    ctx.lineCap = "butt";

    if (base.flash > 0) {
      ctx.globalAlpha = base.flash * 0.45;
      ctx.fillStyle = "#e2374f";
      ctx.beginPath();
      ctx.arc(0, 0, radius + 9, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.restore();

    // Label.
    ctx.save();
    ctx.fillStyle = "rgba(170, 195, 210, 0.6)";
    ctx.font = '600 10px "Consolas", monospace';
    ctx.textAlign = "center";
    ctx.fillText("CORE", x, y + radius + 29);
    ctx.fillStyle = danger ? "#ff9aaa" : accent;
    ctx.font = '700 11px "Consolas", monospace';
    ctx.fillText(`${Math.ceil(base.health)} HP`, x, y + radius + 43);
    ctx.restore();
  }

  // ================================================================= generators
  drawGeneratorShape(generator, alpha = 1) {
    const ctx = this.ctx;
    const config = GAME_CONFIG.generators[generator.type];
    const level = generator.level ?? 1;
    const color = config.color;
    const accent = config.accent;
    const scaleIn =
      generator.buildAnim !== undefined ? easeOutCubic(clamp(generator.buildAnim, 0, 1)) : 1;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.scale(scaleIn, scaleIn);

    // Platform.
    ctx.fillStyle = "rgba(9, 15, 18, 0.96)";
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "rgba(124, 158, 175, 0.32)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Level ring.
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha * (0.28 + level * 0.16);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 24.5, 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = alpha;

    // Level pips.
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(-8 + i * 8, 18.5, 1.8, 0, TAU);
      ctx.fillStyle = i < level ? color : "rgba(124, 158, 175, 0.22)";
      ctx.fill();
    }

    // Income progress arc.
    const progress = clamp(generator.progress ?? 0, 0, 1);
    ctx.strokeStyle = "rgba(124, 158, 175, 0.16)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 27, -Math.PI / 2, Math.PI * 1.5);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 27, -Math.PI / 2, -Math.PI / 2 + TAU * progress);
    ctx.stroke();

    const pulse = 0.5 + 0.5 * Math.sin((generator.pulse ?? 0) * 2.2);

    if (generator.type === "extractor") {
      // Stacked extraction canisters.
      roundedRect(ctx, -12, -16, 24, 9, 2.5);
      ctx.fillStyle = "#1a2a22";
      ctx.fill();
      ctx.strokeStyle = "rgba(95, 211, 154, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      for (let i = 0; i < 3; i += 1) {
        roundedRect(ctx, -10, -13 + i * 6, 20, 4.4, 1.8);
        ctx.fillStyle = `rgba(95, 211, 154, ${0.16 + i * 0.05})`;
        ctx.fill();
        ctx.strokeStyle = "rgba(95, 211, 154, 0.34)";
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }

      roundedRect(ctx, -7, -19, 14, 4, 1.8);
      ctx.fillStyle = "rgba(159, 240, 200, 0.35)";
      ctx.fill();

      // Side tanks for level 2+.
      if (level >= 2) {
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(side * 15, 2, 4, 0, TAU);
          ctx.fillStyle = "#16241e";
          ctx.fill();
          ctx.strokeStyle = "rgba(95, 211, 154, 0.45)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Level 3 antenna.
      if (level >= 3) {
        ctx.strokeStyle = "rgba(159, 240, 200, 0.7)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -19);
        ctx.lineTo(0, -26);
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(0, -27, 2, 0, TAU);
        ctx.fill();
      }

      // Core light.
      ctx.fillStyle = accent;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 10 + pulse * 6;
      ctx.beginPath();
      ctx.arc(0, 3, 3.4 + pulse * 0.8, 0, TAU);
      ctx.fill();
      ctx.shadowBlur = 0;
    } else {
      // Reactor core.
      hexagonPath(ctx, 14);
      const body = ctx.createLinearGradient(0, -14, 0, 14);
      body.addColorStop(0, "#172a33");
      body.addColorStop(1, "#0b1419");
      ctx.fillStyle = body;
      ctx.fill();
      ctx.strokeStyle = "rgba(79, 195, 224, 0.65)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      hexagonPath(ctx, 9);
      ctx.strokeStyle = "rgba(79, 195, 224, 0.28)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Inner orbit.
      ctx.save();
      ctx.rotate(this.time * (level >= 3 ? 1.5 : 0.8));
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = "rgba(167, 227, 242, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, 18 + (level >= 2 ? 2 : 0), 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Level 3 prongs.
      if (level >= 3) {
        ctx.strokeStyle = "rgba(79, 195, 224, 0.6)";
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 6; i += 1) {
          const angle = -Math.PI / 2 + (TAU / 6) * i;
          ctx.beginPath();
          ctx.moveTo(Math.cos(angle) * 15, Math.sin(angle) * 15);
          ctx.lineTo(Math.cos(angle) * 21, Math.sin(angle) * 21);
          ctx.stroke();
        }
      }

      // Core orb.
      const orb = ctx.createRadialGradient(0, 0, 1, 0, 0, 8);
      orb.addColorStop(0, "#ffffff");
      orb.addColorStop(0.4, accent);
      orb.addColorStop(1, "rgba(79, 195, 224, 0)");
      ctx.fillStyle = orb;
      ctx.beginPath();
      ctx.arc(0, 0, 8 + pulse * 1.4, 0, TAU);
      ctx.fill();
    }

    if ((generator.flash ?? 0) > 0.05) {
      ctx.globalAlpha = alpha * generator.flash * 0.6;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 29 + (1 - generator.flash) * 16, 0, TAU);
      ctx.stroke();
      ctx.globalAlpha = alpha;
    }

    ctx.restore();
  }

  drawGenerators(game) {
    const ctx = this.ctx;
    for (const generator of game.generators) {
      ctx.save();
      ctx.translate(generator.x, generator.y);

      // Ground glow while the wave is active.
      if (game.waveActive) {
        const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 42);
        glow.addColorStop(0, `${generator.config.color}22`);
        glow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 42, 0, TAU);
        ctx.fill();
      }

      this.drawGeneratorShape(generator);

      if (generator.upgradeAnim > 0) {
        ctx.globalAlpha = generator.upgradeAnim * 0.8;
        ctx.strokeStyle = generator.config.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 30 + (1 - generator.upgradeAnim) * 22, 0, TAU);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    }
  }

  // ===================================================================== towers
  drawTurretHead(color, radius = 11.5) {
    const ctx = this.ctx;
    const head = ctx.createRadialGradient(-3, -4, 1, 0, 0, radius);
    head.addColorStop(0, "#465965");
    head.addColorStop(1, "#0b1319");
    ctx.fillStyle = head;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, 2.8, 0, TAU);
    ctx.fill();
  }

  drawTowerShape(tower, alpha = 1) {
    const ctx = this.ctx;
    const config = GAME_CONFIG.towers[tower.type];
    if (!config) return;
    const level = tower.level ?? 1;
    const color = config.color;
    const accent = config.accent;
    const scaleIn =
      tower.buildAnim !== undefined ? easeOutCubic(clamp(tower.buildAnim, 0, 1)) : 1;
    const recoil = (tower.recoil ?? 0) * 4;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.scale(scaleIn, scaleIn);

    // Platform.
    ctx.fillStyle = "rgba(9, 14, 18, 0.96)";
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "rgba(124, 158, 175, 0.34)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Level ring grows brighter with each level.
    ctx.strokeStyle = level >= 3 ? accent : color;
    ctx.globalAlpha = alpha * (0.24 + level * 0.17);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 25.5, 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = alpha;

    hexagonPath(ctx, 16.5);
    ctx.fillStyle = "rgba(18, 28, 36, 0.72)";
    ctx.fill();
    ctx.strokeStyle = "rgba(124, 158, 175, 0.22)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Level pips.
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(-8 + i * 8, 18.5, 1.8, 0, TAU);
      ctx.fillStyle = i < level ? color : "rgba(124, 158, 175, 0.22)";
      ctx.fill();
    }

    // Rotating turret assembly.
    ctx.rotate(tower.angle ?? -Math.PI / 2);
    ctx.translate(-recoil, 0);

    if (tower.type === "assault") {
      roundedRect(ctx, -7, -6, 17, 12, 3.5);
      ctx.fillStyle = "#1c2833";
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.3;
      ctx.stroke();

      roundedRect(ctx, 7, -2.8, 20 + level * 2, 5.6, 2.4);
      ctx.fillStyle = "#26333e";
      ctx.fill();
      ctx.strokeStyle = "rgba(167, 227, 242, 0.55)";
      ctx.lineWidth = 1;
      ctx.stroke();

      if (level >= 2) {
        for (const side of [-1, 1]) {
          roundedRect(ctx, -5, side * 6.4 - 1.6, 10, 3.2, 1.6);
          ctx.fillStyle = "rgba(79, 195, 224, 0.26)";
          ctx.fill();
          ctx.strokeStyle = "rgba(79, 195, 224, 0.55)";
          ctx.stroke();
        }
      }
      if (level >= 3) {
        roundedRect(ctx, 9, 2.6, 17, 3.4, 1.7);
        ctx.fillStyle = "rgba(79, 195, 224, 0.3)";
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1;
        ctx.stroke();
        for (const x of [16, 21]) {
          ctx.strokeStyle = accent;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(x, 0, 3.6, 0, TAU);
          ctx.stroke();
        }
      }
    } else if (tower.type === "rapid") {
      roundedRect(ctx, -7, -8, 15, 16, 4);
      ctx.fillStyle = "#182a25";
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.3;
      ctx.stroke();

      const barrels = level >= 3 ? [-6.2, -2.2, 2.2, 6.2] : [-3.6, 3.6];
      const barrelLength = level >= 2 ? 25 : 22;
      for (const y of barrels) {
        roundedRect(ctx, 5, y - 1.5, barrelLength, 3, 1.5);
        ctx.fillStyle = "#22342e";
        ctx.fill();
        ctx.strokeStyle = "rgba(95, 211, 154, 0.6)";
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }

      if (level >= 2) {
        ctx.beginPath();
        ctx.arc(-2, 0, 5, 0, TAU);
        ctx.fillStyle = "rgba(95, 211, 154, 0.24)";
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      if (level >= 3) {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(9, 0, 6.4, 0, TAU);
        ctx.stroke();
      }
    } else if (tower.type === "heavy") {
      roundedRect(ctx, -9, -9, 17, 18, 4);
      ctx.fillStyle = "#2a2721";
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      roundedRect(ctx, 3, -5.4, 28 + level * 2, 10.8, 4);
      ctx.fillStyle = "#33302a";
      ctx.fill();
      ctx.strokeStyle = "rgba(224, 163, 62, 0.75)";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      roundedRect(ctx, 29 + level * 2, -7, 6, 14, 2);
      ctx.fillStyle = "rgba(224, 163, 62, 0.4)";
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      if (level >= 2) {
        for (const side of [-1, 1]) {
          roundedRect(ctx, -6, side * 11 - 2, 12, 4, 2);
          ctx.fillStyle = "rgba(224, 163, 62, 0.22)";
          ctx.fill();
          ctx.strokeStyle = "rgba(224, 163, 62, 0.5)";
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }
      if (level >= 3) {
        for (const side of [-1, 1]) {
          roundedRect(ctx, 8, side * 7 - 1.8, 18, 3.6, 1.8);
          ctx.fillStyle = "rgba(224, 163, 62, 0.32)";
          ctx.fill();
          ctx.strokeStyle = accent;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }
    } else if (tower.type === "slow") {
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, TAU);
      ctx.fillStyle = "#172532";
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Emitter rings.
      const rings = level + 1;
      for (let i = 0; i < rings; i += 1) {
        ctx.beginPath();
        ctx.arc(8 + i * 4, 0, 6 - i * 0.9, 0, TAU);
        ctx.strokeStyle = i % 2 === 0 ? accent : color;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      // Prongs.
      ctx.strokeStyle = "rgba(216, 236, 255, 0.7)";
      ctx.lineWidth = 1.3;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(-3, side * 6);
        ctx.lineTo(4, side * 11);
        ctx.stroke();
      }

      if (level >= 2) {
        for (const side of [-1, 1]) {
          ctx.fillStyle = "rgba(127, 184, 232, 0.5)";
          ctx.beginPath();
          ctx.arc(-4, side * 11, 2.6, 0, TAU);
          ctx.fill();
        }
      }
      if (level >= 3) {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(10, 0, 11, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([3, 5]);
        ctx.strokeStyle = "rgba(167, 227, 242, 0.6)";
        ctx.beginPath();
        ctx.arc(10, 0, 14, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    } else if (tower.type === "splash") {
      roundedRect(ctx, -8, -8, 18, 16, 4);
      ctx.fillStyle = "#2b241e";
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      roundedRect(ctx, 6, -6, 21 + level * 2, 12, 5);
      ctx.fillStyle = "#3a2d23";
      ctx.fill();
      ctx.strokeStyle = "rgba(226, 137, 74, 0.75)";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(27 + level * 2, 0, 5, 0, TAU);
      ctx.fillStyle = "#16100c";
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      if (level >= 2) {
        roundedRect(ctx, 8, 5, 18, 4, 2);
        ctx.fillStyle = "rgba(226, 137, 74, 0.26)";
        ctx.fill();
        ctx.strokeStyle = "rgba(226, 137, 74, 0.55)";
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
      if (level >= 3) {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.2;
        for (const x of [14, 19, 24]) {
          ctx.beginPath();
          ctx.arc(x, 0, 7, -0.7, 0.7);
          ctx.stroke();
        }
      }
    }

    this.drawTurretHead(color, level >= 3 ? 12.5 : level >= 2 ? 12 : 11);

    // Muzzle flash.
    if ((tower.flash ?? 0) > 0.05) {
      const barrelLength = towerBarrelLength(tower.type, level);
      const flash = tower.flash;
      ctx.globalCompositeOperation = "lighter";
      const muzzle = ctx.createRadialGradient(barrelLength, 0, 0, barrelLength, 0, 16 * flash);
      muzzle.addColorStop(0, `rgba(255, 255, 255, ${0.85 * flash})`);
      muzzle.addColorStop(0.4, accent);
      muzzle.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.globalAlpha = alpha * flash;
      ctx.fillStyle = muzzle;
      ctx.beginPath();
      ctx.arc(barrelLength, 0, 16 * flash, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = alpha;
    }

    ctx.restore();
  }

  drawTowers(game) {
    const ctx = this.ctx;
    for (const tower of game.towers) {
      ctx.save();
      ctx.translate(tower.x, tower.y);
      this.drawTowerShape(tower);

      if (tower.upgradeAnim > 0) {
        ctx.globalAlpha = tower.upgradeAnim * 0.8;
        ctx.strokeStyle = GAME_CONFIG.towers[tower.type].color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 30 + (1 - tower.upgradeAnim) * 22, 0, TAU);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    }
  }

  drawRangeCircle(x, y, radius, color, strength = 0.35) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);

    const fill = ctx.createRadialGradient(0, 0, radius * 0.4, 0, 0, radius);
    fill.addColorStop(0, "rgba(79, 195, 224, 0.015)");
    fill.addColorStop(1, "rgba(79, 195, 224, 0.05)");
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.fill();

    ctx.setLineDash([6, 9]);
    ctx.lineDashOffset = -this.time * 18;
    ctx.strokeStyle = color;
    ctx.globalAlpha = strength;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // ================================================================ projectiles
  drawProjectiles(game) {
    const ctx = this.ctx;
    for (const projectile of game.projectiles) {
      const color = projectile.color;

      // Trail.
      if (projectile.trail.length > 1) {
        ctx.save();
        ctx.lineCap = "round";
        for (let i = 1; i < projectile.trail.length; i += 1) {
          const from = projectile.trail[i - 1];
          const to = projectile.trail[i];
          ctx.globalAlpha = (i / projectile.trail.length) * 0.4;
          ctx.strokeStyle = color;
          ctx.lineWidth = projectile.radius * (0.5 + i / projectile.trail.length);
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.lineTo(to.x, to.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const glowRadius = projectile.radius * 3.2;
      const glow = ctx.createRadialGradient(
        projectile.x,
        projectile.y,
        0,
        projectile.x,
        projectile.y,
        glowRadius
      );
      glow.addColorStop(0, "rgba(255, 255, 255, 0.9)");
      glow.addColorStop(0.3, color);
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(projectile.x, projectile.y, glowRadius, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  // ==================================================================== enemies
  drawEnemies(game) {
    const ctx = this.ctx;
    for (const enemy of game.enemies) {
      if (!enemy.alive) continue;
      const config = enemy.config;
      const spawnScale = easeOutCubic(clamp(enemy.spawnFade, 0, 1));
      const bob = Math.sin(enemy.anim) * (enemy.type === "heavy" ? 1 : 1.6);

      // Ground shadow.
      ctx.save();
      ctx.globalAlpha = 0.35 * spawnScale;
      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.ellipse(enemy.x, enemy.y + enemy.radius * 0.85, enemy.radius * 0.95, enemy.radius * 0.34, 0, 0, TAU);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(enemy.x, enemy.y + bob);
      ctx.rotate(enemy.angle);
      ctx.scale(spawnScale, spawnScale);

      if (enemy.type === "basic") {
        const legPhase = Math.sin(enemy.anim * 1.4) * 2.2;

        // Legs.
        ctx.strokeStyle = "rgba(226, 120, 130, 0.68)";
        ctx.lineWidth = 1.4;
        for (let i = -1; i <= 1; i += 1) {
          ctx.beginPath();
          ctx.moveTo(-4 + i * 5, i * 5);
          ctx.lineTo(-11 + i * 5 + (i === 0 ? legPhase : -legPhase), i * 9);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-4 + i * 5, -i * 5);
          ctx.lineTo(-11 + i * 5 + (i === 0 ? -legPhase : legPhase), -i * 9);
          ctx.stroke();
        }

        // Body.
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(5, -9);
        ctx.lineTo(-8, -8);
        ctx.lineTo(-14, 0);
        ctx.lineTo(-8, 8);
        ctx.lineTo(5, 9);
        ctx.closePath();
        ctx.fillStyle = "#3a141a";
        ctx.fill();
        ctx.strokeStyle = config.color;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Armor stripe.
        ctx.strokeStyle = "rgba(255, 170, 160, 0.3)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-6, -6.5);
        ctx.lineTo(4, -6.5);
        ctx.moveTo(-6, 6.5);
        ctx.lineTo(4, 6.5);
        ctx.stroke();

        // Core + eye.
        ctx.fillStyle = config.glow;
        ctx.shadowColor = config.glow;
        ctx.shadowBlur = 9;
        ctx.beginPath();
        ctx.arc(1, 0, 4.4, 0, TAU);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#ffecef";
        ctx.beginPath();
        ctx.arc(10, 0, 1.7, 0, TAU);
        ctx.fill();
      } else if (enemy.type === "fast") {
        // Engine trails.
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 2; i += 1) {
          const length = 12 + Math.random() * 10;
          const alpha = 0.16 + Math.random() * 0.18;
          const gradient = ctx.createLinearGradient(-8 - length, 0, -8, 0);
          gradient.addColorStop(0, "rgba(226, 45, 90, 0)");
          gradient.addColorStop(1, `rgba(255, 120, 150, ${alpha})`);
          ctx.strokeStyle = gradient;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(-8 - length, i === 0 ? -2.6 : 2.6);
          ctx.lineTo(-8, i === 0 ? -2.6 : 2.6);
          ctx.stroke();
        }
        ctx.globalCompositeOperation = "source-over";

        // Wings.
        ctx.fillStyle = "rgba(226, 45, 90, 0.2)";
        ctx.beginPath();
        ctx.moveTo(0, -3);
        ctx.lineTo(-8, -11);
        ctx.lineTo(-13, -2);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, 3);
        ctx.lineTo(-8, 11);
        ctx.lineTo(-13, 2);
        ctx.closePath();
        ctx.fill();

        // Body.
        ctx.beginPath();
        ctx.moveTo(14, 0);
        ctx.lineTo(1, -6.5);
        ctx.lineTo(-10, 0);
        ctx.lineTo(1, 6.5);
        ctx.closePath();
        ctx.fillStyle = "#3d1224";
        ctx.fill();
        ctx.strokeStyle = config.color;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.fillStyle = "#ffe0e8";
        ctx.shadowColor = config.glow;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(3, 0, 2.6, 0, TAU);
        ctx.fill();
        ctx.shadowBlur = 0;
      } else {
        // Heavy brute.
        const platePhase = Math.sin(enemy.anim * 0.8) * 0.6;

        ctx.beginPath();
        for (let i = 0; i < 6; i += 1) {
          const angle = -Math.PI / 2 + (TAU / 6) * i;
          const radius = i % 2 === 0 ? 21 : 18;
          const px = Math.cos(angle) * radius;
          const py = Math.sin(angle) * radius;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = "#332016";
        ctx.fill();
        ctx.strokeStyle = config.color;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Armor plates.
        ctx.strokeStyle = "rgba(255, 200, 150, 0.28)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-6, -16);
        ctx.lineTo(-6, 16);
        ctx.moveTo(2, -14);
        ctx.lineTo(2, 14);
        ctx.stroke();

        // Side pods.
        ctx.fillStyle = "rgba(226, 137, 74, 0.26)";
        ctx.beginPath();
        ctx.arc(-6, -17 + platePhase, 3.6, 0, TAU);
        ctx.arc(-6, 17 - platePhase, 3.6, 0, TAU);
        ctx.fill();

        // Core.
        ctx.fillStyle = config.glow;
        ctx.shadowColor = config.glow;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(7, 0, 5, 0, TAU);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#2a1006";
        ctx.beginPath();
        ctx.arc(7, 0, 2.2, 0, TAU);
        ctx.fill();

        // Front shield.
        ctx.strokeStyle = "rgba(255, 190, 130, 0.5)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 18, -0.7, 0.7);
        ctx.stroke();
      }

      // Hit flash.
      if (enemy.hitFlash > 0) {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = enemy.hitFlash * 0.4;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(0, 0, enemy.radius * 1.15, 0, TAU);
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
      }

      ctx.restore();

      // Slow feedback: icy ring and shards in world space.
      if (enemy.slowActive) {
        ctx.save();
        const radius = enemy.radius + 5;
        ctx.strokeStyle = "rgba(167, 227, 242, 0.65)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([3, 4]);
        ctx.lineDashOffset = this.time * 14;
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, radius, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "rgba(216, 240, 255, 0.7)";
        for (let i = 0; i < 3; i += 1) {
          const angle = this.time * 1.4 + (TAU / 3) * i;
          ctx.beginPath();
          ctx.arc(
            enemy.x + Math.cos(angle) * radius,
            enemy.y + Math.sin(angle) * radius,
            1.5,
            0,
            TAU
          );
          ctx.fill();
        }
        ctx.restore();
      }

      this.drawEnemyHealthBar(enemy);
    }
  }

  drawEnemyHealthBar(enemy) {
    const ctx = this.ctx;
    const width = enemy.type === "heavy" ? 40 : enemy.type === "fast" ? 26 : 32;
    const height = 4;
    const x = enemy.x - width / 2;
    const y = enemy.y - enemy.radius - 11;
    const ratio = enemy.hpRatio;

    ctx.save();
    ctx.globalAlpha = Math.min(1, enemy.spawnFade);

    roundedRect(ctx, x - 1, y - 1, width + 2, height + 2, 3);
    ctx.fillStyle = "rgba(4, 8, 12, 0.78)";
    ctx.fill();

    if (ratio > 0) {
      roundedRect(ctx, x, y, Math.max(2, width * ratio), height, 2);
      ctx.fillStyle = healthColor(ratio);
      ctx.fill();
    }

    ctx.strokeStyle = "rgba(180, 205, 225, 0.18)";
    ctx.lineWidth = 0.8;
    roundedRect(ctx, x - 1, y - 1, width + 2, height + 2, 3);
    ctx.stroke();

    ctx.restore();
  }

  // ================================================================ interaction
  drawSelectionRing(x, y, radius, color) {
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  drawInteraction(game) {
    const ctx = this.ctx;
    const selected = game.selectedTower;
    const hovered = game.hoveredTower;
    const selectedGenerator = game.selectedGenerator;
    const hoveredGenerator = game.hoveredGenerator;

    if (selected && selected !== hovered) {
      this.drawRangeCircle(selected.x, selected.y, selected.range, "rgba(167, 227, 242, 0.72)", 0.52);
      this.drawSelectionRing(selected.x, selected.y, 30, "rgba(167, 227, 242, 0.8)");
    }

    if (hovered && hovered !== selected) {
      this.drawRangeCircle(hovered.x, hovered.y, hovered.range, "rgba(167, 227, 242, 0.5)", 0.36);
    }

    if (selectedGenerator) {
      this.drawSelectionRing(
        selectedGenerator.x,
        selectedGenerator.y,
        31,
        "rgba(159, 240, 200, 0.8)"
      );
    } else if (hoveredGenerator) {
      this.drawSelectionRing(
        hoveredGenerator.x,
        hoveredGenerator.y,
        29,
        "rgba(159, 240, 200, 0.5)"
      );
    }

    // Placement preview.
    if (game.placementKind === "tower" && game.hoverSlotIndex >= 0) {
      const slot = game.map.buildSlots[game.hoverSlotIndex];
      const occupied = game.getTowerAt(game.hoverSlotIndex);
      if (slot && !occupied) {
        const type = game.placementType;
        const config = GAME_CONFIG.towers[type];
        const blocked = game.isSlotBlocked(game.hoverSlotIndex);
        const affordable = game.economy.canAfford(game.getTowerCost(type));
        const color = blocked || !affordable ? COLORS.red : config.color;
        this.drawRangeCircle(slot.x, slot.y, config.levels[0].range, color, 0.5);

        ctx.save();
        ctx.translate(slot.x, slot.y);
        ctx.globalAlpha = 0.58;
        this.drawTowerShape(
          {
            type,
            level: 1,
            angle: -Math.PI / 2,
            flash: 0,
            recoil: 0,
            buildAnim: 1,
          },
          0.58
        );
        ctx.restore();

        this.drawSelectionRing(slot.x, slot.y, 30, color);
      }
    }

    if (game.placementKind === "generator" && game.hoverResourceIndex >= 0) {
      const slot = game.map.resourceSlots?.[game.hoverResourceIndex];
      const occupied = game.getGeneratorAt(game.hoverResourceIndex);
      if (slot && !occupied) {
        const type = game.placementType;
        const config = GAME_CONFIG.generators[type];
        const affordable = game.economy.canAfford(game.getGeneratorCost(type));
        const available = game.isGeneratorAvailable(type);
        const color = !affordable || !available ? COLORS.red : config.color;

        ctx.save();
        ctx.translate(slot.x, slot.y);
        ctx.globalAlpha = 0.58;
        this.drawGeneratorShape(
          {
            type,
            level: 1,
            progress: 0,
            pulse: this.time,
            buildAnim: 1,
          },
          0.58
        );
        ctx.restore();

        this.drawSelectionRing(slot.x, slot.y, 28, color);
      }
    }
  }

  drawFieldFrame() {
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = "rgba(124, 158, 175, 0.14)";
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, WORLD.width - 1, WORLD.height - 1);

    // Corner brackets.
    const length = 26;
    ctx.strokeStyle = "rgba(79, 195, 224, 0.26)";
    ctx.lineWidth = 2;
    const corners = [
      [1, 1, 1, 1],
      [WORLD.width - 1, 1, -1, 1],
      [1, WORLD.height - 1, 1, -1],
      [WORLD.width - 1, WORLD.height - 1, -1, -1],
    ];
    for (const [x, y, sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(x + sx * length, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + sy * length);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawScreenOverlays(game) {
    const ctx = this.ctx;
    const baseRatio = game.base.ratio;

    // Base damage flash.
    if (game.base.flash > 0.02) {
      const alpha = game.base.flash * 0.22;
      const gradient = ctx.createRadialGradient(
        this.cssWidth / 2,
        this.cssHeight / 2,
        Math.min(this.cssWidth, this.cssHeight) * 0.2,
        this.cssWidth / 2,
        this.cssHeight / 2,
        Math.max(this.cssWidth, this.cssHeight) * 0.7
      );
      gradient.addColorStop(0, "rgba(226, 40, 70, 0)");
      gradient.addColorStop(1, `rgba(226, 40, 70, ${alpha})`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, this.cssWidth, this.cssHeight);
    }

    // Low core warning.
    if (game.state === "playing" && baseRatio > 0 && baseRatio < 0.3) {
      const pulse = 0.5 + 0.5 * Math.sin(game.time * 4);
      const alpha = 0.05 + pulse * 0.08;
      const gradient = ctx.createRadialGradient(
        this.cssWidth / 2,
        this.cssHeight / 2,
        Math.min(this.cssWidth, this.cssHeight) * 0.3,
        this.cssWidth / 2,
        this.cssHeight / 2,
        Math.max(this.cssWidth, this.cssHeight) * 0.72
      );
      gradient.addColorStop(0, "rgba(226, 40, 70, 0)");
      gradient.addColorStop(1, `rgba(226, 40, 70, ${alpha})`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, this.cssWidth, this.cssHeight);
    }
  }
}
