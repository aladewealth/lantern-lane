import { gradientSky, roundRect, poly, ellipse, star, tree, snowflakeField, smokePlume, windowGlow, lantern, makeRng } from '../shapes.js';

export const DIFFS = [
  { id: 'cs-1', x: 50, y: 300, r: 40, kind: 'remove', desc: 'Missing pine tree' },
  { id: 'cs-2', x: 250, y: 350, r: 20, kind: 'recolor', color: '#444', desc: 'Dimmer window' },
  { id: 'cs-3', x: 450, y: 550, r: 30, kind: 'recolor', color: '#800', desc: 'Scarf color change' },
  { id: 'cs-4', x: 100, y: 580, r: 20, kind: 'move', dx: 30, dy: -10, desc: 'Moved fence post' },
  { id: 'cs-5', x: 380, y: 480, r: 25, kind: 'resize', s: 0.7, desc: 'Smaller wood stack' },
  { id: 'cs-6', x: 320, y: 250, r: 30, kind: 'remove', desc: 'No chimney smoke' },
  { id: 'cs-7', x: 500, y: 550, r: 30, kind: 'remove', desc: 'Missing sled' },
  { id: 'cs-8', x: 550, y: 100, r: 40, kind: 'recolor', color: '#fff', desc: 'Moon color change' },
  { id: 'cs-9', x: 280, y: 420, r: 15, kind: 'remove', desc: 'Missing lantern' },
  { id: 'cs-10', x: 100, y: 100, r: 10, kind: 'move', dx: 0, dy: -40, desc: 'Star moved higher' }
];

export function drawScene(ctx, w, h, palette, rng, mutations = [], timeSec = 0) {
  const isMutated = (id) => mutations.some(m => m.id === id);

  // Background: Sky
  gradientSky(ctx, 0, 0, w, h, [[0, palette.sky[0]], [1, palette.sky[1]]]);
  
  // Moon
  const moonColor = isMutated('cs-8') ? '#fff' : palette.accent;
  ellipse(ctx, 550, 100, 30, 30, moonColor);
  
  // Stars
  for (let i = 0; i < 20; i++) {
    const rx = makeRng(1000 + i);
    const sx = rx() * w;
    const sy = rx() * 200;
    const starIdx = 'cs-10';
    if (i === 5 && isMutated(starIdx)) {
      star(ctx, sx, sy - 40, 2, 5, '#fff');
    } else {
      star(ctx, sx, sy, 2, 5, '#fff');
    }
  }

  // Snowfall
  snowflakeField(ctx, w, h, 100, rng, '#fff');

  // Forest
  for (let i = 0; i < 8; i++) {
    if (i === 0 && isMutated('cs-1')) continue;
    tree(ctx, i * 80 + 20, 350 + (i % 2) * 20, 150, palette.foliage, 0, makeRng(500 + i * 37));
  }

  // Cabin
  roundRect(ctx, 200, 350, 220, 180, 10, palette.wood, palette.stone);
  poly(ctx, [[190, 350], [310, 250], [430, 350]], palette.stone); // Roof
  
  // Windows
  const winColor = isMutated('cs-2') ? '#444' : palette.glow;
  windowGlow(ctx, 220, 370, 40, 50, winColor);
  windowGlow(ctx, 360, 370, 40, 50, winColor);

  // Chimney
  roundRect(ctx, 310, 280, 30, 80, 0, palette.stone);
  if (!isMutated('cs-6')) smokePlume(ctx, 325, 280, 40, 60, '#ccc', makeRng(999));

  // Door Lantern
  if (!isMutated('cs-9')) lantern(ctx, 280, 420, 20, palette.lamp, {});

  // Firewood
  const woodScale = isMutated('cs-5') ? 0.7 : 1;
  roundRect(ctx, 380, 480, 40 * woodScale, 50 * woodScale, 5, palette.wood);

  // Pond
  ellipse(ctx, 300, 600, 200, 40, palette.water);

  // Snowman
  ellipse(ctx, 450, 520, 20, 20, '#fff');
  ellipse(ctx, 450, 560, 30, 30, '#fff');
  ctx.fillStyle = isMutated('cs-3') ? '#800' : '#d00';
  ctx.fillRect(435, 540, 30, 5);

  // Foreground
  for (let i = 0; i < 5; i++) {
    let fx = 50 + i * 120;
    let fy = 580;
    if (i === 0 && isMutated('cs-4')) fx += 30;
    roundRect(ctx, fx, fy, 10, 60, 0, palette.stone);
  }

  if (!isMutated('cs-7')) {
    roundRect(ctx, 500, 550, 60, 20, 5, palette.metal);
  }
}