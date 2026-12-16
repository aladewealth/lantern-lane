export const SCENES = [
  { id: 'night-market', title: 'Night Market', parMs: 180000, diffs: 10 },
  { id: 'harbor-dawn', title: 'Harbor Dawn', parMs: 180000, diffs: 9 },
  { id: 'cabin-snowfall', title: 'Cabin Snowfall', parMs: 210000, diffs: 10 },
  { id: 'rooftop-garden', title: 'Rooftop Garden', parMs: 200000, diffs: 11 },
  { id: 'midnight-diner', title: 'Midnight Diner', parMs: 220000, diffs: 11 }
];

const STORAGE_KEY = 'lantern-lane-progress-v1';
const DEFAULT_STATE = {
  stars: {},
  bestTimeMs: {},
  soundOn: true,
  unlocked: ['night-market']
};

export function loadProgress() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? { ...DEFAULT_STATE, ...JSON.parse(data) } : DEFAULT_STATE;
  } catch (e) {
    return DEFAULT_STATE;
  }
}

export function saveProgress(patch) {
  const current = loadProgress();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, ...patch }));
  } catch (e) {}
}

export function starRating(elapsedMs, parMs, mistakes, hints) {
  if (mistakes > 3 || hints > 2) return 1;
  if (elapsedMs <= parMs) return 3;
  if (elapsedMs <= parMs * 1.5) return 2;
  return 1;
}