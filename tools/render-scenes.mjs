// Renders each scene twice (left=[], right=DIFFS) with @napi-rs/canvas for visual QA.
import { createCanvas } from '@napi-rs/canvas';
import sceneMap from '../game/js/scenes/index.js';
import { PALETTES } from '../game/js/palette.js';
import { makeRng } from '../game/js/shapes.js';
import { mkdirSync, writeFileSync } from 'node:fs';

mkdirSync('screenshots/qa', { recursive: true });
const out = [];
for (const [id, mod] of Object.entries(sceneMap)) {
  for (const [side, muts] of [['L', []], ['R', mod.DIFFS]]) {
    const canvas = createCanvas(620, 640);
    const ctx = canvas.getContext('2d');
    try {
      mod.drawScene(ctx, 620, 640, PALETTES[id], makeRng(1), muts, 63.4);
      const file = `screenshots/qa/${id}-${side}.png`;
      writeFileSync(file, canvas.toBuffer('image/png'));
      out.push(`${file} ${canvas.toBuffer('image/png').length}B`);
    } catch (e) {
      out.push(`FAIL ${id}-${side}: ${e.message}`);
    }
  }
}
console.log(out.join('\n'));
