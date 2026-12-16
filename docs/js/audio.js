let ctx, master, padGain, muted = false, inited = false;
export const isMuted = () => muted;
export const setMuted = (m) => { muted = !!m; if (padGain) padGain.gain.value = muted ? 0 : 0.1; };
export function initAudio() {
  if (inited) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.connect(ctx.destination);
  padGain = ctx.createGain(); padGain.gain.value = 0; padGain.connect(master);
  inited = true;
}
const playTone = (freq, type, dur, vol, attack = 0.01) => {
  if (!inited || muted) return;
  const osc = ctx.createOscillator(); const g = ctx.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(0, ctx.currentTime);
  g.gain.linearRampToValueAtTime(vol, ctx.currentTime + attack);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(g); g.connect(master); osc.start(); osc.stop(ctx.currentTime + dur);
};
export const click = () => playTone(440, 'sine', 0.1, 0.1);
export const found = () => { playTone(523, 'sine', 0.2, 0.2); setTimeout(() => playTone(784, 'sine', 0.3, 0.2), 100); };
export const wrong = () => playTone(110, 'sawtooth', 0.3, 0.1);
export const hint = () => playTone(880, 'triangle', 0.5, 0.1);
export const win = () => [440, 554, 659, 880].forEach((f, i) => setTimeout(() => playTone(f, 'sine', 0.4, 0.1), i * 100));
export const star = () => playTone(1200, 'sine', 0.1, 0.15);
let padOscs = [];
export const ambientPad = (on) => {
  if (!inited) return;
  if (on && padOscs.length === 0) {
    [220, 330].forEach(f => {
      const o = ctx.createOscillator(); o.frequency.value = f;
      o.connect(padGain); o.start(); padOscs.push(o);
    });
  } else if (!on) {
    padOscs.forEach(o => o.stop()); padOscs = [];
  }
};