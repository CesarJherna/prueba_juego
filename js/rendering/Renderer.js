import { GAME_CONFIG } from "../config.js";
import { clamp, easeOutCubic, lerp, TAU } from "../utils/MathUtils.js";
import { Path } from "../utils/Path.js";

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

function healthColor(ratio) {
  if (ratio > 0.58) return "#57f0a5";
  if (ratio > 0.28) return "#ffd166";
  return "#ff5573";
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
    this.path = new Path(GAME_CONFIG.path);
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
      size: 0.8 + Math.random() * 1.8,
      phase: Math.random() * TAU,
      speed: 0.15 + Math.random() * 0.4,
      drift: 0.08 + Math.random() * 0.2,
      hue: index % 4 === 0 ? "#a06bff" : "#43d9ff",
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
    ctx.fillStyle = "#03070d";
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
    this.drawSpawnPortal();
    this.drawBuildSlots(game);
    this.drawBase(game);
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
    gradient.addColorStop(0, "#081625");
    gradient.addColorStop(0.55, "#050e19");
    gradient.addColorStop(1, "#030810");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);

    // Large atmospheric glows.
    const glowA = ctx.createRadialGradient(230, 150, 20, 230, 150, 460);
    glowA.addColorStop(0, "rgba(31, 122, 165, 0.16)");
    glowA.addColorStop(1, "rgba(31, 122, 165, 0)");
    ctx.fillStyle = glowA;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);

    const glowB = ctx.createRadialGradient(1030, 520, 20, 1030, 520, 430);
    glowB.addColorStop(0, "rgba(110, 70, 190, 0.13)");
    glowB.addColorStop(1, "rgba(110, 70, 190, 0)");
    ctx.fillStyle = glowB;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);

    // Grid.
    ctx.save();
    ctx.strokeStyle = "rgba(84, 158, 205, 0.055)";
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

    ctx.strokeStyle = "rgba(90, 185, 235, 0.05)";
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
    ctx.strokeStyle = "rgba(80, 170, 220, 0.1)";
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
      ctx.fillStyle = "rgba(90, 205, 255, 0.28)";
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
      const alpha = 0.14 + 0.22 * (0.5 + 0.5 * Math.sin(this.time * mote.speed * 2 + mote.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = mote.hue;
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
    vignette.addColorStop(1, "rgba(0, 0, 0, 0.55)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  }

  // ====================================================================== path
  drawPath(game) {
    const ctx = this.ctx;
    const points = GAME_CONFIG.path;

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

    // Wide ambient glow around the track.
    stroke(88, "rgba(38, 130, 175, 0.09)");
    ctx.shadowColor = "rgba(30, 140, 200, 0.35)";
    ctx.shadowBlur = 24;
    stroke(66, "rgba(18, 38, 60, 0.95)");
    ctx.shadowBlur = 0;

    // Track body + edges.
    stroke(58, "rgba(45, 82, 118, 0.9)");
    stroke(50, "#0a1524");
    stroke(2, "rgba(110, 210, 255, 0.14)");

    // Center energy line.
    stroke(2, "rgba(80, 205, 255, 0.35)", 1, [16, 22], -game.time * 34);
    stroke(1, "rgba(140, 230, 255, 0.5)", 1, [2, 60], -game.time * 34);

    // Flow chevrons showing direction.
    ctx.save();
    ctx.fillStyle = "rgba(100, 215, 255, 0.28)";
    const spacing = 170;
    const offset = (game.time * 36) % spacing;
    for (let distance = 60 + offset; distance < this.path.totalLength - 40; distance += spacing) {
      const point = this.path.getPointAt(distance);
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

  drawSpawnPortal() {
    const ctx = this.ctx;
    const x = 26;
    const y = 620;
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 2.2);

    const glow = ctx.createRadialGradient(x, y, 4, x, y, 58);
    glow.addColorStop(0, "rgba(255, 70, 110, 0.35)");
    glow.addColorStop(1, "rgba(255, 70, 110, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 70, y - 70, 140, 140);

    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = "rgba(255, 120, 150, 0.65)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, TAU);
    ctx.stroke();

    ctx.rotate(this.time * 0.8);
    ctx.setLineDash([10, 9]);
    ctx.strokeStyle = "rgba(255, 85, 115, 0.8)";
    ctx.beginPath();
    ctx.arc(0, 0, 34 + pulse * 2, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.rotate(-this.time * 1.6);
    ctx.strokeStyle = "rgba(255, 180, 200, 0.5)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 1.35);
    ctx.stroke();

    const inner = ctx.createRadialGradient(0, 0, 1, 0, 0, 22);
    inner.addColorStop(0, "rgba(255, 220, 230, 0.85)");
    inner.addColorStop(0.4, "rgba(255, 80, 120, 0.55)");
    inner.addColorStop(1, "rgba(255, 40, 90, 0)");
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.arc(0, 0, 22 + pulse * 3, 0, TAU);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = "rgba(255, 140, 165, 0.7)";
    ctx.font = '600 10px "Consolas", monospace';
    ctx.textAlign = "center";
    ctx.fillText("SPAWN", x, y + 52);
    ctx.restore();
  }

  // ================================================================= build pads
  drawBuildSlots(game) {
    const ctx = this.ctx;
    const occupied = new Set(game.towers.map((tower) => tower.slotIndex));
    const selecting = Boolean(game.placementType);

    GAME_CONFIG.buildSlots.forEach((slot, index) => {
      if (occupied.has(index)) return;

      const hovered = game.hoverSlotIndex === index;
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 2.4 + index);

      ctx.save();
      ctx.translate(slot.x, slot.y);

      if (selecting) {
        ctx.strokeStyle = `rgba(67, 217, 255, ${0.12 + pulse * 0.12})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, 31 + pulse * 3, 0, TAU);
        ctx.stroke();
      }

      const fill = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
      fill.addColorStop(0, hovered ? "rgba(60, 140, 190, 0.32)" : "rgba(28, 60, 88, 0.32)");
      fill.addColorStop(1, "rgba(8, 18, 30, 0.15)");
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(0, 0, 25, 0, TAU);
      ctx.fill();

      // Hex platform.
      hexagonPath(ctx, 21);
      ctx.fillStyle = hovered ? "rgba(22, 52, 78, 0.8)" : "rgba(13, 32, 50, 0.62)";
      ctx.fill();
      ctx.strokeStyle = hovered ? "rgba(120, 235, 255, 0.85)" : "rgba(90, 190, 235, 0.42)";
      ctx.lineWidth = hovered ? 2 : 1.2;
      ctx.stroke();

      // Dashed outer guide.
      ctx.setLineDash([5, 7]);
      ctx.lineDashOffset = -this.time * 12;
      ctx.strokeStyle = hovered ? "rgba(140, 240, 255, 0.5)" : "rgba(90, 180, 220, 0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, 27, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);

      // Center marker.
      if (!hovered) {
        ctx.strokeStyle = "rgba(120, 210, 245, 0.35)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.lineTo(4, 0);
        ctx.moveTo(0, -4);
        ctx.lineTo(0, 4);
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(150, 240, 255, 0.8)";
        ctx.beginPath();
        ctx.arc(0, 0, 2.5, 0, TAU);
        ctx.fill();
      }

      ctx.restore();
    });
  }

  // ======================================================================= base
  drawBase(game) {
    const ctx = this.ctx;
    const base = game.base;
    const { x, y, radius } = GAME_CONFIG.base;
    const ratio = base.ratio;
    const pulse = 0.5 + 0.5 * Math.sin(base.pulse * 2.1);
    const danger = ratio < 0.3;
    const accent = danger ? "#ff5573" : ratio < 0.6 ? "#ffb347" : "#43d9ff";

    // Floor glow.
    const glow = ctx.createRadialGradient(x, y, 8, x, y, 120);
    glow.addColorStop(0, danger ? "rgba(255, 60, 90, 0.28)" : "rgba(45, 180, 230, 0.22)");
    glow.addColorStop(1, "rgba(30, 140, 200, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 130, y - 130, 260, 260);

    ctx.save();
    ctx.translate(x, y);

    // Orbiting shield segments.
    ctx.rotate(this.time * 0.22);
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      const start = (TAU / 3) * i;
      ctx.strokeStyle = i === 0 ? "rgba(90, 220, 255, 0.5)" : "rgba(85, 170, 220, 0.25)";
      ctx.beginPath();
      ctx.arc(0, 0, 64, start, start + 0.9);
      ctx.stroke();
    }
    ctx.rotate(-this.time * 0.62);
    ctx.setLineDash([3, 10]);
    ctx.strokeStyle = "rgba(67, 217, 255, 0.25)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 73, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);

    // Shield dome.
    const shield = ctx.createRadialGradient(0, 0, 18, 0, 0, 58);
    shield.addColorStop(0, "rgba(40, 120, 170, 0)");
    shield.addColorStop(0.78, danger ? "rgba(255, 60, 90, 0.05)" : "rgba(60, 170, 220, 0.06)");
    shield.addColorStop(1, danger ? "rgba(255, 70, 100, 0.22)" : "rgba(80, 200, 255, 0.16)");
    ctx.fillStyle = shield;
    ctx.beginPath();
    ctx.arc(0, 0, 58 + pulse * 2, 0, TAU);
    ctx.fill();

    // Core plate.
    hexagonPath(ctx, radius);
    const plate = ctx.createLinearGradient(0, -radius, 0, radius);
    plate.addColorStop(0, "#16344e");
    plate.addColorStop(1, "#081420");
    ctx.fillStyle = plate;
    ctx.fill();
    ctx.strokeStyle = danger ? "rgba(255, 90, 120, 0.85)" : "rgba(110, 225, 255, 0.7)";
    ctx.lineWidth = 2;
    ctx.stroke();

    hexagonPath(ctx, radius - 8);
    ctx.strokeStyle = "rgba(90, 200, 240, 0.22)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Energy core.
    const coreRadius = 16 + pulse * 2;
    const core = ctx.createRadialGradient(0, 0, 1, 0, 0, coreRadius + 10);
    core.addColorStop(0, "#ffffff");
    if (danger) {
      core.addColorStop(0.35, "#ff8099");
      core.addColorStop(1, "rgba(255, 50, 90, 0)");
    } else {
      core.addColorStop(0.3, "#8fe8ff");
      core.addColorStop(1, "rgba(60, 190, 255, 0)");
    }
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, coreRadius + 10, 0, TAU);
    ctx.fill();

    ctx.save();
    ctx.rotate(-this.time * 0.9);
    ctx.strokeStyle = danger ? "rgba(255, 160, 180, 0.8)" : "rgba(200, 245, 255, 0.75)";
    ctx.lineWidth = 1.5;
    hexagonPath(ctx, 9);
    ctx.stroke();
    ctx.restore();

    // Health ring.
    ctx.strokeStyle = "rgba(10, 20, 30, 0.9)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 50, 0, TAU);
    ctx.stroke();

    ctx.strokeStyle = danger ? "#ff5573" : ratio < 0.6 ? "#ffb347" : "#57f0a5";
    ctx.lineWidth = 3.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, 0, 50, -Math.PI / 2, -Math.PI / 2 + TAU * ratio);
    ctx.stroke();
    ctx.lineCap = "butt";

    if (base.flash > 0) {
      ctx.globalAlpha = base.flash * 0.45;
      ctx.fillStyle = "#ff3c5e";
      ctx.beginPath();
      ctx.arc(0, 0, 52, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.restore();

    // Label.
    ctx.save();
    ctx.fillStyle = "rgba(170, 205, 230, 0.62)";
    ctx.font = '600 10px "Consolas", monospace';
    ctx.textAlign = "center";
    ctx.fillText("CORE", x, y + 86);
    ctx.fillStyle = danger ? "#ff8fa3" : "rgba(120, 220, 255, 0.8)";
    ctx.font = '700 11px "Consolas", monospace';
    ctx.fillText(`${Math.ceil(base.health)} HP`, x, y + 100);
    ctx.restore();
  }

  // ===================================================================== towers
  drawTowerShape(tower, alpha = 1) {
    const ctx = this.ctx;
    const config = GAME_CONFIG.towers[tower.type];
    const level = tower.level ?? 1;
    const color = config.color;
    const scaleIn = tower.buildAnim !== undefined ? easeOutCubic(clamp(tower.buildAnim, 0, 1)) : 1;
    const recoil = (tower.recoil ?? 0) * 4;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.scale(scaleIn, scaleIn);

    // Platform.
    ctx.fillStyle = "rgba(8, 18, 30, 0.95)";
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "rgba(90, 200, 245, 0.35)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = "rgba(90, 200, 245, 0.18)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);

    // Level pips.
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(-9 + i * 9, 19, 1.9, 0, TAU);
      ctx.fillStyle = i < level ? color : "rgba(100, 140, 170, 0.25)";
      ctx.fill();
    }

    // Rotating turret assembly.
    ctx.rotate(tower.angle ?? -Math.PI / 2);
    ctx.translate(-recoil, 0);

    if (tower.type === "basic") {
      ctx.fillStyle = "#102a3d";
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect
        ? ctx.roundRect(-2, -5, 26, 10, 3)
        : ctx.rect(-2, -5, 26, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(24, -3.4);
      ctx.lineTo(29, 0);
      ctx.lineTo(24, 3.4);
      ctx.closePath();
      ctx.fill();
    } else if (tower.type === "rapid") {
      ctx.fillStyle = "#33220d";
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.3;
      for (const offset of [-4.4, 4.4]) {
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(-2, offset - 2, 25, 4, 2) : ctx.rect(-2, offset - 2, 25, 4);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(24, -4.4, 1.8, 0, TAU);
      ctx.arc(24, 4.4, 1.8, 0, TAU);
      ctx.fill();
    } else {
      ctx.fillStyle = "#1d1430";
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-4, -8, 30, 16, 4);
      else ctx.rect(-4, -8, 30, 16);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "rgba(220, 200, 255, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(8, -8);
      ctx.lineTo(8, 8);
      ctx.moveTo(16, -8);
      ctx.lineTo(16, 8);
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(28, 0, 5.2, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#f2eaff";
      ctx.beginPath();
      ctx.arc(28, 0, 2, 0, TAU);
      ctx.fill();
    }

    // Turret head.
    const head = ctx.createRadialGradient(-2, -3, 1, 0, 0, 13);
    head.addColorStop(0, "#3a5a74");
    head.addColorStop(1, "#0a1724");
    ctx.fillStyle = head;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, TAU);
    ctx.fill();

    // Muzzle flash.
    if ((tower.flash ?? 0) > 0.05) {
      const barrelLength = tower.type === "heavy" ? 31 : tower.type === "rapid" ? 26 : 28;
      const flash = tower.flash;
      ctx.globalCompositeOperation = "lighter";
      const muzzle = ctx.createRadialGradient(barrelLength, 0, 0, barrelLength, 0, 16 * flash);
      muzzle.addColorStop(0, `rgba(255, 255, 255, ${0.85 * flash})`);
      muzzle.addColorStop(0.4, config.accent);
      muzzle.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.globalAlpha = flash;
      ctx.fillStyle = muzzle;
      ctx.beginPath();
      ctx.arc(barrelLength, 0, 16 * flash, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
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
    fill.addColorStop(0, "rgba(70, 200, 255, 0.015)");
    fill.addColorStop(1, "rgba(70, 200, 255, 0.05)");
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
          ctx.globalAlpha = (i / projectile.trail.length) * 0.45;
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
      const glowRadius = projectile.radius * 3.4;
      const glow = ctx.createRadialGradient(
        projectile.x,
        projectile.y,
        0,
        projectile.x,
        projectile.y,
        glowRadius
      );
      glow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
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
        ctx.strokeStyle = "rgba(255, 120, 120, 0.7)";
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
        ctx.fillStyle = "#3d1119";
        ctx.fill();
        ctx.strokeStyle = config.color;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Armor stripe.
        ctx.strokeStyle = "rgba(255, 170, 160, 0.35)";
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
        ctx.fillStyle = "#fff0f0";
        ctx.beginPath();
        ctx.arc(10, 0, 1.7, 0, TAU);
        ctx.fill();
      } else if (enemy.type === "fast") {
        // Engine trails.
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 2; i += 1) {
          const length = 12 + Math.random() * 10;
          const alpha = 0.18 + Math.random() * 0.2;
          const gradient = ctx.createLinearGradient(-8 - length, 0, -8, 0);
          gradient.addColorStop(0, "rgba(255, 45, 120, 0)");
          gradient.addColorStop(1, `rgba(255, 120, 175, ${alpha})`);
          ctx.strokeStyle = gradient;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(-8 - length, (i === 0 ? -2.6 : 2.6));
          ctx.lineTo(-8, (i === 0 ? -2.6 : 2.6));
          ctx.stroke();
        }
        ctx.globalCompositeOperation = "source-over";

        // Wings.
        ctx.fillStyle = "rgba(255, 45, 120, 0.22)";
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
        ctx.fillStyle = "#430f28";
        ctx.fill();
        ctx.strokeStyle = config.color;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.fillStyle = "#ffe0ee";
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
        ctx.fillStyle = "#3a1d10";
        ctx.fill();
        ctx.strokeStyle = config.color;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Armor plates.
        ctx.strokeStyle = "rgba(255, 200, 150, 0.3)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-6, -16);
        ctx.lineTo(-6, 16);
        ctx.moveTo(2, -14);
        ctx.lineTo(2, 14);
        ctx.stroke();

        // Side pods.
        ctx.fillStyle = "rgba(255, 138, 61, 0.28)";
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
        ctx.fillStyle = "#2a0f05";
        ctx.beginPath();
        ctx.arc(7, 0, 2.2, 0, TAU);
        ctx.fill();

        // Front shield.
        ctx.strokeStyle = "rgba(255, 190, 130, 0.55)";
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
    ctx.fillStyle = "rgba(2, 6, 12, 0.78)";
    ctx.fill();

    if (ratio > 0) {
      roundedRect(ctx, x, y, Math.max(2, width * ratio), height, 2);
      ctx.fillStyle = healthColor(ratio);
      ctx.fill();
    }

    ctx.strokeStyle = "rgba(180, 220, 255, 0.18)";
    ctx.lineWidth = 0.8;
    roundedRect(ctx, x - 1, y - 1, width + 2, height + 2, 3);
    ctx.stroke();

    ctx.restore();
  }

  // ================================================================ interaction
  drawInteraction(game) {
    const ctx = this.ctx;
    const selected = game.selectedTower;
    const hovered = game.hoveredTower;

    if (selected && selected !== hovered) {
      this.drawRangeCircle(selected.x, selected.y, selected.range, "rgba(120, 235, 255, 0.75)", 0.55);
      ctx.save();
      ctx.strokeStyle = "rgba(160, 245, 255, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(selected.x, selected.y, 30, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    if (hovered && hovered !== selected) {
      this.drawRangeCircle(hovered.x, hovered.y, hovered.range, "rgba(120, 235, 255, 0.55)", 0.4);
    }

    // Placement preview.
    if (game.placementType && game.hoverSlotIndex >= 0) {
      const slot = GAME_CONFIG.buildSlots[game.hoverSlotIndex];
      const occupied = game.getTowerAt(game.hoverSlotIndex);
      if (!occupied) {
        const type = game.placementType;
        const config = GAME_CONFIG.towers[type];
        const affordable = game.economy.canAfford(config.cost);
        const color = affordable ? config.color : "#ff5573";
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

        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(slot.x, slot.y, 30, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  drawFieldFrame() {
    const ctx = this.ctx;
    ctx.save();
    ctx.strokeStyle = "rgba(90, 190, 235, 0.14)";
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, WORLD.width - 1, WORLD.height - 1);

    // Corner brackets.
    const length = 26;
    ctx.strokeStyle = "rgba(90, 210, 255, 0.32)";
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
      gradient.addColorStop(0, "rgba(255, 30, 70, 0)");
      gradient.addColorStop(1, `rgba(255, 30, 70, ${alpha})`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, this.cssWidth, this.cssHeight);
    }

    // Low core warning.
    if (game.state === "playing" && baseRatio > 0 && baseRatio < 0.3) {
      const pulse = 0.5 + 0.5 * Math.sin(game.time * 4);
      const alpha = 0.06 + pulse * 0.09;
      const gradient = ctx.createRadialGradient(
        this.cssWidth / 2,
        this.cssHeight / 2,
        Math.min(this.cssWidth, this.cssHeight) * 0.3,
        this.cssWidth / 2,
        this.cssHeight / 2,
        Math.max(this.cssWidth, this.cssHeight) * 0.72
      );
      gradient.addColorStop(0, "rgba(255, 40, 80, 0)");
      gradient.addColorStop(1, `rgba(255, 40, 80, ${alpha})`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, this.cssWidth, this.cssHeight);
    }
  }
}
