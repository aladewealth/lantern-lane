import playwright from '/workspace/.local/lib/python3.11/site-packages/playwright/driver/package/index.js';
const { chromium } = playwright;
import { spawn } from 'node:child_process';
const server = spawn('/workspace/makefun/node-v22.21.1-linux-x64/bin/node', ['serve.ts', '--port', '8092'], { stdio: 'pipe' });
await new Promise(r => setTimeout(r, 2500));
const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-dev-shm-usage', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', e => console.log('pageerror:', e.message));
page.on('console', m => console.log('console[' + m.type() + ']:', m.text().slice(0, 200)));
await page.goto('http://localhost:8092/?shot=title&seed=1', { waitUntil: 'networkidle', timeout: 15000 });
await page.waitForTimeout(800);
const info = await page.evaluate(() => {
  return {
    scenesLen: (window.SCENES || 'n/a'),
    overlayHTML: document.getElementById('overlay').innerHTML.slice(0, 300),
    gridChildren: document.getElementById('level-grid') ? document.getElementById('level-grid').children.length : -1,
    errs: window.__errs || []
  };
});
console.log(JSON.stringify(info, null, 1));
await browser.close(); server.kill();
