// Capture the entry's four gameplay screenshots (JPEG, 1280x720, <=256 KiB each).
import playwright from '/workspace/.local/lib/python3.11/site-packages/playwright/driver/package/index.js';
const { chromium } = playwright;
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const shots = [
  ['01-night-market-play.jpg', '?shot=night-market-play&seed=4'],
  ['02-harbor-dawn-play.jpg',  '?shot=harbor-dawn-play&seed=4'],
  ['03-rooftop-garden-play.jpg','?shot=rooftop-garden-play&seed=4'],
  ['04-midnight-diner-play.jpg','?shot=midnight-diner-play&seed=4'],
];

const server = spawn('/workspace/makefun/node-v22.21.1-linux-x64/bin/node', ['serve.ts', '--port', '8093'], { stdio: 'pipe' });
server.stderr.on('data', d => process.stderr.write('[serve] ' + d));
await new Promise(r => setTimeout(r, 2500));

mkdirSync('screenshots', { recursive: true });
const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
let failed = false;
page.on('pageerror', e => { failed = true; console.log('pageerror:', e.message); });
for (const [name, q] of shots) {
  failed = false;
  await page.goto('http://localhost:8093/' + q, { waitUntil: 'networkidle', timeout: 15000 });
  await page.waitForTimeout(900);
  if (failed) { console.log('SHOT ' + name + ': PAGE ERRORS, skipping'); continue; }
  await page.screenshot({ path: 'screenshots/' + name, type: 'jpeg', quality: 82 });
  console.log('SHOT ' + name + ': saved');
}
await browser.close(); server.kill();
