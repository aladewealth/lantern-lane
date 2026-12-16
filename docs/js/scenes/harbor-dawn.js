import { boat, gull, lantern, roundRect, poly, glow, arcPath, line } from '../shapes.js';

export const DIFFS = [
  {id: 'hd-1', desc: 'Gull', x: 100, y: 150, r: 20},
  {id: 'hd-2', desc: 'Lobster Trap', x: 400, y: 500, r: 25},
  {id: 'hd-3', desc: 'Sail', x: 200, y: 350, r: 30},
  {id: 'hd-4', desc: 'Lighthouse Beam', x: 550, y: 200, r: 30},
  {id: 'hd-5', desc: 'Pier Post', x: 300, y: 450, r: 20},
  {id: 'hd-6', desc: 'Crate', x: 450, y: 550, r: 25},
  {id: 'hd-7', desc: 'Rope Coil', x: 350, y: 520, r: 20},
  {id: 'hd-8', desc: 'Moon', x: 50, y: 50, r: 30},
  {id: 'hd-9', desc: 'Post Lantern', x: 250, y: 400, r: 20}
];

export function drawScene(ctx, w, h, p, rng, mutations, timeSec = 0) {
  const isMutated = (id) => mutations.some(m => m.id === id);
  const makeRng = (s) => { let seed = s; return () => (seed = (seed * 16807) % 2147483647) / 2147483647; };

  // Sky & Sun
  const grad = ctx.createLinearGradient(0, 0, 0, 330);
  grad.addColorStop(0, p.sky[0]); grad.addColorStop(0.55, p.sky[1]); grad.addColorStop(1, p.sky[2]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, w, 330);
  if (!isMutated('hd-8')) { ctx.globalAlpha = 0.5; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(50, 50, 15, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
  glow(ctx, 110, 200, 90, p.accent, 0.5);
  ctx.fillStyle = '#fffae0'; ctx.beginPath(); ctx.arc(110, 200, 20, 0, Math.PI * 2); ctx.fill();

  // Mist
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  for (let i = 0; i < 5; i++) ctx.fillRect(0, 50 + i * 60, w, 10);

  // Water
  ctx.fillStyle = p.water; ctx.fillRect(0, 330, w, h - 330);
  const rWater = makeRng(123);
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(rWater() * w, 350 + rWater() * 250, 40 + rWater() * 60, 2);
  }

  // Lighthouse
  poly(ctx, [[470, 345], [620, 345], [620, 240], [555, 240], [545, 205], [515, 205], [505, 240], [470, 240]], p.stone);
  roundRect(ctx, 518, 165, 28, 78, 4, p.cloth);
  roundRect(ctx, 518, 165, 28, 20, 0, p.accent);
  roundRect(ctx, 518, 205, 28, 20, 0, p.accent);
  if (!isMutated('hd-4')) {
    roundRect(ctx, 512, 150, 40, 16, 3, p.stone);
    glow(ctx, 532, 158, 14, p.glow, 0.9);
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = p.glow;
    ctx.beginPath(); ctx.moveTo(532, 158); ctx.lineTo(120, 110); ctx.lineTo(120, 210); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Pier
  roundRect(ctx, 0, 520, 270, 10, 2, p.wood);
  for (let i = 0; i < 4; i++) { if (i !== 2 || !isMutated('hd-5')) roundRect(ctx, 20 + i * 70, 530, 10, 100, 0, p.wood); }

  // Boats
  boat(ctx, 140, 420, 80, p.wood, p.cloth, 0);
  boat(ctx, 300, 440, 90, p.wood, p.cloth, 0.05);
  boat(ctx, 470, 410, 70, p.wood, isMutated('hd-3') ? 'transparent' : p.cloth, -0.05);

  // Foreground
  if (!isMutated('hd-1')) gull(ctx, 100, 150, 10, p.silhouette);
  if (!isMutated('hd-2')) { ctx.strokeStyle = p.wood; ctx.strokeRect(385, 485, 32, 32); line(ctx, 385, 496, 417, 496, 2, p.wood); line(ctx, 385, 507, 417, 507, 2, p.wood); }
  if (!isMutated('hd-6')) roundRect(ctx, 432, 532, 38, 38, 4, p.wood);
  if (!isMutated('hd-7')) { arcPath(ctx, 350, 525, 16, 0, Math.PI * 2, p.wood, 3); arcPath(ctx, 350, 525, 9, 0, Math.PI * 2, p.wood, 2); }
  if (!isMutated('hd-9')) { roundRect(ctx, 246, 410, 8, 110, 2, p.silhouette); lantern(ctx, 250, 405, 24, p.lamp, {glow: true}); }
}