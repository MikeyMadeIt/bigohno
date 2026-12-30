// Progress store: visited / completed algorithms, challenge best scores,
// achievements. Persisted to localStorage under one key; storage is
// injectable so the logic is unit-testable in Node.
export const PROGRESS_KEY = 'bigohno_progress';

// Every lab entry, as "group:algo". Kept in sync with the lab picker groups
// (a unit test cross-checks this against the algorithm meta objects).
export const ALL_ALGO_KEYS = [
  'sorting:bubble', 'sorting:selection', 'sorting:insertion', 'sorting:merge', 'sorting:quick', 'sorting:heap',
  'race:race',
  'searching:linear', 'searching:binary',
  'structures:array', 'structures:stack', 'structures:queue', 'structures:linked',
  'structures:hash', 'structures:heap', 'structures:bst',
  'graphs:bfs', 'graphs:dfs', 'graphs:dijkstra', 'graphs:astar',
];

export const ACHIEVEMENTS = [
  { id: 'first-steps', icon: 'footprints', test: (p) => p.visited.length >= 1 },
  { id: 'explorer', icon: 'compass', test: (p) => p.visited.length >= 10 },
  { id: 'cartographer', icon: 'map', test: (p) => ALL_ALGO_KEYS.every((k) => p.visited.includes(k)) },
  { id: 'finisher', icon: 'flag', test: (p) => p.completed.length >= 5 },
  { id: 'master', icon: 'crown', test: (p) => ALL_ALGO_KEYS.every((k) => p.completed.includes(k)) },
  { id: 'quiz-whiz', icon: 'brain', test: (p) => (p.scores.quiz || 0) >= 8 },
  { id: 'arranger', icon: 'arrow-up-narrow-wide', test: (p) => (p.scores['arrange-complexity'] || 0) >= 6 || (p.scores['arrange-bfs'] || 0) >= 8 || (p.scores['arrange-dfs'] || 0) >= 8 },
  { id: 'coder', icon: 'code-2', test: (p) => (p.scores['playground-sort'] || 0) >= 8 || (p.scores['playground-search'] || 0) >= 8 },
  { id: 'predictor', icon: 'eye', test: (p) => (p.scores.predict || 0) >= 5 },
];

export const emptyProgress = () => ({ visited: [], completed: [], scores: {}, achievements: [] });

const uniqKeys = (v) => (Array.isArray(v) ? [...new Set(v.filter((k) => ALL_ALGO_KEYS.includes(k)))] : []);

export function normalizeProgress(raw) {
  const p = emptyProgress();
  if (!raw || typeof raw !== 'object') return p;
  p.visited = uniqKeys(raw.visited);
  p.completed = uniqKeys(raw.completed);
  if (raw.scores && typeof raw.scores === 'object') {
    for (const [k, v] of Object.entries(raw.scores)) {
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) p.scores[k] = v;
    }
  }
  p.achievements = computeAchievements(p);
  return p;
}

export function computeAchievements(p) {
  return ACHIEVEMENTS.filter((a) => a.test(p)).map((a) => a.id);
}

function defaultStorage() {
  try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch { return null; }
}

export function loadProgress(storage = defaultStorage()) {
  if (!storage) return emptyProgress();
  try { return normalizeProgress(JSON.parse(storage.getItem(PROGRESS_KEY))); }
  catch { return emptyProgress(); }
}

export function saveProgress(p, storage = defaultStorage()) {
  p.achievements = computeAchievements(p);
  if (storage) {
    try { storage.setItem(PROGRESS_KEY, JSON.stringify(p)); } catch { /* private mode etc. */ }
  }
  return p;
}

// Each mutator loads, updates, saves, and returns the fresh progress object.
export function markVisited(key, storage) {
  const p = loadProgress(storage);
  if (ALL_ALGO_KEYS.includes(key) && !p.visited.includes(key)) p.visited.push(key);
  return saveProgress(p, storage);
}
export function markCompleted(key, storage) {
  const p = loadProgress(storage);
  if (ALL_ALGO_KEYS.includes(key)) {
    if (!p.visited.includes(key)) p.visited.push(key);
    if (!p.completed.includes(key)) p.completed.push(key);
  }
  return saveProgress(p, storage);
}
export function recordScore(id, value, storage) {
  const p = loadProgress(storage);
  if (typeof value === 'number' && Number.isFinite(value)) {
    p.scores[id] = Math.max(p.scores[id] || 0, value);
  }
  return saveProgress(p, storage);
}
export function resetProgress(storage = defaultStorage()) {
  if (storage) { try { storage.removeItem(PROGRESS_KEY); } catch { /* ignore */ } }
  return emptyProgress();
}
