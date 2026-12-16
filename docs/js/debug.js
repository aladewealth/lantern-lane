import { SCENES } from './state.js';
import { default as sceneMap } from './scenes/index.js';

export function parseDebugQuery() {
  const params = new URLSearchParams(location.search);
  if (!params.has('shot')) return null;
  return { shot: params.get('shot'), seed: parseInt(params.get('seed') || '1') };
}

export function applyDebugState(game, { shot, seed }) {
  const scene = SCENES.find(s => shot.startsWith(s.id));
  if (!scene) { game.showTitle(); return; }
  
  const suffix = shot.slice(scene.id.length + 1);
  if (suffix === 'start') {
    game.startScene(scene.id, seed);
  } else if (suffix === 'play') {
    game.startScene(scene.id, seed);
    const n = Math.min(Math.max(2, seed % 5) + 2, sceneMap[scene.id].DIFFS.length - 2);
    for (let i = 0; i < n; i++) game.markDifference(i);
  } else if (suffix === 'magnifier') {
    game.startScene(scene.id, seed);
    const n = Math.max(1, seed % 3);
    for (let i = 0; i < n; i++) game.markDifference(i);
    game.setMagnifier(300, 400, true);
  } else if (suffix === 'complete') {
    game.startScene(scene.id, seed);
    sceneMap[scene.id].DIFFS.forEach((_, i) => game.markDifference(i));
  } else {
    game.showTitle();
  }
}