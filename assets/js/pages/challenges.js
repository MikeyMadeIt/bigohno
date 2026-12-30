// Challenges: complexity quiz (10 MCQ), arrange puzzles (tap-to-swap),
// and a Predict-mode entry card. Scores save to progress.
import { bfsSteps } from '../algorithms/trees-graphs.js';
import { buildQuizRun, makeComplexityPuzzle, makeGraphPuzzle } from './quiz-bank.js';
export { buildQuizRun, makeComplexityPuzzle, makeGraphPuzzle, GENERATORS } from './quiz-bank.js';
import { recordScore, loadProgress } from '../core/progress.js';
import { countUpAll } from '../core/motion.js?v=48';

export const QUIZ = [
  { q: { en: 'What is the average time complexity of Bubble Sort?', tl: 'Ano ang average time complexity ng Bubble Sort?' },
    options: { en: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], tl: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'] }, answer: 2,
    explain: { en: 'Nested passes compare roughly n²/2 pairs, so average and worst are O(n²).', tl: 'Halos n²/2 pares ang kinukumpara ng nested passes, kaya O(n²) ang average at worst.' } },
  { q: { en: 'Binary Search runs in O(log n) — but only if the array is…', tl: 'O(log n) ang Binary Search — pero kailangan munang ang array ay…' },
    options: { en: ['shuffled', 'sorted', 'reversed', 'full of duplicates'], tl: ['na-shuffle', 'naka-sort', 'baligtad', 'puno ng duplicates'] }, answer: 1,
    explain: { en: 'Throwing away half each step only works when order tells you which half can hold the target.', tl: 'Gumagana lang ang pagtapon ng kalahati kung sinasabi ng ayos kung aling kalahati ang maaaring may target.' } },
  { q: { en: 'Average lookup time in a hash table?', tl: 'Average lookup time sa hash table?' },
    options: { en: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'], tl: ['O(n)', 'O(log n)', 'O(1)', 'O(n²)'] }, answer: 2,
    explain: { en: 'The hash jumps straight to a bucket; chains stay short on average, so O(1). Worst case is O(n).', tl: 'Dumidiretso ang hash sa bucket; maikli ang chains sa average, kaya O(1). O(n) ang worst case.' } },
  { q: { en: 'How much extra space does Merge Sort use?', tl: 'Gaano karaming extra space ang gamit ng Merge Sort?' },
    options: { en: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], tl: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'] }, answer: 2,
    explain: { en: 'Merging needs a temporary copy of the pieces — O(n) extra space for guaranteed O(n log n) time.', tl: 'Kailangan ng merging ng pansamantalang kopya ng mga piraso — O(n) extra space kapalit ng garantiyang O(n log n).' } },
  { q: { en: 'Which structure drives BFS?', tl: 'Anong structure ang nagpapatakbo sa BFS?' },
    options: { en: ['Stack', 'Queue', 'Heap', 'Hash table'], tl: ['Stack', 'Queue', 'Heap', 'Hash table'] }, answer: 1,
    explain: { en: 'A queue (FIFO) visits nodes level by level. A stack would give DFS instead.', tl: 'Queue (FIFO) ang bumibisita level by level. Stack naman ang magbibigay ng DFS.' } },
  { q: { en: 'Dijkstra repeatedly settles the closest node using a…', tl: 'Paulit-ulit na sine-settle ng Dijkstra ang pinakamalapit na node gamit ang…' },
    options: { en: ['queue', 'stack', 'priority queue (heap)', 'linked list'], tl: ['queue', 'stack', 'priority queue (heap)', 'linked list'] }, answer: 2,
    explain: { en: 'A min-heap priority queue always hands over the cheapest frontier node in O(log V).', tl: 'Ang min-heap priority queue ang laging nagbibigay ng pinakamurang frontier node sa O(log V).' } },
  { q: { en: 'Push 1, 2, 3 onto a stack. What does pop() return?', tl: 'I-push ang 1, 2, 3 sa stack. Ano ang ibabalik ng pop()?' },
    options: { en: ['1', '2', '3', 'null'], tl: ['1', '2', '3', 'null'] }, answer: 2,
    explain: { en: 'Stacks are LIFO — last in (3) is first out.', tl: 'LIFO ang stack — ang huling pumasok (3) ang unang lalabas.' } },
  { q: { en: 'Quick Sort hits its O(n²) worst case when…', tl: 'Naaabot ng Quick Sort ang O(n²) worst case kapag…' },
    options: { en: ['the array is random', 'pivots are always extreme (e.g. sorted input, last-element pivot)', 'there are duplicates', 'n is small'], tl: ['random ang array', 'laging extreme ang pivot (hal. naka-sort na input, huling element ang pivot)', 'may duplicates', 'maliit ang n'] }, answer: 1,
    explain: { en: 'Extreme pivots split off one element at a time: n + (n−1) + … = O(n²). Random pivots avoid this.', tl: 'Isang element lang ang nahihiwalay ng extreme pivot bawat ikot: n + (n−1) + … = O(n²). Iniiwasan ito ng random pivot.' } },
  { q: { en: 'Which BST traversal prints values in sorted order?', tl: 'Aling BST traversal ang naglalabas ng values nang naka-sort?' },
    options: { en: ['Preorder', 'Inorder', 'Postorder', 'Level order'], tl: ['Preorder', 'Inorder', 'Postorder', 'Level order'] }, answer: 1,
    explain: { en: 'Inorder = left, node, right — smaller, then self, then bigger, recursively: sorted.', tl: 'Inorder = kaliwa, node, kanan — mas maliit, sarili, mas malaki, recursively: naka-sort.' } },
  { q: { en: 'Which grows slowest as n gets huge?', tl: 'Alin ang pinakamabagal lumaki habang lumalaki ang n?' },
    options: { en: ['O(n)', 'O(n log n)', 'O(log n)', 'O(2ⁿ)'], tl: ['O(n)', 'O(n log n)', 'O(log n)', 'O(2ⁿ)'] }, answer: 2,
    explain: { en: 'log n barely moves: doubling n adds just one step. 2ⁿ explodes — "big oh no" indeed.', tl: 'Halos hindi gumagalaw ang log n: isang step lang ang dagdag kapag dinoble ang n. Sumasabog ang 2ⁿ — "big oh no" talaga.' } },
  { q: { en: 'A* differs from Dijkstra because it also uses…', tl: 'Iba ang A* sa Dijkstra dahil gumagamit din ito ng…' },
    options: { en: ['a heuristic estimate to the goal', 'a stack', 'random pivots', 'sorting first'], tl: ['heuristic estimate papunta sa goal', 'stack', 'random pivots', 'pag-sort muna'] }, answer: 0,
    explain: { en: 'A* ranks by f = g + h: cost so far plus estimated cost left, so it heads toward the goal.', tl: 'f = g + h ang basehan ng A*: gastos so far plus tantyang natitira, kaya dumidiretso ito sa goal.' } },
  { q: { en: 'Amortized O(1) append means…', tl: 'Ang amortized O(1) append ay nangangahulugang…' },
    options: { en: ['every append is O(1)', 'rare O(n) resizes average out to O(1) per append', 'append is O(log n)', 'the array never grows'], tl: ['bawat append ay O(1)', 'ang bihirang O(n) resize ay nag-a-average sa O(1) bawat append', 'O(log n) ang append', 'hindi lumalaki ang array'] }, answer: 1,
    explain: { en: 'Doubling resizes cost O(n) rarely; spread over n appends that is O(1) each on average.', tl: 'Bihira ang O(n) na doubling resize; ikalat sa n appends, O(1) bawat isa sa average.' } },
  { q: { en: 'Which sort is stable and O(n log n) worst-case?', tl: 'Aling sort ang stable at O(n log n) worst-case?' },
    options: { en: ['Quick Sort', 'Heap Sort', 'Merge Sort', 'Selection Sort'], tl: ['Quick Sort', 'Heap Sort', 'Merge Sort', 'Selection Sort'] }, answer: 2,
    explain: { en: 'Merge Sort keeps equal elements in order and never degrades — at O(n) extra space.', tl: 'Pinapanatili ng Merge Sort ang order ng magkapantay at hindi bumabagsak — kapalit ng O(n) extra space.' } },
  { q: { en: 'In a binary heap stored in an array, children of index i are at…', tl: 'Sa binary heap na nasa array, ang children ng index i ay nasa…' },
    options: { en: ['i+1 and i+2', '2i+1 and 2i+2', 'i/2 and i/2+1', '2i and 2i+1'], tl: ['i+1 at i+2', '2i+1 at 2i+2', 'i/2 at i/2+1', '2i at 2i+1'] }, answer: 1,
    explain: { en: '0-based heap layout: left = 2i+1, right = 2i+2, parent = (i−1)/2.', tl: '0-based heap layout: kaliwa = 2i+1, kanan = 2i+2, parent = (i−1)/2.' } },
  { q: { en: 'DFS preorder on a tree is the same idea as…', tl: 'Ang DFS preorder sa tree ay kapareho ng ideya ng…' },
    options: { en: ['level-order traversal', 'inorder traversal', 'stack-based exploration', 'binary search'], tl: ['level-order traversal', 'inorder traversal', 'stack-based exploration', 'binary search'] }, answer: 2,
    explain: { en: 'DFS dives deep first, exactly what a stack (or recursion) does.', tl: 'Lumalalim muna ang DFS, eksaktong ginagawa ng stack (o recursion).' } },
  { q: { en: 'Why can a hash table degrade to O(n) lookup?', tl: 'Bakit maaaring bumagsak sa O(n) ang hash table lookup?' },
    options: { en: ['too many buckets', 'all keys collide into one chain', 'keys are strings', 'the table is sorted'], tl: ['sobrang daming bucket', 'lahat ng key ay nag-collide sa isang chain', 'strings ang keys', 'naka-sort ang table'] }, answer: 1,
    explain: { en: 'If every key hashes to the same bucket, lookup walks one long chain: O(n).', tl: 'Kung iisang bucket ang bagsak ng lahat ng key, isang mahabang chain ang lalakarin: O(n).' } },
];

export const COMPLEXITY_ORDER = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'];
export const BFS_ORDER = (() => {
  const steps = bfsSteps('A');
  return steps[steps.length - 1].visited;
})();

export const PUZZLES = {
  complexity: { expected: COMPLEXITY_ORDER, scramble: ['O(n)', 'O(1)', 'O(n²)', 'O(log n)', 'O(2ⁿ)', 'O(n log n)'] },
  bfs: { expected: BFS_ORDER, scramble: [...BFS_ORDER].reverse() },
};

export function scoreQuiz(answers, quiz = QUIZ) {
  return quiz.reduce((s, q, i) => s + (answers[i] === q.answer ? 1 : 0), 0);
}
export function swapTiles(order, i, j) {
  const next = [...order];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}
export function checkArrangement(order, expected) {
  const per = order.map((v, i) => v === expected[i]);
  return { per, correct: per.filter(Boolean).length, total: expected.length, perfect: per.every(Boolean) };
}
export function shuffled(order, rng = Math.random) {
  const a = [...order];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.every((v, i) => v === order[i]) && a.length > 1 ? swapTiles(a, 0, 1) : a;
}

/* ---------------- UI ---------------- */
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const reducedMotion = () => typeof matchMedia !== 'undefined'
  && matchMedia('(prefers-reduced-motion: reduce)').matches;

// Quiz runs are generated fresh (quiz-bank.js): new parameters every run.
const state = {
  tab: 'quiz',
  run: buildQuizRun(QUIZ), quizIdx: 0, answers: [], quizDone: false,
  puzzle: 'complexity', puzzleData: makeComplexityPuzzle(),
  order: null,
  selected: null, checked: null, moves: 0, hint: null, swapped: [],
};
state.order = [...state.puzzleData.scramble];
function newPuzzleData(type) {
  return type === 'complexity' ? makeComplexityPuzzle() : makeGraphPuzzle(type);
}

export function streakOf(answers, run) {
  let streak = 0;
  for (let i = 0; i < answers.length; i++) {
    if (answers[i] === undefined) break;
    streak = answers[i] === run[i].answer ? streak + 1 : 0;
  }
  return streak;
}

function popIn(el) {
  if (!el || reducedMotion() || !el.animate) return;
  el.animate(
    [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
    { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' },
  );
}

function renderScores(ctx) {
  const t = ctx.t(), s = loadProgress().scores, box = $('#chalScores');
  if (!box) return;
  const cell = (label, val) => `<div class="chal-score"><b class="mono">${val}</b><span>${esc(label)}</span></div>`;
  box.innerHTML =
    cell(t.chalQuiz, s.quiz !== undefined ? `${s.quiz}/10` : '—')
    + cell(t.arrangeComplexityShort, s['arrange-complexity'] !== undefined ? `${s['arrange-complexity']}/6` : '—')
    + cell(t.arrangeBfsShort, s['arrange-bfs'] !== undefined ? `${s['arrange-bfs']}/8` : '—')
    + cell(t.chalPredict, s.predict !== undefined ? `${s.predict}` : '—');
  countUpAll(box);
}

function renderTabs(ctx) {
  const t = ctx.t(), box = $('#chalTabs');
  if (!box) return;
  const tabs = [
    ['quiz', 'brain', t.chalQuiz], ['arrange', 'arrow-up-narrow-wide', t.chalArrange],
    ['predict', 'eye', t.chalPredict],
  ];
  box.innerHTML = tabs.map(([id, icon, label]) =>
    `<button type="button" role="tab" data-chal-tab="${id}" aria-selected="${state.tab === id}" class="${state.tab === id ? 'active' : ''}">
       <i data-lucide="${icon}"></i><span>${esc(label)}</span></button>`).join('');
  box.querySelectorAll('[data-chal-tab]').forEach((b) => b.addEventListener('click', () => {
    if (state.tab === b.dataset.chalTab) return;
    state.tab = b.dataset.chalTab;
    renderTabs(ctx); showPanel(ctx);
  }));
  ctx.icons();
}

function showPanel(ctx) {
  document.querySelectorAll('[data-chal-panel]').forEach((p) => {
    p.hidden = p.dataset.chalPanel !== state.tab;
  });
  popIn(document.querySelector(`[data-chal-panel="${state.tab}"]`));
}

function renderQuiz(ctx) {
  const t = ctx.t(), lang = ctx.lang(), box = $('#quizCard');
  const best = loadProgress().scores.quiz;
  if (state.quizDone) {
    const score = state.run.reduce((s, item, i) => s + (state.answers[i] === item.answer ? 1 : 0), 0);
    const verdict = score >= 8 ? t.quizVerdictHigh : score >= 5 ? t.quizVerdictMid : t.quizVerdictLow;
    box.innerHTML = `
      <div class="chal-result">
        <p class="chal-big mono">${score}<small>/${state.run.length}</small></p>
        <p class="chal-verdict">${esc(verdict)}${best !== undefined ? ` · ${esc(t.bestScore)} ${best}/${state.run.length}` : ''}</p>
        <div class="card-actions chal-actions">
          <button type="button" class="chip-btn primary" id="quizRestart"><i data-lucide="rotate-ccw"></i>${esc(t.retryShuffle)}</button>
          <button type="button" class="chip-btn" id="quizLearn"><i data-lucide="book-open"></i>${esc(t.openLearn)}</button>
          <button type="button" class="chip-btn" id="quizProgress"><i data-lucide="chart-no-axes-column"></i>${esc(t.viewProgress)}</button>
        </div>
      </div>
      <h4 class="chal-review-t">${esc(t.reviewTitle)}</h4>
      <ol class="chal-review">${state.run.map((q, i) => {
        const ok = state.answers[i] === q.answer;
        return `<li class="${ok ? 'ok' : 'bad'}">
          <span class="chal-review-ic"><i data-lucide="${ok ? 'check' : 'x'}"></i></span>
          <div><p>${esc(q.q[lang])}</p>
          <p class="chal-review-a">${ok
            ? `${esc(t.correctAnswer)}: <b>${esc(q.options[lang][q.answer])}</b>`
            : `${esc(t.yourAnswer)}: <b>${esc(q.options[lang][state.answers[i]] ?? '—')}</b> · ${esc(t.correctAnswer)}: <b>${esc(q.options[lang][q.answer])}</b>`}</p>
          <p class="chal-review-e">${esc(q.explain[lang])}</p></div></li>`;
      }).join('')}</ol>`;
    $('#quizRestart').addEventListener('click', () => {
      state.run = buildQuizRun(QUIZ); state.quizIdx = 0; state.answers = []; state.quizDone = false;
      renderQuiz(ctx); popIn(box);
    });
    $('#quizLearn').addEventListener('click', () => { location.hash = 'learn'; });
    $('#quizProgress').addEventListener('click', () => { location.hash = 'progress'; });
    ctx.icons();
    return;
  }
  const q = state.run[state.quizIdx];
  const picked = state.answers[state.quizIdx];
  const answered = state.answers.filter((a) => a !== undefined).length;
  const scoreSoFar = state.run.reduce((s, it, i) => s + (state.answers[i] === it.answer ? 1 : 0), 0);
  const streak = streakOf(state.answers, state.run);
  box.innerHTML = `
    <div class="chal-meta mono">
      <span>${esc(t.question)} ${state.quizIdx + 1}/${state.run.length}</span>
      <span>${esc(t.scoreSoFar)} ${scoreSoFar}/${answered}</span>
      ${streak >= 2 ? `<span class="chal-streak"><i data-lucide="flame"></i>${streak} ${esc(t.streak)}</span>` : ''}
      ${best !== undefined ? `<span>${esc(t.bestScore)} ${best}/10</span>` : ''}
    </div>
    <div class="chal-segs" aria-hidden="true">${state.run.map((it, i) => {
      const a = state.answers[i];
      const cls = a === undefined ? (i === state.quizIdx ? 'now' : '') : a === it.answer ? 'ok' : 'bad';
      return `<i class="${cls}"></i>`;
    }).join('')}</div>
    <p class="quiz-q">${esc(q.q[lang])}</p>
    <div class="quiz-options">${q.options[lang].map((_, oi) => { const pos = oi;
      const cls = picked === undefined ? '' : oi === q.answer ? 'correct' : oi === picked ? 'wrong' : 'dim';
      const mark = picked === undefined ? '' : oi === q.answer
        ? '<i data-lucide="check"></i>' : oi === picked ? '<i data-lucide="x"></i>' : '';
      return `<button type="button" class="quiz-option ${cls}" data-opt="${oi}" ${picked !== undefined ? 'disabled' : ''}>
        <span class="quiz-letter mono">${'ABCD'[pos]}</span><span class="quiz-opt-t">${esc(q.options[lang][oi])}</span>${mark}</button>`;
    }).join('')}</div>
    ${picked !== undefined ? `
      <p class="chal-feedback ${picked === q.answer ? 'ok' : 'bad'}" role="status">
        <b>${esc(picked === q.answer ? t.correctWord : t.notQuite)}</b> ${esc(q.explain[lang])}</p>
      <div class="card-actions chal-actions">
        <button type="button" class="chip-btn primary" id="quizNext">${esc(state.quizIdx === state.run.length - 1 ? t.seeScore : t.nextQ)}<i data-lucide="arrow-right"></i></button>
      </div>` : ''}`;
  box.querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => {
    state.answers[state.quizIdx] = Number(b.dataset.opt);
    renderQuiz(ctx);
    $('#quizNext')?.focus({ preventScroll: true });
  }));
  const next = $('#quizNext');
  if (next) next.addEventListener('click', () => {
    if (state.quizIdx === state.run.length - 1) {
      state.quizDone = true;
      const score = state.run.reduce((s, it, i) => s + (state.answers[i] === it.answer ? 1 : 0), 0);
      recordScore('quiz', score);
      renderScores(ctx);
    } else state.quizIdx++;
    renderQuiz(ctx); popIn(box);
  });
  ctx.icons();
}

function renderArrange(ctx) {
  const t = ctx.t(), box = $('#arrangeCard');
  const puzzle = state.puzzleData;
  const best = loadProgress().scores[`arrange-${state.puzzle}`];
  box.innerHTML = `
    <div class="chal-pills" role="group" aria-label="${esc(t.arrangeTitle)}">
      <button type="button" data-puzzle="complexity" aria-pressed="${state.puzzle === 'complexity'}" class="${state.puzzle === 'complexity' ? 'active' : ''}">${esc(t.arrangeComplexity)}</button>
      <button type="button" data-puzzle="bfs" aria-pressed="${state.puzzle === 'bfs'}" class="${state.puzzle === 'bfs' ? 'active' : ''}">${esc(t.arrangeBfs)}</button>
      <button type="button" data-puzzle="dfs" aria-pressed="${state.puzzle === 'dfs'}" class="${state.puzzle === 'dfs' ? 'active' : ''}">${esc(t.arrangeDfs)}</button>
    </div>
    <p class="page-sub chal-hint">${esc(state.puzzle === 'complexity' ? t.arrangeHintC
      : (state.puzzle === 'dfs' ? t.arrangeHintD : t.arrangeHintB).replace('{start}', puzzle.start || 'A'))}</p>
    <div class="chal-meta mono">
      <span>${esc(t.movesLabel)} ${state.moves}</span>
      ${best !== undefined ? `<span>${esc(t.bestScore)} ${best}/${puzzle.expected.length}</span>` : ''}
      ${state.selected !== null ? `<span class="chal-picked">${esc(t.tilePicked)}</span>` : ''}
      ${state.puzzle !== 'complexity'
        ? `<button type="button" class="chal-watch" data-open-lab="graphs:${state.puzzle}"><i data-lucide="flask-conical"></i>${esc(state.puzzle === 'dfs' ? t.watchDfs : t.watchBfs)}</button>`
        : `<button type="button" class="chal-watch" id="arrangeLearn"><i data-lucide="book-open"></i>${esc(t.openLearn)}</button>`}
    </div>
    <ol class="tiles tiles-${state.puzzle}">${state.order.map((v, i) => {
      const cls = [state.selected === i ? 'selected' : '',
        state.checked ? (state.checked.per[i] ? 'correct' : 'wrong') : '',
        state.swapped.includes(i) ? 'just-swapped' : ''].join(' ');
      return `<li><button type="button" class="tile mono ${cls}" data-tile="${i}" aria-pressed="${state.selected === i}">
        <span class="tile-pos">${i + 1}</span>${esc(v)}</button></li>`;
    }).join('')}</ol>
    ${state.hint ? `<p class="chal-feedback hint" role="status"><i data-lucide="lightbulb"></i>${esc(state.hint)}</p>` : ''}
    ${state.checked ? `
      <p class="chal-feedback ${state.checked.perfect ? 'ok' : 'bad'}" role="status">
        <b>${state.checked.correct}/${state.checked.total} ${esc(t.arrangeScore)}${state.checked.perfect ? ` — ${esc(t.perfect)}` : ''}</b>
        ${esc(state.puzzle === 'complexity' ? t.arrangeExplainC : state.puzzle === 'dfs' ? t.arrangeExplainD : t.arrangeExplainB)}</p>` : ''}
    <div class="chal-actions chal-actions-4">
      <button type="button" class="chip-btn primary" id="arrangeCheck"><i data-lucide="check"></i>${esc(t.checkBtn)}</button>
      <button type="button" class="chip-btn" id="arrangeHint"><i data-lucide="lightbulb"></i>${esc(t.hintBtn)}</button>
      <button type="button" class="chip-btn" id="arrangeShuffle"><i data-lucide="shuffle"></i>${esc(t.shuffleBtn)}</button>
      <button type="button" class="chip-btn" id="arrangeNew"><i data-lucide="dices"></i>${esc(t.newPuzzle)}</button>
    </div>`;
  state.swapped = [];
  const resetPuzzle = (order) => {
    state.order = order; state.selected = null; state.checked = null;
    state.moves = 0; state.hint = null; renderArrange(ctx); popIn(box);
  };
  box.querySelectorAll('[data-puzzle]').forEach((b) => b.addEventListener('click', () => {
    if (state.puzzle === b.dataset.puzzle) return;
    state.puzzle = b.dataset.puzzle;
    state.puzzleData = newPuzzleData(state.puzzle);
    resetPuzzle([...state.puzzleData.scramble]);
  }));
  box.querySelectorAll('[data-tile]').forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.tile);
    if (state.selected === null) state.selected = i;
    else if (state.selected === i) state.selected = null;
    else {
      state.order = swapTiles(state.order, state.selected, i);
      state.swapped = [state.selected, i];
      state.selected = null; state.checked = null; state.hint = null; state.moves++;
    }
    renderArrange(ctx);
  }));
  $('#arrangeCheck').addEventListener('click', () => {
    state.checked = checkArrangement(state.order, puzzle.expected);
    recordScore(`arrange-${state.puzzle}`, state.checked.correct);
    renderScores(ctx);
    renderArrange(ctx);
  });
  $('#arrangeHint').addEventListener('click', () => {
    const wrongAt = state.order.findIndex((v, i) => v !== puzzle.expected[i]);
    state.hint = wrongAt === -1 ? t.hintPerfect
      : t.hintText.replace('{pos}', wrongAt + 1).replace('{val}', puzzle.expected[wrongAt]);
    renderArrange(ctx);
  });
  $('#arrangeShuffle').addEventListener('click', () => resetPuzzle(shuffled(puzzle.expected)));
  $('#arrangeNew').addEventListener('click', () => {
    state.puzzleData = newPuzzleData(state.puzzle);
    resetPuzzle([...state.puzzleData.scramble]);
  });
  const learn = $('#arrangeLearn');
  if (learn) learn.addEventListener('click', () => { location.hash = 'learn'; });
  ctx.bindOpenLab(box);
  ctx.icons();
}

function renderPredict(ctx) {
  const t = ctx.t(), box = $('#predictCard');
  if (!box) return;
  const calls = loadProgress().scores.predict || 0;
  const rows = [
    ['sorting:bubble', 'Bubble Sort', t.predictBubble],
    ['sorting:insertion', 'Insertion Sort', t.predictInsertion],
    ['sorting:selection', 'Selection Sort', t.predictSelection],
    ['sorting:quick', 'Quick Sort', t.predictQuick],
    ['sorting:heap', 'Heap Sort', t.predictHeap],
  ];
  box.innerHTML = `
    <p class="page-sub chal-hint">${esc(t.predictCard)}</p>
    <div class="chal-meta mono">
      <span>${esc(t.predictCalls)} ${calls}</span>
      <span>${esc(t.predictGoal)}</span>
    </div>
    <div class="quiz-bar chal-goal"><i style="width:${Math.min(100, (calls / 5) * 100)}%"></i></div>
    <ol class="chal-steps">
      <li><span class="mono">1</span>${esc(t.predictStep1)}</li>
      <li><span class="mono">2</span>${esc(t.predictStep2)}</li>
      <li><span class="mono">3</span>${esc(t.predictStep3)}</li>
    </ol>
    <div class="chal-predict-rows">${rows.map(([key, name, desc]) => `
      <div class="chal-predict-row">
        <div><b>${esc(name)}</b><p>${esc(desc)}</p></div>
        <button type="button" class="chip-btn primary" data-open-lab="${key}" data-predict="1">
          <i data-lucide="eye"></i>${esc(t.tryIt)}</button>
      </div>`).join('')}
    </div>`;
  ctx.bindOpenLab(box);
  ctx.icons();
}

export function renderChallenges(ctx) {
  renderScores(ctx);
  renderTabs(ctx);
  renderQuiz(ctx);
  renderArrange(ctx);
  renderPredict(ctx);
  showPanel(ctx);
  ctx.icons();
}
