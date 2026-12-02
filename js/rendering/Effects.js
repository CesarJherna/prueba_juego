import { randomRange } from "../utils/MathUtils.js";

const MAX_PARTICLES = 420;
const MAX_TEXTS = 24;

/** Particles, expanding rings, floating text and camera shake. */
export class Effects {
  constructor() {
    this.enabled = true;
    this.particles = [];
    this.rings = [];
    this.texts = [];
    this.shakeStrength = 0;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
  }

  reset() {
    this.particles.length = 0;
    this.rings.length = 0;
    this.texts.length = 0;
    this.shakeStrength = 0;
  }

  burst(x, y, options = {}) {
    if (!this.enabled) return;
    const {
      color = "#43d9ff",
      count = 8,
      speed = 120,
      size = 2.5,
      life = 0.45,
      gravity = 0,
      spread = Math.PI * 2,
      angle = 0,
    } = options;

    for (let i = 0; i < count; i += 1) {
      if (this.particles.length >= MAX_PARTICLES) this.particles.shift();
      const dir = angle + randomRange(-spread / 2, spread / 2);
      const velocity = randomRange(speed * 0.35, speed);
      this.particles.push({
        x,
        y,
        vx: Math.cos(dir) * velocity,
        vy: Math.sin(dir) * velocity,
        size: randomRange(size * 0.55, size),
        color,
        life: randomRange(life * 0.6, life),
        maxLife: life,
        gravity,
        drag: randomRange(0.86, 0.96),
      });
    }
  }

  ring(x, y, options = {}) {
    if (!this.enabled) return;
    const {
      color = "#43d9ff",
      startRadius = 4,
      endRadius = 40,
      life = 0.45,
      width = 2,
      fill = false,
    } = options;

    this.rings.push({
      x,
      y,
      radius: startRadius,
      startRadius,
      endRadius,
      life,
      maxLife: life,
      color,
      width,
      fill,
    });
  }

  text(x, y, text, options = {}) {
    if (!this.enabled) return;
    const { color = "#ffd166", life = 0.9, size = 15, vy = -42 } = options;
    if (this.texts.length >= MAX_TEXTS) this.texts.shift();
    this.texts.push({ x, y, text, color, life, maxLife: life, size, vy });
  }

  shake(amount) {
    if (!this.enabled) return;
    this.shakeStrength = Math.min(14, this.shakeStrength + amount);
  }

  getShakeOffset() {
    if (!this.enabled || this.shakeStrength <= 0.05) return { x: 0, y: 0 };
    return {
      x: randomRange(-this.shakeStrength, this.shakeStrength),
      y: randomRange(-this.shakeStrength, this.shakeStrength) * 0.7,
    };
  }

  update(dt) {
    this.shakeStrength *= Math.pow(0.0025, dt);
    if (this.shakeStrength < 0.05) this.shakeStrength = 0;

    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const particle = this.particles[i];
      particle.life -= dt;
      if (particle.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += particle.gravity * dt;
      const drag = Math.pow(particle.drag, dt * 60);
      particle.vx *= drag;
      particle.vy *= drag;
    }

    for (let i = this.rings.length - 1; i >= 0; i -= 1) {
      const ring = this.rings[i];
      ring.life -= dt;
      if (ring.life <= 0) {
        this.rings.splice(i, 1);
        continue;
      }
      const t = 1 - ring.life / ring.maxLife;
      ring.radius = ring.startRadius + (ring.endRadius - ring.startRadius) * (1 - Math.pow(1 - t, 3));
    }

    for (let i = this.texts.length - 1; i >= 0; i -= 1) {
      const text = this.texts[i];
      text.life -= dt;
      if (text.life <= 0) {
        this.texts.splice(i, 1);
        continue;
      }
      text.y += text.vy * dt;
    }
  }

  draw(ctx) {
    for (const ring of this.rings) {
      const alpha = Math.max(0, ring.life / ring.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = ring.width;
      if (ring.fill) {
        ctx.fillStyle = ring.color;
        ctx.globalAlpha = alpha * 0.18;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha;
      }
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const particle of this.particles) {
      const alpha = Math.max(0, Math.min(1, particle.life / particle.maxLife));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const text of this.texts) {
      const alpha = Math.max(0, Math.min(1, text.life / text.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = text.color;
      ctx.font = `700 ${text.size}px "Bahnschrift", "Segoe UI", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = text.color;
      ctx.shadowBlur = 8;
      ctx.fillText(text.text, text.x, text.y);
      ctx.restore();
    }
  }
}
