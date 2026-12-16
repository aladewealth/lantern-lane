import { SCENES, loadProgress, starRating } from './state.js';
import { default as sceneMap } from './scenes/index.js';
import { PALETTES } from './palette.js';
import { makeRng } from './shapes.js';
import * as audio from './audio.js';

export class UIController {
  constructor() {
    this.hud = document.getElementById('hud');
    this.title = document.getElementById('hud-title');
    this.counter = document.getElementById('hud-counter');
    this.pips = document.getElementById('hud-pips');
    this.timer = document.getElementById('hud-timer');
    this.btnHint = document.getElementById('btn-hint');
    this.btnMute = document.getElementById('btn-mute');
    this.btnMenu = document.getElementById('btn-menu');
    this.overlay = document.getElementById('overlay');
    this.mag = { x: 0, y: 0, visible: false };

    this.btnHint.onclick = () => this.game?.useHint();
    this.btnMenu.onclick = () => this.game?.showTitle();
    this.btnMute.onclick = () => {
      audio.setMuted(!audio.isMuted());
      this.btnMute.textContent = audio.isMuted() ? 'Unmute' : 'Mute';
    };
  }

  setGame(game) { this.game = game; }

  update(state) {
    document.getElementById('hud').style.display = 'flex';
    const sceneRow = SCENES.find(s => s.id === state.id);
    const total = sceneMap[state.id].DIFFS.length;
    this.title.textContent = sceneRow.title;
    this.counter.textContent = `${state.found.length} of ${total}`;
    this.pips.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const span = document.createElement('span');
      span.className = 'pip' + (state.found.includes(i) ? ' found' : '');
      this.pips.appendChild(span);
    }
    this.btnHint.textContent = `Hint (${state.hintsLeft})`;
  }

  render(state) {
    const m = Math.floor(state.timer / 60);
    const s = Math.floor(state.timer % 60);
    this.timer.textContent = `${m}:${s.toString().padStart(2, '0')}`;
  }

  setMag(x, y, visible) { this.mag = { x, y, visible }; }
  getMag() { return this.mag; }

  showTitle() {
    document.getElementById('hud').style.display = 'none';
    const progress = loadProgress();
    this.overlay.style.display = 'flex';
    this.overlay.innerHTML = `<h1>LANTERN LANE</h1><div class="level-grid" id="level-grid"></div><div class="howto" id="howto"><h3>How to play</h3><ul><li>Two panels, up to 11 differences each scene.</li><li>Click a difference on either panel to mark it.</li><li>Hints: 3 per scene (H). Wrong clicks cost 5s.</li><li>Finish under par time for 3 stars.</li></ul></div>`;
    const grid = document.getElementById('level-grid');
    SCENES.forEach(s => {
      const card = document.createElement('div');
      card.className = 'level-card';
      const unlocked = progress.unlocked.includes(s.id);
      card.innerHTML = `<canvas width="220" height="110"></canvas><h3>${s.title}</h3><div class="stars">${'★'.repeat(progress.stars[s.id] || 0)}</div><button ${!unlocked ? 'disabled' : ''}>${unlocked ? 'Start' : 'Locked'}</button>`;
      const ctx = card.querySelector('canvas').getContext('2d');
      ctx.scale(220 / 620, 110 / 640);
      sceneMap[s.id].drawScene(ctx, 620, 640, PALETTES[s.id], makeRng(7), sceneMap[s.id].DIFFS);
      if (unlocked) card.querySelector('button').onclick = () => { this.overlay.style.display = 'none'; this.game.startScene(s.id, 7); };
      grid.appendChild(card);
    });
  }

  showOverlay(stars, stats) {
    document.getElementById('hud').style.display = 'none';
    this.overlay.style.display = 'flex';
    this.overlay.innerHTML = `<h2>Scene Complete</h2><div class="stars">${'★'.repeat(stars)}</div><p class="stats">Time ${stats.time}s - Mistakes ${stats.mistakes} - Hints ${stats.hints}</p><div class="overlay-actions"><button id="ov-next">Next Scene</button><button id="ov-replay">Replay</button><button id="ov-menu">Menu</button></div>`;
    document.getElementById('ov-next').onclick = () => this.game.nextScene();
    document.getElementById('ov-replay').onclick = () => this.game.restart();
    document.getElementById('ov-menu').onclick = () => this.showTitle();
  }

  showWrongPulse() {
    document.body.classList.add('wrong-pulse');
    setTimeout(() => document.body.classList.remove('wrong-pulse'), 400);
  }
}