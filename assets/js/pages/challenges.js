// Challenges: complexity quiz (10 MCQ), arrange puzzles (tap-to-swap),
// and a Predict-mode entry card. Scores save to progress.
import { bfsSteps } from '../algorithms/trees-graphs.js';
import { recordScore, loadProgress } from '../core/progress.js';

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
const state = {
  quizIdx: 0, answers: [], quizDone: false,
  puzzle: 'complexity', order: [...PUZZLES.complexity.scramble], selected: null, checked: null,
};

function renderQuiz(ctx) {
  const t = ctx.t(), lang = ctx.lang(), box = $('#quizCard');
  const best = loadProgress().scores.quiz;
  if (state.quizDone) {
    const score = scoreQuiz(state.answers);
    box.innerHTML = `
      <p class="pg-summary ${score >= 8 ? 'all-pass' : ''}" role="status">${esc(t.yourScore)}: ${score}/${QUIZ.length}${best !== undefined ? ` · ${esc(t.bestScore)} ${best}/${QUIZ.length}` : ''}</p>
      <button type="button" class="chip-btn primary" id="quizRestart">${esc(t.restart)}</button>`;
    $('#quizRestart').addEventListener('click', () => {
      state.quizIdx = 0; state.answers = []; state.quizDone = false; renderQuiz(ctx);
    });
    return;
  }
  const q = QUIZ[state.quizIdx];
  const picked = state.answers[state.quizIdx];
  box.innerHTML = `
    <p class="quiz-progress mono">${esc(t.question)} ${state.quizIdx + 1} ${esc(t.ofWord)} ${QUIZ.length}${best !== undefined ? ` · ${esc(t.bestScore)} ${best}/${QUIZ.length}` : ''}</p>
    <div class="quiz-bar"><i style="width:${(state.quizIdx / QUIZ.length) * 100}%"></i></div>
    <p class="quiz-q">${esc(q.q[lang])}</p>
    <div class="quiz-options">${q.options[lang].map((opt, i) => {
      const cls = picked === undefined ? '' : i === q.answer ? 'correct' : i === picked ? 'wrong' : '';
      return `<button type="button" class="quiz-option ${cls}" data-opt="${i}" ${picked !== undefined ? 'disabled' : ''}>${esc(opt)}</button>`;
    }).join('')}</div>
    ${picked !== undefined ? `
      <p class="quiz-explain" role="status">${esc(q.explain[lang])}</p>
      <button type="button" class="chip-btn primary" id="quizNext">${esc(state.quizIdx === QUIZ.length - 1 ? t.seeScore : t.nextQ)}</button>` : ''}`;
  box.querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => {
    state.answers[state.quizIdx] = Number(b.dataset.opt);
    renderQuiz(ctx);
  }));
  const next = $('#quizNext');
  if (next) next.addEventListener('click', () => {
    if (state.quizIdx === QUIZ.length - 1) {
      state.quizDone = true;
      recordScore('quiz', scoreQuiz(state.answers));
    } else state.quizIdx++;
    renderQuiz(ctx);
  });
}

function renderArrange(ctx) {
  const t = ctx.t(), box = $('#arrangeCard');
  const puzzle = PUZZLES[state.puzzle];
  const best = loadProgress().scores[`arrange-${state.puzzle}`];
  box.innerHTML = `
    <div class="filter-row" role="group" aria-label="${esc(t.arrangeTitle)}">
      <button type="button" class="filter-chip" data-puzzle="complexity" aria-pressed="${state.puzzle === 'complexity'}">${esc(t.arrangeComplexity)}</button>
      <button type="button" class="filter-chip" data-puzzle="bfs" aria-pressed="${state.puzzle === 'bfs'}">${esc(t.arrangeBfs)}</button>
    </div>
    <p class="page-sub">${esc(state.puzzle === 'complexity' ? t.arrangeHintC : t.arrangeHintB)}${best !== undefined ? ` · ${esc(t.bestScore)} ${best}/${puzzle.expected.length}` : ''}</p>
    <ol class="tiles tiles-${state.puzzle}">${state.order.map((v, i) => {
      const cls = [state.selected === i ? 'selected' : '',
        state.checked ? (state.checked.per[i] ? 'correct' : 'wrong') : ''].join(' ');
      return `<li><button type="button" class="tile mono ${cls}" data-tile="${i}" aria-pressed="${state.selected === i}">
        <span class="tile-pos">${i + 1}</span>${esc(v)}</button></li>`;
    }).join('')}</ol>
    ${state.checked ? `<p class="pg-summary ${state.checked.perfect ? 'all-pass' : ''}" role="status">${state.checked.correct}/${state.checked.total} ${esc(t.arrangeScore)}${state.checked.perfect ? ` — ${esc(t.perfect)}` : ''}</p>` : ''}
    <div class="card-actions">
      <button type="button" class="chip-btn primary" id="arrangeCheck">${esc(t.checkBtn)}</button>
      <button type="button" class="chip-btn" id="arrangeShuffle">${esc(t.shuffleBtn)}</button>
    </div>`;
  box.querySelectorAll('[data-puzzle]').forEach((b) => b.addEventListener('click', () => {
    state.puzzle = b.dataset.puzzle;
    state.order = [...PUZZLES[state.puzzle].scramble];
    state.selected = null; state.checked = null;
    renderArrange(ctx);
  }));
  box.querySelectorAll('[data-tile]').forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.tile);
    if (state.selected === null) state.selected = i;
    else if (state.selected === i) state.selected = null;
    else { state.order = swapTiles(state.order, state.selected, i); state.selected = null; state.checked = null; }
    renderArrange(ctx);
  }));
  $('#arrangeCheck').addEventListener('click', () => {
    state.checked = checkArrangement(state.order, puzzle.expected);
    recordScore(`arrange-${state.puzzle}`, state.checked.correct);
    renderArrange(ctx);
  });
  $('#arrangeShuffle').addEventListener('click', () => {
    state.order = shuffled(puzzle.expected);
    state.selected = null; state.checked = null;
    renderArrange(ctx);
  });
}

export function renderChallenges(ctx) {
  renderQuiz(ctx);
  renderArrange(ctx);
  ctx.bindOpenLab(document.querySelector('#page-challenges'));
  ctx.icons();
}
