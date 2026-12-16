// Looking up a lift shaft: floor edges, light strips and cables in one-point perspective.
export function create(canvas, { mobile }) {
  const c = canvas.getContext('2d'); if (!c) throw new Error('no canvas');
  let W = 1, H = 1, D = 1, pos = 0, vel = 0, shown = 0, flick = 0, last = 0;
  const N = mobile ? 9 : 15;
  return {
    maxDpr: mobile ? 1 : 1.25,
    resize(w, h, d) { D = d; W = canvas.width = Math.round(w * d); H = canvas.height = Math.round(h * d); },
    note(d) { if (d.kind === 'lift') pos = d.pos; },
    tap() { flick = 1; },
    frame(t, i) {
      const dt = Math.min(0.05, t - last || 0.016); last = t;
      const before = shown; shown += (pos - shown) * (1 - Math.exp(-dt * 14)); vel = Math.abs(shown - before) / dt;
      flick *= Math.exp(-dt * 2.4);
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#141E46'; c.fillRect(0, 0, W, H);
      const vx = W * (0.5 - i.lx * 0.10), vy = H * (0.42 - i.ly * 0.12);
      const off = (shown * 5 + t * 0.05) % 1, frac = off < 0 ? off + 1 : off;
      const at = (z) => { const k = 1 / z; return [vx - W * 0.62 * k - (vx - W / 2) * k * 0.4, vy - H * 0.7 * k, vx + W * 0.62 * k - (vx - W / 2) * k * 0.4, vy + H * 0.7 * k]; };
      for (let n = N; n >= 0; n--) {
        const z = Math.max(0.52, 0.5 + (n + 1 - frac) * 0.42), r = at(z), r2 = at(z + 0.09), near = Math.min(1, 1.1 / z) * Math.min(1, (z - 0.5) * 3);
        c.globalAlpha = near * 0.85; c.fillStyle = '#26336B';
        c.beginPath(); c.rect(r[0], r[1], r[2] - r[0], r[3] - r[1]); c.rect(r2[0], r2[1], r2[2] - r2[0], r2[3] - r2[1]); c.fill('evenodd');
        const on = 0.32 + Math.min(0.6, vel * 0.5) + flick * (Math.sin(t * 60 + n * 2) > 0 ? 0.6 : 0);
        c.globalAlpha = Math.min(1, near * on); c.fillStyle = '#F3EE5B';
        const th = Math.max(1, (r2[1] - r[1]) * 0.35), gap = (r[2] - r[0]) * 0.2;
        c.fillRect(r[0] + gap, r[1] + th, r[2] - r[0] - gap * 2, th); c.fillRect(r[0] + gap, r[3] - th * 2, r[2] - r[0] - gap * 2, th);
      }
      c.globalAlpha = 0.3; c.strokeStyle = '#9FB0E0'; c.lineWidth = 1.5 * D;
      const far = at(7), nr = at(0.55);
      for (const k of [0.2, 0.24, 0.76, 0.8]) { c.beginPath(); c.moveTo(nr[0] + (nr[2] - nr[0]) * k + Math.sin(t * 2 + k * 30) * vel * 6 * D, nr[3]); c.lineTo(far[0] + (far[2] - far[0]) * k, far[1]); c.stroke(); }
      c.globalAlpha = 1;
    },
    destroy() {},
  };
}
