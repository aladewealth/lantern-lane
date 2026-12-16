import {
  makeRng,
  gradientSky,
  roundRect,
  poly,
  ellipse,
  star,
  line,
  glow,
  silhouetteFigure,
  windowGlow,
  lantern,
  stringLights,
  smokePlume
} from '../shapes.js';

export const DIFFS = [
  {id: 'nm-1', x: 200, y: 150, r: 20, kind: 'recolor', color: '#ffcc00', desc: 'lantern color'},
  {id: 'nm-2', x: 120, y: 420, r: 25, kind: 'remove', desc: 'fruit basket'},
  {id: 'nm-3', x: 300, y: 550, r: 30, kind: 'move', dx: 40, dy: -20, desc: 'crowd figure'},
  {id: 'nm-4', x: 450, y: 380, r: 30, kind: 'swap', variant: 'solid', desc: 'awning pattern'},
  {id: 'nm-5', x: 150, y: 200, r: 15, kind: 'remove', desc: 'lit window'},
  {id: 'nm-6', x: 310, y: 500, r: 40, kind: 'resize', s: 0.7, desc: 'cart lantern size'},
  {id: 'nm-7', x: 480, y: 440, r: 20, kind: 'remove', desc: 'fish on table'},
  {id: 'nm-8', x: 500, y: 80, r: 10, kind: 'move', dx: -30, dy: 10, desc: 'star position'},
  {id: 'nm-9', x: 100, y: 400, r: 10, kind: 'recolor', color: '#443322', desc: 'stall pole'},
  {id: 'nm-10', x: 200, y: 580, r: 25, kind: 'resize', s: 1.2, desc: 'person height'}
];

export function drawScene(ctx, w, h, palette, rng, mutations, timeSec = 0) {
  const getMut = (id) => mutations.find(m => m.id === id);

  // 1. Sky & Ambient Stars (gradient extended behind stalls)
  gradientSky(ctx, 0, 0, w, 545, [
    [0, palette.sky[0]],
    [0.6, palette.sky[1]],
    [1, palette.sky[2]]
  ]);

  const starPositions = [
    {x: 500, y: 80}, {x: 80, y: 40}, {x: 140, y: 90}, {x: 220, y: 50},
    {x: 310, y: 110}, {x: 370, y: 45}, {x: 430, y: 95}, {x: 560, y: 60},
    {x: 50, y: 130}, {x: 270, y: 140}, {x: 480, y: 150}, {x: 590, y: 110}
  ];

  const mut8 = getMut('nm-8');
  starPositions.forEach((st, idx) => {
    let sx = st.x;
    let sy = st.y;
    if (idx === 0 && mut8) {
      sx += mut8.dx;
      sy += mut8.dy;
    }
    star(ctx, sx, sy, 3, 4, '#ffffff');
  });

  // 2. Tenements & Windows
  const bldgs = [
    {x: 20, w: 170, h: 220},
    {x: 210, w: 200, h: 240},
    {x: 430, w: 170, h: 210}
  ];
  bldgs.forEach(b => {
    roundRect(ctx, b.x, 260 - b.h, b.w, b.h, 0, palette.silhouette);
  });

  // Hanging banners on tenements
  poly(ctx, [[50, 160], [80, 160], [75, 200], [65, 215], [55, 200]], palette.cloth);
  poly(ctx, [[250, 150], [285, 150], [280, 195], [267, 208], [255, 195]], palette.cloth);
  poly(ctx, [[470, 170], [500, 170], [495, 205], [485, 215], [475, 205]], palette.cloth);

  const windows = [
    {x: 50, y: 80, w: 20, h: 30, color: palette.glow},
    {x: 100, y: 80, w: 20, h: 30, color: palette.neon || palette.lamp},
    {x: 150, y: 200, w: 20, h: 30, color: palette.glow, id: 'nm-5'},
    {x: 60, y: 140, w: 20, h: 30, color: palette.lamp},
    {x: 240, y: 60, w: 25, h: 35, color: palette.glow},
    {x: 295, y: 60, w: 25, h: 35, color: palette.lamp},
    {x: 350, y: 60, w: 25, h: 35, color: palette.glow},
    {x: 260, y: 120, w: 22, h: 32, color: palette.neon || palette.lamp},
    {x: 330, y: 120, w: 22, h: 32, color: palette.glow},
    {x: 460, y: 90, w: 20, h: 30, color: palette.glow},
    {x: 530, y: 90, w: 20, h: 30, color: palette.lamp}
  ];

  const mut5 = getMut('nm-5');
  windows.forEach(wnd => {
    if (wnd.id === 'nm-5' && mut5) return;
    windowGlow(ctx, wnd.x, wnd.y, wnd.w, wnd.h, wnd.color);
  });

  // 3. String Lights & Overhead Lantern
  stringLights(ctx, 0, 170, w, 170, 8, palette.lamp, makeRng(500));

  const mut1 = getMut('nm-1');
  const lanternColor = mut1 ? mut1.color : palette.lamp;
  lantern(ctx, 200, 150, 22, lanternColor);

  // 4. Market Stalls (x = 80, 280, 480)
  const stalls = [
    {x: 60, w: 120, id: 0},
    {x: 250, w: 120, id: 1},
    {x: 440, w: 120, id: 2}
  ];

  stalls.forEach(s => {
    const counterY = 410;
    const counterH = 50;
    const poleH = 150;

    // Left Pole (nm-9 affects stall 0)
    let poleColor = palette.wood;
    const mut9 = getMut('nm-9');
    if (s.id === 0 && mut9) {
      poleColor = mut9.color;
    }
    line(ctx, s.x + 10, counterY - poleH + 40, s.x + 10, counterY + counterH, 6, poleColor);
    line(ctx, s.x + s.w - 10, counterY - poleH + 40, s.x + s.w - 10, counterY + counterH, 6, palette.wood);

    // Awning
    const mut4 = getMut('nm-4');
    const isSolid = (s.id === 2 && mut4 && mut4.variant === 'solid');
    const awningY = counterY - poleH + 20;

    if (isSolid) {
      poly(ctx, [
        [s.x - 10, awningY + 30],
        [s.x + s.w + 10, awningY + 30],
        [s.x + s.w, awningY],
        [s.x, awningY]
      ], palette.cloth);
    } else {
      const stripeCount = 5;
      const stripeW = (s.w + 20) / stripeCount;
      for (let i = 0; i < stripeCount; i++) {
        const x0 = s.x - 10 + i * stripeW;
        const x1 = x0 + stripeW;
        const color = (i % 2 === 0) ? palette.cloth : '#e57373';
        poly(ctx, [
          [x0, awningY + 30],
          [x1, awningY + 30],
          [s.x + (i + 1) * (s.w / stripeCount), awningY],
          [s.x + i * (s.w / stripeCount), awningY]
        ], color);
      }
    }

    // Counter Base
    roundRect(ctx, s.x, counterY, s.w, counterH, 4, palette.wood);

    // Goods on Counters
    if (s.id === 0) {
      // Fruit Baskets (nm-2)
      const mut2 = getMut('nm-2');
      if (!mut2) {
        ellipse(ctx, 100, 395, 18, 10, palette.accent);
        ellipse(ctx, 135, 395, 16, 9, palette.accent);
        ellipse(ctx, 115, 385, 14, 8, palette.accent);
        // Fruit dots
        star(ctx, 95, 392, 3, 4, '#ff4444');
        star(ctx, 105, 390, 3, 4, '#ffcc00');
        star(ctx, 130, 392, 3, 4, '#44ff44');
        star(ctx, 140, 390, 3, 4, '#ff8800');
        star(ctx, 115, 382, 3, 4, '#ff4444');
      }
    } else if (s.id === 1) {
      // Noodle Pots & Steam
      roundRect(ctx, 275, 385, 24, 25, 4, '#222222');
      roundRect(ctx, 315, 385, 24, 25, 4, '#222222');
      smokePlume(ctx, 287, 380, 15, 35, 'rgba(255,255,255,0.4)', makeRng(201));
      smokePlume(ctx, 327, 380, 15, 35, 'rgba(255,255,255,0.4)', makeRng(202));
    } else if (s.id === 2) {
      // Fish on Table (nm-7)
      const mut7 = getMut('nm-7');
      if (!mut7) {
        ellipse(ctx, 470, 398, 14, 6, palette.metal);
        poly(ctx, [[484, 398], [492, 393], [492, 403]], palette.metal);

        ellipse(ctx, 500, 402, 12, 5, palette.metal);
        poly(ctx, [[512, 402], [518, 398], [518, 406]], palette.metal);
      }
    }
  });

  // 5. Food Cart in Front of Stall 1
  roundRect(ctx, 270, 470, 90, 50, 6, palette.stall);
  // Wheels
  ellipse(ctx, 285, 520, 14, 14, '#111111');
  ellipse(ctx, 285, 520, 10, 10, palette.wood);
  ellipse(ctx, 345, 520, 14, 14, '#111111');
  ellipse(ctx, 345, 520, 10, 10, palette.wood);
  // Small cart awning
  poly(ctx, [[265, 455], [365, 455], [355, 470], [275, 470]], palette.cloth);

  // Cart Lantern (nm-6)
  const mut6 = getMut('nm-6');
  const lanternSize = 40 * (mut6 ? mut6.s : 1.0);
  lantern(ctx, 310, 500, lanternSize, palette.lamp);

  // 6. Ground & Street Details
  roundRect(ctx, 0, 540, w, h - 540, 0, palette.ground);

  // Puddle reflections
  ellipse(ctx, 140, 570, 45, 8, 'rgba(255, 255, 255, 0.08)');
  ellipse(ctx, 370, 600, 60, 10, 'rgba(255, 255, 255, 0.07)');
  ellipse(ctx, 490, 565, 35, 6, 'rgba(255, 255, 255, 0.09)');

  // Tiny marker dots
  const groundRng = makeRng(600);
  for (let i = 0; i < 20; i++) {
    const rx = groundRng() * w;
    const ry = 545 + groundRng() * 85;
    ellipse(ctx, rx, ry, 1.5, 1.5, 'rgba(255, 255, 255, 0.15)');
  }

  // 7. Crowd Figures
  const figures = [
    {x: 200, y: 580, h: 100, pose: 'stand', id: 'nm-10'},
    {x: 300, y: 550, h: 95, pose: 'walk1', id: 'nm-3'},
    {x: 400, y: 560, h: 105, pose: 'walk2'},
    {x: 550, y: 575, h: 90, pose: 'stand'}
  ];

  const mut3 = getMut('nm-3');
  const mut10 = getMut('nm-10');

  figures.forEach(f => {
    let fx = f.x;
    let fy = f.y;
    let fh = f.h;

    if (f.id === 'nm-3' && mut3) {
      fx += mut3.dx;
      fy += mut3.dy;
    }
    if (f.id === 'nm-10' && mut10) {
      fh *= mut10.s;
    }

    silhouetteFigure(ctx, fx, fy, fh, palette.silhouette, f.pose);
  });
}