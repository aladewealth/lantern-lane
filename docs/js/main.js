import { SCENES, loadProgress, saveProgress, starRating } from './state.js';
import sceneMap from './scenes/index.js';
import { createEngine } from './engine.js';
import { initAudio, click, found, wrong, hint, win, ambientPad, setMuted, isMuted } from './audio.js';
import { UIController } from './ui.js';
import { parseDebugQuery, applyDebugState } from './debug.js';
import { PALETTES, UI } from './palette.js';
import { makeRng } from './shapes.js';

const PANEL_W = 620, PANEL_H = 640, PANEL_Y = 70, LEFT_X = 15, RIGHT_X = 645;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const L_CANVAS = new OffscreenCanvas(PANEL_W, PANEL_H);
const R_CANVAS = new OffscreenCanvas(PANEL_W, PANEL_H);
const L_CTX = L_CANVAS.getContext('2d'), R_CTX = R_CANVAS.getContext('2d');

const state = { screen: 'title', id: null, seed: 1, timer: 0, found: [], foundAt: {}, hintsLeft: 3, hintsUsed: 0, mistakes: 0, streak: 0, shake: 0, hintPulse: null, reticle: { x: 640, y: 360 } };
const ui = new UIController();
const engine = createEngine(canvas);

const drawFrame = () => {
    ctx.fillStyle = UI.bg; ctx.fillRect(0, 0, 1280, 720);
    if (state.screen === 'title') {
        const grad = ctx.createLinearGradient(0, 0, 0, 720);
        grad.addColorStop(0, UI.bg); grad.addColorStop(1, '#0a0a12');
        ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 720);
        const rng = makeRng(11);
        ctx.fillStyle = '#1a1a2e';
        for (let i = 0; i < 15; i++) {
            const w = 60 + rng() * 40, h = 100 + rng() * 200;
            ctx.fillRect(i * 90, 720 - h, w, h);
            for (let j = 0; j < 25; j++) {
                ctx.fillStyle = rng() > 0.5 ? UI.amber : '#000';
                ctx.globalAlpha = 0.6 + rng() * 0.3;
                ctx.fillRect(i * 90 + 10 + (j % 3) * 15, 720 - h + 10 + Math.floor(j / 3) * 20, 8, 12);
            }
        }
        ctx.globalAlpha = 1;
    } else {
        const dx = (Math.random() - 0.5) * 10 * state.shake, dy = (Math.random() - 0.5) * 10 * state.shake;
        const scene = sceneMap[state.id];
        scene.drawScene(L_CTX, PANEL_W, PANEL_H, PALETTES[state.id], makeRng(state.seed), [], state.timer);
        scene.drawScene(R_CTX, PANEL_W, PANEL_H, PALETTES[state.id], makeRng(state.seed), scene.DIFFS, state.timer);
        ctx.filter = 'brightness(1.62) saturate(1.25)';
        ctx.drawImage(L_CANVAS, LEFT_X + dx, PANEL_Y + dy); ctx.drawImage(R_CANVAS, RIGHT_X + dx, PANEL_Y + dy);
        ctx.filter = 'none';
        ctx.shadowColor = UI.amberBright; ctx.shadowBlur = 14;
        state.found.forEach(i => {
            const d = scene.DIFFS[i]; const age = state.timer - state.foundAt[i], t = Math.min(Math.max(age / 0.3, 0.55), 1);
            [LEFT_X, RIGHT_X].forEach(ox => {
                ctx.strokeStyle = UI.amberBright; ctx.lineWidth = 4; ctx.globalAlpha = t;
                ctx.beginPath(); ctx.arc(ox + d.x, PANEL_Y + d.y, d.r + 9, 0, 7); ctx.stroke();
                ctx.fillStyle = UI.amberBright; ctx.beginPath(); ctx.arc(ox + d.x, PANEL_Y + d.y, 3.5, 0, 7); ctx.fill();
            });
        });
        ctx.shadowBlur = 0; ctx.globalAlpha = 1;
        if (state.hintPulse && state.timer < state.hintPulse.until) {
            const d = scene.DIFFS[state.hintPulse.i], r = d.r * (1 + 0.15 * Math.sin(state.timer * 8));
            [LEFT_X, RIGHT_X].forEach(ox => {
                ctx.strokeStyle = UI.amberBright; ctx.lineWidth = 3; ctx.globalAlpha = 0.5 + 0.4 * Math.sin(state.timer * 8);
                ctx.beginPath(); ctx.arc(ox + d.x, PANEL_Y + d.y, r, 0, 7); ctx.stroke();
            });
        }
        const mag = ui.getMag();
        if (mag.visible && state.screen === 'playing' && (mag.x >= LEFT_X && mag.x <= RIGHT_X + PANEL_W)) {
            const side = mag.x < RIGHT_X ? 'L' : 'R';
            const px = (side === 'L' ? mag.x - LEFT_X : mag.x - RIGHT_X), py = mag.y - PANEL_Y;
            const source = side === 'L' ? L_CANVAS : R_CANVAS;
            ctx.save(); ctx.beginPath(); ctx.arc(mag.x, mag.y, 70, 0, 7); ctx.clip();
            ctx.drawImage(source, (px - 35) * 2, (py - 35) * 2, 140, 140, mag.x - 70, mag.y - 70, 140, 140);
            ctx.restore(); ctx.strokeStyle = UI.amberBright; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mag.x, mag.y, 70, 0, 7); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(mag.x + 50, mag.y + 50); ctx.lineTo(mag.x + 80, mag.y + 80); ctx.stroke();
        }
        if (state.screen === 'playing') {
            ctx.strokeStyle = UI.amberBright; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(state.reticle.x - 14, state.reticle.y); ctx.lineTo(state.reticle.x + 14, state.reticle.y);
            ctx.moveTo(state.reticle.x, state.reticle.y - 14); ctx.lineTo(state.reticle.x, state.reticle.y + 14); ctx.stroke();
        }
    }
    ui.render(state);
};

const game = {
    startScene(id, seed = 1) {
        state.id = id; state.seed = seed; state.timer = 0; state.found = []; state.foundAt = {};
        state.hintsLeft = 3; state.hintsUsed = 0; state.mistakes = 0; state.screen = 'playing';
        ambientPad(true); ui.update(state);
    },
    markDifference(i) {
        if (state.found.includes(i)) return;
        state.found.push(i); state.foundAt[i] = state.timer; found(); ui.update(state);
        if (state.found.length === sceneMap[state.id].DIFFS.length) game.completeScene();
    },
    setMagnifier(x, y, visible) { ui.setMag(x, y, visible); },
    useHint() {
        if (state.screen !== 'playing' || state.hintsLeft <= 0) return;
        const diffs = sceneMap[state.id].DIFFS;
        const unfound = diffs.map((_, i) => i).filter(i => !state.found.includes(i));
        if (!unfound.length) return;
        state.hintsLeft--; state.hintsUsed++;
        state.hintPulse = { i: unfound[Math.floor(Math.random() * unfound.length)], until: state.timer + 3 };
        hint(); ui.update(state);
    },
    tryMark(gx, gy) {
        click();
        const side = gx >= LEFT_X && gx < LEFT_X + PANEL_W ? 'L' : (gx >= RIGHT_X && gx < RIGHT_X + PANEL_W ? 'R' : null);
        if (!side || gy < PANEL_Y || gy >= PANEL_Y + PANEL_H) return;
        const px = (side === 'L' ? gx - LEFT_X : gx - RIGHT_X), py = gy - PANEL_Y;
        const diffs = sceneMap[state.id].DIFFS;
        const hit = diffs.findIndex((d, i) => !state.found.includes(i) && Math.hypot(d.x - px, d.y - py) <= d.r * 2.2);
        if (hit !== -1) game.markDifference(hit);
        else { state.mistakes++; state.streak = 0; state.timer += 5; state.shake = 0.4; wrong(); ui.showWrongPulse(); ui.update(state); }
    },
    showTitle() { state.screen = 'title'; ambientPad(false); ui.showTitle(); },
    restart() { game.startScene(state.id, state.seed); },
    nextScene() {
        const idx = SCENES.findIndex(s => s.id === state.id);
        if (idx !== -1 && SCENES[idx + 1]) game.startScene(SCENES[idx + 1].id); else game.showTitle();
    },
    completeScene() {
        state.screen = 'complete';
        const sceneData = SCENES.find(s => s.id === state.id);
        const stars = starRating(state.timer * 1000, sceneData.parMs, state.mistakes, state.hintsUsed);
        const p = loadProgress();
        const idx = SCENES.findIndex(s => s.id === state.id);
        const next = SCENES[idx + 1];
        saveProgress({ 
            stars: { ...p.stars, [state.id]: Math.max(p.stars[state.id] || 0, stars) }, 
            bestTimeMs: { ...p.bestTimeMs, [state.id]: Math.min(p.bestTimeMs[state.id] || 3600000, Math.round(state.timer * 1000)) },
            unlocked: next && !p.unlocked.includes(next.id) ? [...p.unlocked, next.id] : p.unlocked
        });
        win(); ui.showOverlay(stars, { time: Math.round(state.timer), mistakes: state.mistakes, hints: state.hintsUsed });
    }
};

ui.setGame(game);
const loop = () => {
    const dt = Math.min(engine.dt || 0, 0.1);
    if (state.screen === 'playing') {
        state.timer += dt; if (state.shake > 0) state.shake -= dt;
        if (engine.pressed.has('ArrowLeft')) state.reticle.x = Math.max(0, state.reticle.x - 320 * dt);
        if (engine.pressed.has('ArrowRight')) state.reticle.x = Math.min(1280, state.reticle.x + 320 * dt);
        if (engine.pressed.has('ArrowUp')) state.reticle.y = Math.max(0, state.reticle.y - 320 * dt);
        if (engine.pressed.has('ArrowDown')) state.reticle.y = Math.min(720, state.reticle.y + 320 * dt);
        if (engine.pressed.has('Enter') || engine.pressed.has(' ')) game.tryMark(state.reticle.x, state.reticle.y);
        if (engine.pressed.has('h')) game.useHint();
        if (engine.pressed.has('m')) setMuted(!isMuted());
        if (engine.pressed.has('Escape')) game.showTitle();
        if (engine.mouse.clicked) game.tryMark(engine.mouse.x, engine.mouse.y);
        game.setMagnifier(engine.mouse.x, engine.mouse.y, (engine.mouse.x >= LEFT_X && engine.mouse.x <= RIGHT_X + PANEL_W));
    }
    drawFrame();
};

['pointerdown', 'keydown'].forEach(e => window.addEventListener(e, () => initAudio(), { once: true }));
const q = parseDebugQuery(); if (q) { applyDebugState(game, q); drawFrame(); engine.stop(); } else { game.showTitle(); engine.start(loop); }