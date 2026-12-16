import * as s from '../shapes.js';

export const DIFFS = [
  { id: 'rg-1', x: 120, y: 70, r: 35, kind: 'move', dx: 60, dy: 0, desc: 'Cloud moved' },
  { id: 'rg-2', x: 200, y: 430, r: 25, kind: 'recolor', desc: 'Planter flower color' },
  { id: 'rg-3', x: 470, y: 250, r: 30, kind: 'remove', desc: 'Hanging shirt gone' },
  { id: 'rg-4', x: 300, y: 180, r: 18, kind: 'recolor', desc: 'Skyline window lit differently' },
  { id: 'rg-5', x: 400, y: 545, r: 22, kind: 'move', dx: -40, dy: 0, desc: 'Teapot moved' },
  { id: 'rg-6', x: 480, y: 560, r: 30, kind: 'remove', desc: 'Sleeping cat gone' },
  { id: 'rg-7', x: 250, y: 300, r: 15, kind: 'recolor', desc: 'String light bulb recolored' },
  { id: 'rg-8', x: 55, y: 470, r: 20, kind: 'remove', desc: 'Railing post gone' },
  { id: 'rg-9', x: 550, y: 590, r: 25, kind: 'remove', desc: 'Potted herb gone' },
  { id: 'rg-10', x: 340, y: 330, r: 30, kind: 'recolor', desc: 'Greenhouse glass tinted' },
  { id: 'rg-11', x: 380, y: 580, r: 25, kind: 'remove', desc: 'Chair gone' }
];

export function drawScene(ctx, w, h, palette, rng, mutations, timeSec = 0) {
  const isDiff = (id) => mutations.some(m => m.id === id);

  // 1. Sky & Sun
  s.gradientSky(ctx, 0, 0, w, 380, [
    [0, palette.sky[0]],
    [0.5, palette.sky[1]],
    [1, palette.sky[2]]
  ]);
  s.glow(ctx, 520, 210, 80, palette.sky[2], 0.4);
  s.glow(ctx, 520, 210, 45, palette.lamp, 0.6);
  s.ellipse(ctx, 520, 210, 22, 22, palette.lamp);

  // 2. Cloud (rg-1)
  const cloudX = isDiff('rg-1') ? 180 : 120;
  s.cloud(ctx, cloudX, 70, 75, '#fff');

  // 3. Skyline Silhouette
  const skyRng = s.makeRng(703);
  const buildings = [
    { x: 0, w: 70, h: 90 }, { x: 60, w: 55, h: 120 }, { x: 110, w: 80, h: 70 },
    { x: 180, w: 60, h: 110 }, { x: 235, w: 90, h: 80 }, { x: 315, w: 75, h: 130 },
    { x: 380, w: 70, h: 95 }, { x: 440, w: 85, h: 65 }, { x: 515, w: 65, h: 105 },
    { x: 570, w: 50, h: 80 }
  ];

  ctx.fillStyle = palette.silhouette;
  buildings.forEach(b => {
    ctx.fillRect(b.x, 240 - b.h, b.w, b.h + 10);
  });

  // Windows in skyline (rg-4 affects window 5 at idx 4)
  const windowSpots = [
    { x: 80, y: 150 }, { x: 95, y: 175 }, { x: 130, y: 190 }, { x: 200, y: 155 },
    { x: 300, y: 180 }, // rg-4 window
    { x: 330, y: 140 }, { x: 350, y: 165 }, { x: 400, y: 170 }, { x: 415, y: 195 },
    { x: 460, y: 195 }, { x: 530, y: 160 }, { x: 545, y: 185 }, { x: 585, y: 180 }
  ];

  windowSpots.forEach((spot, idx) => {
    let winColor = (idx % 3 === 0) ? palette.neon : palette.lamp;
    if (idx === 4 && isDiff('rg-4')) {
      winColor = palette.accent;
    }
    s.windowGlow(ctx, spot.x, spot.y, 6, 8, winColor);
  });

  // 4. Rooftop Terrace Deck & Parapet Wall
  s.roundRect(ctx, 0, 380, w, 25, 0, palette.stone);
  s.line(ctx, 0, 380, w, 380, 2, palette.silhouette);
  s.line(ctx, 0, 405, w, 405, 3, palette.metal);

  // Deck Planks
  s.roundRect(ctx, 0, 405, w, h - 405, 0, palette.wood);
  // deck planks run full width
  for (let y = 430; y < h; y += 22) {
    s.line(ctx, 0, y, w, y, 1.5, palette.stone);
  }

  // 5. Railing on Left (rg-8 affects post at x=55)
  const railingPosts = [40, 55, 70, 85];
  s.line(ctx, 35, 410, 90, 410, 3, palette.metal);
  railingPosts.forEach(px => {
    if (px === 55 && isDiff('rg-8')) return;
    s.roundRect(ctx, px - 3, 410, 6, 50, 2, palette.metal);
  });

  // 6. Pergola top-right & Foliage
  s.roundRect(ctx, 555, 250, 10, 155, 2, palette.wood);
  s.roundRect(ctx, 595, 250, 10, 155, 2, palette.wood);
  s.roundRect(ctx, 540, 250, 75, 8, 2, palette.wood);
  s.roundRect(ctx, 540, 258, 75, 6, 1, palette.wood);

  const pergolaRng = s.makeRng(720);
  s.tree(ctx, 575, 250, 45, palette.foliage, 'deciduous', pergolaRng);
  s.arcPath(ctx, 550, 270, 25, 0, Math.PI * 0.8, palette.foliage, 8);

  // 7. Planter Boxes (rg-2 recolors left planter flowers)
  // Left Planter
  s.roundRect(ctx, 140, 400, 120, 35, 6, palette.stone, palette.silhouette);
  s.roundRect(ctx, 143, 395, 114, 10, 3, palette.foliage);
  const planterLeftRng = s.makeRng(730);
  const leftFlowerColor = isDiff('rg-2') ? palette.lamp : palette.accent;
  for (let i = 0; i < 7; i++) {
    const fx = 150 + i * 16 + planterLeftRng() * 4;
    const fy = 392 + (i % 2) * 4;
    s.star(ctx, fx, fy, 4, 5, leftFlowerColor);
  }

  // Right Planter
  s.roundRect(ctx, 300, 400, 120, 35, 6, palette.stone, palette.silhouette);
  s.roundRect(ctx, 303, 395, 114, 10, 3, palette.foliage);
  const planterRightRng = s.makeRng(735);
  for (let i = 0; i < 7; i++) {
    const fx = 310 + i * 16 + planterRightRng() * 4;
    const fy = 392 + (i % 2) * 4;
    s.star(ctx, fx, fy, 4, 5, palette.accent);
  }

  // 8. Cold Frame / Greenhouse (rg-10 tints glass)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(290, 360);
  ctx.lineTo(350, 300);
  ctx.lineTo(410, 360);
  ctx.closePath();
  ctx.fillStyle = isDiff('rg-10') ? 'rgba(235, 120, 40, 0.45)' : 'rgba(180, 220, 230, 0.35)';
  ctx.fill();
  ctx.strokeStyle = palette.metal;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Glass Frame details
  s.line(ctx, 350, 300, 350, 360, 2, palette.metal);
  s.line(ctx, 320, 330, 380, 330, 2, palette.metal);
  s.roundRect(ctx, 285, 360, 130, 15, 3, palette.wood);
  ctx.restore();

  // 9. Clothesline & Shirts (rg-3 removes first shirt)
  s.line(ctx, 430, 230, 560, 230, 1.5, palette.metal);
  if (!isDiff('rg-3')) {
    // Shirt 1
    s.roundRect(ctx, 460, 232, 22, 28, 2, palette.cloth);
    s.line(ctx, 471, 232, 471, 260, 1, palette.silhouette);
    s.line(ctx, 458, 230, 463, 234, 2, palette.wood);
  }
  // Shirt 2
  s.roundRect(ctx, 500, 232, 24, 30, 2, palette.sky[1]);
  s.line(ctx, 512, 232, 512, 262, 1, palette.silhouette);
  s.line(ctx, 498, 230, 503, 234, 2, palette.wood);

  // 10. String Lights (rg-7 changes 4th bulb color)
  const lightRng = s.makeRng(500);
  const totalBulbs = 9;
  for (let i = 0; i < totalBulbs; i++) {
    const t = i / (totalBulbs - 1);
    const lx = 60 + t * 500;
    const ly = 290 + Math.sin(t * Math.PI) * 20;

    let bulbColor = palette.lamp;
    if (i === 3 && isDiff('rg-7')) {
      bulbColor = palette.neon;
    }
    s.glow(ctx, lx, ly, 10, bulbColor, 0.4);
    s.ellipse(ctx, lx, ly, 4, 5, bulbColor);
  }

  // 11. Bistro Set (rg-5 moves teapot, rg-11 removes left chair)
  // Table
  s.ellipse(ctx, 400, 550, 35, 12, palette.stone);
  s.ellipse(ctx, 400, 548, 33, 10, palette.wood);
  s.line(ctx, 400, 558, 400, 585, 4, palette.metal);
  s.ellipse(ctx, 400, 585, 18, 5, palette.metal);

  // Teapot (rg-5)
  const teapotX = isDiff('rg-5') ? 360 : 400;
  const teapotY = 542;
  s.ellipse(ctx, teapotX, teapotY, 7, 6, palette.metal);
  s.arcPath(ctx, teapotX + 6, teapotY, 4, -Math.PI * 0.4, Math.PI * 0.4, palette.metal, 2); // spout
  s.arcPath(ctx, teapotX - 6, teapotY, 4, Math.PI * 0.6, Math.PI * 1.4, palette.metal, 2); // handle

  // Left Chair (rg-11)
  if (!isDiff('rg-11')) {
    s.roundRect(ctx, 355, 545, 20, 6, 2, palette.wood); // backrest
    s.line(ctx, 365, 551, 365, 570, 3, palette.metal);
    s.ellipse(ctx, 365, 570, 14, 5, palette.wood); // seat
    s.line(ctx, 358, 573, 355, 595, 2, palette.metal);
    s.line(ctx, 372, 573, 375, 595, 2, palette.metal);
  }

  // Right Chair
  s.roundRect(ctx, 425, 545, 20, 6, 2, palette.wood); // backrest
  s.line(ctx, 435, 551, 435, 570, 3, palette.metal);
  s.ellipse(ctx, 435, 570, 14, 5, palette.wood); // seat
  s.line(ctx, 428, 573, 425, 595, 2, palette.metal);
  s.line(ctx, 442, 573, 445, 595, 2, palette.metal);

  // 12. Sleeping Cat (rg-6 removes)
  if (!isDiff('rg-6')) {
    const cx = 480;
    const cy = 560;
    s.ellipse(ctx, cx, cy, 14, 10, palette.silhouette); // body
    s.ellipse(ctx, cx - 10, cy - 4, 7, 7, palette.silhouette); // head
    s.poly(ctx, [[cx - 15, cy - 8], [cx - 12, cy - 13], [cx - 9, cy - 8]], palette.silhouette); // ear
    s.arcPath(ctx, cx + 8, cy + 2, 8, -Math.PI * 0.2, Math.PI * 0.7, palette.silhouette, 3); // tail
  }

  // 13. Potted Herb on Parapet Right (rg-9 removes)
  if (!isDiff('rg-9')) {
    const px = 550;
    const py = 590;
    s.poly(ctx, [[px - 10, py - 18], [px + 10, py - 18], [px + 7, py], [px - 7, py]], palette.stone);
    s.line(ctx, px - 4, py - 18, px - 8, py - 28, 2, palette.foliage);
    s.line(ctx, px, py - 18, px, py - 32, 2, palette.foliage);
    s.line(ctx, px + 4, py - 18, px + 8, py - 26, 2, palette.foliage);
    s.ellipse(ctx, px - 8, py - 28, 3, 2, palette.foliage);
    s.ellipse(ctx, px, py - 32, 4, 2, palette.foliage);
    s.ellipse(ctx, px + 8, py - 26, 3, 2, palette.foliage);
  }

  // 14. Non-diff Props: Watering Can & Fallen Leaves
  // Watering Can near left planter
  s.roundRect(ctx, 95, 435, 18, 14, 4, palette.metal);
  s.line(ctx, 113, 440, 125, 432, 2, palette.metal); // spout
  s.arcPath(ctx, 95, 442, 6, Math.PI * 0.5, Math.PI * 1.5, palette.metal, 2); // handle

  // Fallen Leaves
  s.ellipse(ctx, 220, 460, 5, 2, palette.foliage);
  s.ellipse(ctx, 280, 520, 6, 3, palette.foliage);
  s.ellipse(ctx, 470, 480, 5, 2, palette.foliage);
}