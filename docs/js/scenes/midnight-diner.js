import { makeRng, gradientSky, roundRect, poly, ellipse, lantern, windowGlow, rainStreaks, smokePlume } from '../shapes.js';

export const DIFFS = [
  { id: 'md-1', x: 150, y: 500, r: 20, kind: 'stool', desc: 'Missing stool' },
  { id: 'md-2', x: 450, y: 400, r: 15, kind: 'ketchup', desc: 'Different ketchup color' },
  { id: 'md-3', x: 470, y: 400, r: 10, kind: 'menu', desc: 'Missing menu stand' },
  { id: 'md-4', x: 100, y: 150, r: 30, kind: 'neon', desc: 'Neon sign color change' },
  { id: 'md-5', x: 250, y: 450, r: 15, kind: 'cup', desc: 'Coffee cup moved' },
  { id: 'md-6', x: 550, y: 300, r: 40, kind: 'jukebox', desc: 'Missing jukebox' },
  { id: 'md-7', x: 200, y: 100, r: 25, kind: 'lamp', desc: 'Lamp size change' },
  { id: 'md-8', x: 250, y: 430, r: 10, kind: 'steam', desc: 'No steam' },
  { id: 'md-9', x: 350, y: 350, r: 15, kind: 'pie', desc: 'Empty pie case' },
  { id: 'md-10', x: 300, y: 600, r: 20, kind: 'tile', desc: 'Floor tile color' },
  { id: 'md-11', x: 480, y: 450, r: 30, kind: 'cushion', desc: 'Booth cushion color' }
];

export function drawScene(ctx, w, h, palette, rng, mutations, timeSec = 0) {
  const isDiff = (id) => mutations.some(m => m.id === id);

  // Background
  ctx.fillStyle = palette.stone;
  ctx.fillRect(0, 0, w, h);
  gradientSky(ctx, 0, 0, w, 200, [[0, palette.sky[0]], [1, palette.sky[2]]]);
  rainStreaks(ctx, w, 200, 50, rng, palette.rain);

  // Windows
  for (let i = 0; i < 3; i++) {
    const x = 50 + i * 200;
    ctx.fillStyle = palette.metal;
    ctx.fillRect(x, 50, 150, 150);
    windowGlow(ctx, x + 10, 60, 130, 130, isDiff('md-4') ? palette.neon : palette.accent);
  }

  // Jukebox
  if (!isDiff('md-6')) {
    roundRect(ctx, 520, 250, 80, 150, 10, palette.metal, palette.neon);
  }

  // Counter
  ctx.fillStyle = palette.wood;
  ctx.fillRect(0, 400, 620, 50);
  
  // Stools
  [150, 250, 350].forEach((x, i) => {
    if (!(i === 0 && isDiff('md-1'))) {
      ctx.fillStyle = palette.cloth;
      ellipse(ctx, x, 480, 30, 10, palette.cloth);
      ctx.fillRect(x - 5, 480, 10, 50);
    }
  });

  // Coffee/Pie
  if (!isDiff('md-9')) {
    roundRect(ctx, 330, 330, 60, 40, 5, palette.stone, palette.metal);
  }
  ctx.fillStyle = palette.metal;
  ellipse(ctx, isDiff('md-5') ? 300 : 250, 440, 15, 15, palette.metal);
  if (!isDiff('md-8')) smokePlume(ctx, isDiff('md-5') ? 300 : 250, 430, 20, 40, palette.rain, rng);

  // Booth
  ctx.fillStyle = isDiff('md-11') ? palette.sky[1] : palette.cloth;
  roundRect(ctx, 420, 420, 180, 100, 10, ctx.fillStyle);
  if (!isDiff('md-3')) {
    ctx.fillStyle = palette.metal;
    ctx.fillRect(470, 380, 10, 40);
  }
  ctx.fillStyle = isDiff('md-2') ? palette.neon : palette.accent;
  ellipse(ctx, 450, 400, 10, 15, ctx.fillStyle);

  // Lamps
  [100, 200, 400].forEach((x, i) => {
    const r = (i === 1 && isDiff('md-7')) ? 40 : 20;
    lantern(ctx, x, 0, r, palette.lamp, { glow: true });
  });

  // Floor
  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 5; j++) {
      ctx.fillStyle = (i === 5 && j === 2 && isDiff('md-10')) ? palette.neon : (i + j) % 2 ? palette.stone : palette.wood;
      ctx.fillRect(i * 62, 500 + j * 30, 60, 28);
    }
  }
}