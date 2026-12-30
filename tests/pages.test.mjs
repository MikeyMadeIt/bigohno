// Phase 3 pages: quiz / puzzle / progress / playground / router / catalog.
import test from 'node:test';
import assert from 'node:assert/strict';
import { QUIZ, PUZZLES, scoreQuiz, swapTiles, checkArrangement, shuffled, BFS_ORDER, streakOf, buildQuizRun, makeComplexityPuzzle, makeGraphPuzzle, GENERATORS } from '../assets/js/pages/challenges.js';
import { SORT_TESTS, SEARCH_TESTS, TEMPLATES, checkSortResult, checkSearchResult,
         runCasesLocally, workerSource, parseValues, runBuiltIn, EXAMPLES,
         PY_TEMPLATES, PY_EXAMPLES, pythonWorkerSource } from '../assets/js/pages/playground.js';
import { ALL_ALGO_KEYS, ACHIEVEMENTS, emptyProgress, normalizeProgress, computeAchievements,
         loadProgress, markVisited, markCompleted, recordScore, resetProgress } from '../assets/js/core/progress.js';
import { parseHash, PAGES } from '../assets/js/pages/router.js';
import { buildCatalog, filterCatalog, searchCatalog, LEARN_EXTRA, CODE_LANGS } from '../assets/js/pages/learn.js';
import { SORT_META } from '../assets/js/algorithms/sorting.js';
import { SEARCH_META } from '../assets/js/algorithms/searching.js';
import { GRAPH_META, RACE_META } from '../assets/js/algorithms/trees-graphs.js';
import { STRINGS, STRUCT_META } from '../assets/js/core/i18n.js';

const fakeStorage = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
};

test('router parses page hashes only', () => {
  assert.deepEqual(PAGES, ['home', 'lab', 'playground', 'challenges', 'learn', 'progress', 'privacy', 'terms']);
  for (const p of PAGES) assert.equal(parseHash('#' + p), p);
  assert.equal(parseHash('#/learn'), 'learn');
  assert.equal(parseHash(''), null);
  assert.equal(parseHash('#nope'), null);
  assert.equal(parseHash(null), null);
});

test('quiz: concept bank bilingual MCQ, scoring', () => {
  assert.ok(QUIZ.length >= 16);
  for (const q of QUIZ) {
    for (const lang of ['en', 'tl']) {
      assert.ok(q.q[lang] && q.explain[lang]);
      assert.equal(q.options[lang].length, 4);
    }
    assert.ok(q.answer >= 0 && q.answer < 4);
  }
  assert.equal(scoreQuiz(QUIZ.map((q) => q.answer)), QUIZ.length);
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

test('learn snippets: all 19 have Python/JS/Java/C++ code', () => {
  assert.deepEqual(CODE_LANGS.map((l) => l.id), ['py', 'js', 'java', 'cpp']);
  for (const e of buildCatalog('en')) {
    for (const { id } of CODE_LANGS) {
      assert.ok(Array.isArray(e.codes[id]) && e.codes[id].length >= 3, `${e.key} ${id}`);
      assert.ok(e.codes[id].join('\n').trim().length > 20, `${e.key} ${id}`);
    }
    // Java/C++ must be real translations, not the Python fallback.
    assert.notEqual(e.codes.java.join('\n'), e.codes.py.join('\n'), e.key);
    assert.notEqual(e.codes.cpp.join('\n'), e.codes.py.join('\n'), e.key);
  }
});

test('learn search: name/desc/complexity, empty query = all', () => {
  const catalog = buildCatalog('en');
  assert.equal(searchCatalog(catalog, '').length, 19);
  assert.ok(searchCatalog(catalog, 'dijkstra').some((e) => e.key === 'graphs:dijkstra'));
  assert.ok(searchCatalog(catalog, 'PIVOT').some((e) => e.key === 'sorting:quick'));
  assert.equal(searchCatalog(catalog, 'zzzznope').length, 0);
});

test('i18n EN/TL key parity', () => {
  assert.deepEqual(Object.keys(STRINGS.en).sort(), Object.keys(STRINGS.tl).sort());
});

test('challenges: streak counts trailing correct answers', () => {
  const run = QUIZ.map((q) => ({ ...q }));
  const right = QUIZ.map((q) => q.answer);
  assert.equal(streakOf(right, run), QUIZ.length);
  assert.equal(streakOf([right[0], (right[1] + 1) % 4, right[2], right[3]], run), 2);
  assert.equal(streakOf([], run), 0);
});

test('generated quiz: fresh questions every run, valid options', () => {
  assert.ok(GENERATORS.length >= 18);
  const runs = new Set();
  for (let i = 0; i < 120; i++) {
    const run = buildQuizRun(QUIZ);
    assert.equal(run.length, 10);
    assert.equal(new Set(run.map((q) => q.q.en)).size, 10, 'no dup questions in a run');
    assert.ok(run.filter((q) => q.kind !== 'concept').length >= 7, 'mostly generated');
    for (const q of run) {
      for (const lang of ['en', 'tl']) {
        assert.ok(q.q[lang] && q.explain[lang]);
        assert.equal(q.options[lang].length, 4);
        assert.equal(new Set(q.options[lang]).size, 4, q.q.en);
      }
      assert.ok(q.answer >= 0 && q.answer < 4);
    }
    runs.add(run.map((q) => q.q.en).join('|'));
  }
  assert.ok(runs.size >= 115, `runs differ (${runs.size}/120 unique)`);
});

test('generated answers: brute-force spot checks', () => {
  // Deterministic rng so failures reproduce.
  let seed = 42;
  const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  let checked = 0;
  for (let i = 0; i < 400 && checked < 60; i++) {
    const run = buildQuizRun(QUIZ, rng);
    for (const q of run) {
      const ans = q.options.en[q.answer];
      let m;
      if ((m = q.q.en.match(/^Hash table with h\(k\) = k mod (\d+): which bucket does key (\d+)/))) {
        assert.equal(Number(ans), Number(m[2]) % Number(m[1]), q.q.en); checked++;
      } else if ((m = q.q.en.match(/^Linear Search for (\d+) in \[([\d, ]+)\]/))) {
        const a = m[2].split(',').map(Number), idx = a.indexOf(Number(m[1]));
        assert.equal(Number(ans), idx === -1 ? a.length : idx + 1, q.q.en); checked++;
      } else if ((m = q.q.en.match(/^Insert ([\d, ]+) into a max-heap/))) {
        assert.equal(Number(ans), Math.max(...m[1].split(',').map(Number)), q.q.en); checked++;
      } else if ((m = q.q.en.match(/^Selection Sort on (\d+) elements/))) {
        const n = Number(m[1]); assert.equal(Number(ans), (n * (n - 1)) / 2, q.q.en); checked++;
      } else if ((m = q.q.en.match(/pivot = last element \((\d+)\)/))) {
        const a = q.q.en.match(/\[([\d, ]+)\]/)[1].split(',').map(Number);
        assert.equal(Number(ans), a.filter((v) => v < Number(m[1])).length, q.q.en); checked++;
      }
    }
  }
  assert.ok(checked >= 25, `brute-checked ${checked} generated answers`);
});

test('arrange variants: complexity subsets + graph starts differ', () => {
  const ladder = ['O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n!)'];
  const variants = new Set(), starts = new Set();
  for (let i = 0; i < 80; i++) {
    const c = makeComplexityPuzzle();
    assert.equal(c.expected.length, 6);
    const idx = c.expected.map((x) => ladder.indexOf(x));
    assert.ok(idx.every((v, j) => j === 0 || v > idx[j - 1]), 'ladder order');
    assert.equal(checkArrangement(c.scramble, c.expected).perfect, false);
    variants.add(c.expected.join(','));
    for (const kind of ['bfs', 'dfs']) {
      const g = makeGraphPuzzle(kind);
      assert.equal(g.expected.length, 8);
      assert.equal(g.expected[0], g.start);
      assert.equal(new Set(g.expected).size, 8);
      assert.equal(checkArrangement(g.scramble, g.expected).perfect, false);
      starts.add(g.start);
    }
  }
  assert.ok(variants.size > 20, `complexity variants ${variants.size}`);
  assert.ok(starts.size >= 6, `graph starts ${[...starts]}`);
});
