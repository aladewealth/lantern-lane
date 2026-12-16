// Headless smoke test: boots the game under Playwright, hits each debug shot,
// reports console errors, and saves screenshots to ../screenshots/qa/.
import playwright from '/workspace/.local/lib/python3.11/site-packages/playwright/driver/package/index.js';
const { chromium } = playwright;
import { spawn } from 'node:child_process';

const shots = [
  ['title', '?shot=title&seed=1'],
  ['nm-start', '?shot=night-market-start&seed=1'],
  ['nm-play', '?shot=night-market-play&seed=1'],
  ['nm-magnifier', '?shot=night-market-magnifier&seed=1'],
  ['nm-complete', '?shot=night-market-complete&seed=1'],
  ['hd-start', '?shot=harbor-dawn-start&seed=1'],
  ['hd-play', '?shot=harbor-dawn-play&seed=1'],
  ['cs-start', '?shot=cabin-snowfall-start&seed=1'],
  ['rg-start', '?shot=rooftop-garden-start&seed=1'],
  ['md-start', '?shot=midnight-diner-start&seed=1'],
];

const server = spawn('/workspace/makefun/node-v22.21.1-linux-x64/bin/node', ['serve.ts', '--port', '8091'], { stdio: 'pipe' });
server.stderr.on('data', d => process.stderr.write('[serve] ' + d));
await new Promise(r => setTimeout(r, 2500));

const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
page.on('pageerror', e => errors.push('pageerror: ' + e.message));

import { mkdirSync } from 'node:fs';
mkdirSync('screenshots/qa', { recursive: true });
for (const [name, q] of shots) {
  errors.length = 0;
  try {
    await page.goto('http://localhost:8091/' + q, { waitUntil: 'networkidle', timeout: 15000 });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `screenshots/qa/${name}.png` });
    console.log(`SHOT ${name}: ${errors.length ? 'ERRORS' : 'clean'}`);
    errors.forEach(e => console.log('  ' + e));
  } catch (e) {
    console.log(`SHOT ${name}: FAILED ${e.message}`);
  }
}
await browser.close();
server.kill();
