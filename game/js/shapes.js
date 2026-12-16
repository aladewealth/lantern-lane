/**
 * Lantern Lane Drawing DSL
 * Contract: ctx first, colors as strings, deterministic via explicit rng.
 */

export const makeRng = (seed) => () => {
  let t = (seed += 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const gradientSky = (ctx, x, y, w, h, stops) => {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  stops.forEach(([off, col]) => g.addColorStop(off, col));
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
};

export const roundRect = (ctx, x, y, w, h, r, fill, stroke) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
};

export const poly = (ctx, pts, fill, stroke) => {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
};

export const ellipse = (ctx, x, y, rx, ry, fill) => {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
};

export const star = (ctx, x, y, r, pts, fill) => {
  ctx.beginPath();
  for (let i = 0; i < pts * 2; i++) {
    const a = (i * Math.PI) / pts;
    const rad = i % 2 === 0 ? r : r / 2;
    ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.fillStyle = fill;
  ctx.fill();
};

export const line = (ctx, x1, y1, x2, y2, width, color) => {
  ctx.beginPath();
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
};

export const arcPath = (ctx, x, y, r, a0, a1, stroke, width) => {
  ctx.beginPath();
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.arc(x, y, r, a0, a1);
  ctx.stroke();
};

export const glow = (ctx, x, y, r, color, alpha) => {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color.replace(')', `, ${alpha})`).replace('rgb', 'rgba'));
  g.addColorStop(1, 'transparent');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
};

export const tree = (ctx, x, y, h, color, variant, rng) => {
  if (variant === 'pine') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.lineTo(x - h / 2, y);
    ctx.lineTo(x + h / 2, y);
    ctx.fill();
  } else {
    ellipse(ctx, x, y - h / 2, h / 3, h / 2, color);
  }
};

export const silhouetteFigure = (ctx, x, y, h, color, pose) => {
  ctx.fillStyle = color;
  ellipse(ctx, x, y - h, h / 4, h / 4, color); // head
  ctx.fillRect(x - h / 6, y - h * 0.75, h / 3, h * 0.75); // body
};

export const windowGlow = (ctx, x, y, w, h, color) => {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
  glow(ctx, x + w / 2, y + h / 2, w * 1.5, color, 0.3);
};

export const lantern = (ctx, x, y, size, color, opts) => {
  ctx.fillStyle = color;
  ctx.fillRect(x - size / 2, y, size, size);
  glow(ctx, x, y + size / 2, size * 2, '#ffcc00', 0.4);
};

export const stringLights = (ctx, x1, y1, x2, y2, count, color, rng) => {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, y1 + 50, x2, y2);
  ctx.strokeStyle = '#333';
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t + (Math.sin(t * Math.PI) * 50);
    ellipse(ctx, px, py, 3, 3, color);
  }
};

export const boat = (ctx, x, y, w, hullColor, sailColor, tilt) => {
  ctx.fillStyle = hullColor;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w / 3, y + 10);
  ctx.lineTo(x - w / 3, y + 10);
  ctx.fill();
};

export const gull = (ctx, x, y, size, color) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.quadraticCurveTo(x, y - size / 2, x + size, y);
  ctx.stroke();
};

export const cloud = (ctx, x, y, w, color) => {
  ctx.fillStyle = color;
  ellipse(ctx, x, y, w, w / 2, color);
  ellipse(ctx, x + w / 2, y, w / 1.5, w / 2, color);
};

export const snowflakeField = (ctx, w, h, n, rng, color) => {
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    ctx.fillRect(rng() * w, rng() * h, 2, 2);
  }
};

export const rainStreaks = (ctx, w, h, n, rng, color) => {
  ctx.strokeStyle = color;
  for (let i = 0; i < n; i++) {
    const x = rng() * w;
    const y = rng() * h;
    line(ctx, x, y, x + 2, y + 10, 1, color);
  }
};

export const smokePlume = (ctx, x, y, w, h, color, rng) => {
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    ellipse(ctx, x + (rng() - 0.5) * w, y - i * (h / 5), w / 2, h / 5, color);
  }
};