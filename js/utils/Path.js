/** Immutable polyline helper used by enemies and hit detection. */
export class Path {
  constructor(points) {
    this.points = points;
    this.segments = [];
    this.totalLength = 0;

    for (let i = 0; i < points.length - 1; i += 1) {
      const from = points[i];
      const to = points[i + 1];
      const length = Math.hypot(to.x - from.x, to.y - from.y);
      this.segments.push({
        from,
        to,
        length,
        start: this.totalLength,
        angle: Math.atan2(to.y - from.y, to.x - from.x),
      });
      this.totalLength += length;
    }
  }

  /** Returns position and direction along the path at a given distance. */
  getPointAt(distance) {
    if (distance <= 0) {
      const first = this.segments[0];
      return { x: first.from.x, y: first.from.y, angle: first.angle };
    }
    if (distance >= this.totalLength) {
      const last = this.segments[this.segments.length - 1];
      return { x: last.to.x, y: last.to.y, angle: last.angle };
    }

    // Small segment count, linear scan is plenty.
    for (const segment of this.segments) {
      if (distance <= segment.start + segment.length) {
        const t = (distance - segment.start) / segment.length;
        return {
          x: segment.from.x + (segment.to.x - segment.from.x) * t,
          y: segment.from.y + (segment.to.y - segment.from.y) * t,
          angle: segment.angle,
        };
      }
    }

    const last = this.segments[this.segments.length - 1];
    return { x: last.to.x, y: last.to.y, angle: last.angle };
  }
}
