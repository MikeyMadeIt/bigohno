// Phase 3 pages: quiz / puzzle / progress / playground / router / catalog.
import test from 'node:test';
import assert from 'node:assert/strict';
import { QUIZ, PUZZLES, scoreQuiz, swapTiles, checkArrangement, shuffled, BFS_ORDER, streakOf } from '../assets/js/pages/challenges.js';
import { SORT_TESTS, SEARCH_TESTS, TEMPLATES, checkSortResult, checkSearchResult,
         runCasesLocally, workerSource, parseValues, runBuiltIn, EXAMPLES,
         PY_TEMPLATES, PY_EXAMPLES, pythonWorkerSource } from '../assets/js/pages/playground.js';
import { ALL_ALGO_KEYS, ACHIEVEMENTS, emptyProgress, normalizeProgress, computeAchievements,
         loadProgress, markVisited, markCompleted, recordScore, resetProgress } from '../assets/js/core/progress.js';
import { parseHash, PAGES } from '../assets/js/pages/router.js';
import { buildCatalog, filterCatalog, LEARN_EXTRA } from '../assets/js/pages/learn.js';
import { SORT_META } from '../assets/js/algorithms/sorting.js';
import { SEARCH_META } from '../assets/js/algorithms/searching.js';
import { GRAPH_META, RACE_META } from '../assets/js/algorithms/trees-graphs.js';
import { STRINGS, STRUCT_META } from '../assets/js/core/i18n.js';

const fakeStorage = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
};

test('router parses page hashes only', () => {
  assert.deepEqual(PAGES, ['home', 'lab', 'playground', 'challenges', 'learn', 'progress']);
  for (const p of PAGES) assert.equal(parseHash('#' + p), p);
  assert.equal(parseHash('#/learn'), 'learn');
  assert.equal(parseHash(''), null);
  assert.equal(parseHash('#nope'), null);
  assert.equal(parseHash(null), null);
});

test('quiz: 10 bilingual MCQ, scoring', () => {
  assert.equal(QUIZ.length, 10);
  for (const q of QUIZ) {
    for (const lang of ['en', 'tl']) {
      assert.ok(q.q[lang] && q.explain[lang]);
      assert.equal(q.options[lang].length, 4);
    }
    assert.ok(q.answer >= 0 && q.answer < 4);
  }
  assert.equal(scoreQuiz(QUIZ.map((q) => q.answer)), 10);
  assert.equal(scoreQuiz(QUIZ.map((q) => (q.answer + 1) % 4)), 0);
  assert.equal(scoreQuiz([]), 0);
});

test('arrange puzzles: scramble unsolved, swap + check', () => {
  for (const [id, puzzle] of Object.entries(PUZZLES)) {
    assert.deepEqual([...puzzle.scramble].sort(), [...puzzle.expected].sort(), id);
    assert.equal(checkArrangement(puzzle.scramble, puzzle.expected).perfect, false, id);
    assert.equal(checkArrangement(puzzle.expected, puzzle.expected).perfect, true, id);
  }
  assert.equal(BFS_ORDER[0], 'A');
  assert.equal(BFS_ORDER.length, 8);
  assert.deepEqual(swapTiles(['a', 'b', 'c'], 0, 2), ['c', 'b', 'a']);
  const sh = shuffled(PUZZLES.complexity.expected, () => 0.42);
  assert.deepEqual([...sh].sort(), [...PUZZLES.complexity.expected].sort());
  assert.notDeepEqual(sh, PUZZLES.complexity.expected);
});

test('progress: visit/complete/score/achievements/reset with fake storage', () => {
  const st = fakeStorage();
  assert.deepEqual(loadProgress(st), emptyProgress());
  markVisited('sorting:bubble', st);
  markVisited('sorting:bubble', st); // dedupe
  markVisited('bogus:key', st); // ignored
  let p = loadProgress(st);
  assert.deepEqual(p.visited, ['sorting:bubble']);
  assert.ok(p.achievements.includes('first-steps'));
  markCompleted('sorting:bubble', st);
  recordScore('quiz', 9, st);
  recordScore('quiz', 4, st); // best only
  p = loadProgress(st);
  assert.deepEqual(p.completed, ['sorting:bubble']);
  assert.equal(p.scores.quiz, 9);
  assert.ok(p.achievements.includes('quiz-whiz'));
  resetProgress(st);
  assert.deepEqual(loadProgress(st), emptyProgress());
});

test('progress: normalize junk + achievement thresholds', () => {
  assert.deepEqual(normalizeProgress(null), emptyProgress());
  assert.deepEqual(normalizeProgress('junk'), emptyProgress());
  const p = normalizeProgress({ visited: ['sorting:bubble', 'x:y', 3], scores: { quiz: 'a', predict: 7 } });
  assert.deepEqual(p.visited, ['sorting:bubble']);
  assert.deepEqual(p.scores, { predict: 7 });
  assert.ok(computeAchievements({ visited: ALL_ALGO_KEYS, completed: ALL_ALGO_KEYS, scores: {} })
    .includes('master'));
  assert.equal(ACHIEVEMENTS.length, 9);
});

test('progress keys match lab catalog groups (6/1/2/7/4 = 20)', () => {
  const expected = [
    ...Object.keys(SORT_META).map((id) => `sorting:${id}`),
    ...Object.keys(RACE_META).map((id) => `race:${id}`),
    ...Object.keys(SEARCH_META).map((id) => `searching:${id}`),
    ...Object.keys(STRUCT_META).map((id) => `structures:${id}`),
    ...Object.keys(GRAPH_META).map((id) => `graphs:${id}`),
  ];
  assert.deepEqual([...ALL_ALGO_KEYS].sort(), expected.sort());
});

test('playground checkers', () => {
  assert.equal(checkSortResult([3, 1, 2], [1, 2, 3]), true);
  assert.equal(checkSortResult([3, 1, 2], [1, 2]), false);
  assert.equal(checkSortResult([3, 1, 2], [1, 2, 2]), false); // wrong multiset
  assert.equal(checkSortResult([3, 1, 2], [3, 2, 1]), false); // unsorted
  assert.equal(checkSortResult([], []), true);
  assert.equal(checkSearchResult([1, 2, 3], 2, 1), true);
  assert.equal(checkSearchResult([1, 2, 3], 9, -1), true);
  assert.equal(checkSearchResult([1, 2, 3], 9, 0), false);
  assert.equal(checkSearchResult([5, 5], 5, 1), true); // any duplicate
  assert.equal(checkSearchResult([1], 2, 0.5), false);
});

test('playground templates pass all cases; broken code fails', () => {
  const sort = new Function(TEMPLATES.sort + '; return sort;')();
  const search = new Function(TEMPLATES.search + '; return search;')();
  assert.ok(runCasesLocally('sort', sort).every((r) => r.pass));
  assert.ok(runCasesLocally('search', search).every((r) => r.pass));
  assert.equal(SORT_TESTS.length, 8);
  assert.equal(SEARCH_TESTS.length, 8);
  const inPlace = (a) => { a.sort((x, y) => x - y); }; // returns undefined
  assert.ok(runCasesLocally('sort', inPlace).every((r) => r.pass));
  assert.ok(runCasesLocally('sort', (a) => a).some((r) => !r.pass));
  assert.ok(runCasesLocally('search', () => -1).some((r) => !r.pass));
  const boom = runCasesLocally('sort', () => { throw new Error('boom'); });
  assert.ok(boom.every((r) => !r.pass && r.error === 'boom'));
});

test('worker source embeds code, cases, no-network guards', () => {
  const src = workerSource('sort', 'function sort(a){ return a; }');
  assert.match(src, /self\.fetch = undefined/);
  assert.match(src, /postMessage/);
  assert.match(src, /empty array/);
  assert.doesNotThrow(() => new Function(src.replace('self.postMessage', 'void')));
});

test('custom tester: parse + built-ins', () => {
  assert.deepEqual(parseValues('42, 7 19'), [42, 7, 19]);
  assert.equal(parseValues(''), null);
  assert.equal(parseValues('a,b'), null);
  assert.equal(parseValues(Array(41).fill(1).join(',')), null);
  const sorted = runBuiltIn('sorting', 'quick', [42, 7, 19, 73, 5]);
  assert.deepEqual(sorted.result, [5, 7, 19, 42, 73]);
  assert.ok(sorted.cmp > 0 && sorted.steps > 0);
  const found = runBuiltIn('searching', 'binary', [42, 7, 19, 73, 5], 19);
  assert.equal(found.result[found.found], 19);
  const missing = runBuiltIn('searching', 'linear', [1, 2, 3], 9);
  assert.equal(missing.found, -1);
});

test('playground examples: non-blank pass all cases', () => {
  for (const [id, code] of Object.entries(EXAMPLES.sort)) {
    if (id === 'blank') continue;
    assert.ok(runCasesLocally('sort', new Function(code + '; return sort;')()).every((r) => r.pass), id);
  }
  for (const [id, code] of Object.entries(EXAMPLES.search)) {
    if (id === 'blank') continue;
    assert.ok(runCasesLocally('search', new Function(code + '; return search;')()).every((r) => r.pass), id);
  }
});

test('playground python: templates/examples + lazy Pyodide worker', () => {
  assert.match(PY_TEMPLATES.sort, /def sort\(a\):/);
  assert.match(PY_TEMPLATES.search, /def search\(a, target\):/);
  assert.deepEqual(Object.keys(PY_EXAMPLES.sort), Object.keys(EXAMPLES.sort));
  assert.deepEqual(Object.keys(PY_EXAMPLES.search), Object.keys(EXAMPLES.search));
  const src = pythonWorkerSource();
  assert.match(src, /cdn\.jsdelivr\.net\/pyodide\/v0\.26\.4/);
  assert.match(src, /loadPyodide/);
  assert.match(src, /<playground>/);
});

test('learn catalog: 19 cards, bilingual, filterable', () => {
  for (const lang of ['en', 'tl']) {
    const catalog = buildCatalog(lang);
    assert.equal(catalog.length, 19);
    for (const e of catalog) {
      assert.ok(e.name && e.desc && e.how && e.use && e.codeJs, `${lang} ${e.key}`);
      assert.ok(e.best && e.avg && e.worst && e.space, e.key);
    }
    assert.equal(filterCatalog(catalog, 'sorting').length, 6);
    assert.equal(filterCatalog(catalog, 'searching').length, 2);
    assert.equal(filterCatalog(catalog, 'structures').length, 7);
    assert.equal(filterCatalog(catalog, 'graphs').length, 4);
    assert.equal(filterCatalog(catalog, 'all').length, 19);
  }
  assert.equal(Object.keys(LEARN_EXTRA).length, 19);
});

test('i18n EN/TL key parity', () => {
  assert.deepEqual(Object.keys(STRINGS.en).sort(), Object.keys(STRINGS.tl).sort());
});

test('challenges: streak counts trailing correct answers', () => {
  const run = QUIZ.map((_, qi) => ({ qi, options: [0, 1, 2, 3] }));
  const right = QUIZ.map((q) => q.answer);
  assert.equal(streakOf(right, run), 10);
  assert.equal(streakOf([right[0], (right[1] + 1) % 4, right[2], right[3]], run), 2);
  assert.equal(streakOf([], run), 0);
});
