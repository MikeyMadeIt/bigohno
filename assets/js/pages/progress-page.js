// Progress page: visited/completed, challenge best scores, achievements,
// reset with inline confirm.
import { loadProgress, resetProgress, ACHIEVEMENTS, ALL_ALGO_KEYS } from '../core/progress.js';
import { buildCatalog } from './learn.js';

const ACH_META = {
  'first-steps': { en: ['First steps', 'Visit your first visualizer.'], tl: ['Unang hakbang', 'Bisitahin ang unang visualizer mo.'] },
  explorer: { en: ['Explorer', 'Visit 10 visualizers.'], tl: ['Explorer', 'Bumisita sa 10 visualizer.'] },
  cartographer: { en: ['Cartographer', 'Visit every visualizer in the lab.'], tl: ['Cartographer', 'Bisitahin ang lahat ng visualizer sa lab.'] },
  finisher: { en: ['Finisher', 'Complete 5 visualizers (reach the final step).'], tl: ['Finisher', 'Tapusin ang 5 visualizer (abutin ang final step).'] },
  master: { en: ['Big-O Master', 'Complete every visualizer.'], tl: ['Big-O Master', 'Tapusin ang lahat ng visualizer.'] },
  'quiz-whiz': { en: ['Quiz whiz', 'Score 8+ on the complexity quiz.'], tl: ['Quiz whiz', 'Umiskor ng 8+ sa complexity quiz.'] },
  arranger: { en: ['Perfect order', 'Solve an arrange puzzle perfectly.'], tl: ['Perpektong order', 'Lutasin nang perpekto ang arrange puzzle.'] },
  coder: { en: ['Coder', 'Pass every Playground test case.'], tl: ['Coder', 'Ipasa ang lahat ng Playground test case.'] },
  predictor: { en: ['Predictor', 'Call 5 correct swaps in Predict mode.'], tl: ['Predictor', 'Mahulaan nang tama ang 5 swap sa Predict mode.'] },
};

const SCORE_META = [
  ['quiz', { en: 'Complexity quiz', tl: 'Complexity quiz' }, '/10'],
  ['arrange-complexity', { en: 'Arrange: complexity', tl: 'Arrange: complexity' }, '/6'],
  ['arrange-bfs', { en: 'Arrange: BFS order', tl: 'Arrange: BFS order' }, '/8'],
  ['playground-sort', { en: 'Playground sort tests', tl: 'Playground sort tests' }, '/8'],
  ['playground-search', { en: 'Playground search tests', tl: 'Playground search tests' }, '/8'],
  ['predict', { en: 'Predict correct calls', tl: 'Tamang hula sa Predict' }, ''],
];

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
let confirming = false;

export function renderProgress(ctx) {
  const t = ctx.t(), lang = ctx.lang();
  const p = loadProgress();
  const catalog = buildCatalog(lang);
  const nameFor = (key) => key === 'race:race' ? t.raceMode
    : (catalog.find((e) => e.key === key)?.name || key);
  const total = ALL_ALGO_KEYS.length;

  $('#progressSummary').innerHTML = `
    <div class="stat"><span class="stat-num mono">${p.visited.length}/${total}</span><span class="stat-label">${esc(t.visitedLabel2)}</span></div>
    <div class="stat"><span class="stat-num mono">${p.completed.length}/${total}</span><span class="stat-label">${esc(t.completedLabel)}</span></div>
    <div class="stat"><span class="stat-num mono">${p.achievements.length}/${ACHIEVEMENTS.length}</span><span class="stat-label">${esc(t.achievementsLabel)}</span></div>`;

  $('#progressAlgos').innerHTML = ALL_ALGO_KEYS.map((key) => {
    const done = p.completed.includes(key), seen = p.visited.includes(key);
    const [group, id] = key.split(':');
    return `<button type="button" class="algo-chip ${done ? 'done' : seen ? 'seen' : ''}" data-open-lab="${group}:${id}">
      ${done ? '✓ ' : ''}${esc(nameFor(key))}</button>`;
  }).join('');

  const scoreRows = SCORE_META.filter(([id]) => p.scores[id] !== undefined);
  $('#progressScores').innerHTML = scoreRows.length
    ? scoreRows.map(([id, label, suffix]) =>
      `<div class="score-row"><span>${esc(label[lang])}</span><b class="mono">${p.scores[id]}${suffix}</b></div>`).join('')
    : `<p class="page-sub">${esc(t.noScores)}</p>`;

  $('#achievementsGrid').innerHTML = ACHIEVEMENTS.map((a) => {
    const unlocked = p.achievements.includes(a.id);
    const [title, desc] = ACH_META[a.id][lang];
    return `<article class="achievement ${unlocked ? 'unlocked' : 'locked'}">
      <span class="feature-icon"><i data-lucide="${unlocked ? a.icon : 'lock'}"></i></span>
      <h3>${esc(title)}</h3><p>${esc(desc)}</p>
      <span class="cat-chip">${esc(unlocked ? t.unlocked : t.locked)}</span>
    </article>`;
  }).join('');

  $('#progressReset').innerHTML = confirming
    ? `<p class="pg-message" role="alert">${esc(t.resetConfirmQ)}</p>
       <div class="card-actions">
         <button type="button" class="chip-btn danger" id="resetYes">${esc(t.yesReset)}</button>
         <button type="button" class="chip-btn" id="resetNo">${esc(t.cancel)}</button>
       </div>`
    : `<button type="button" class="chip-btn" id="resetAsk">${esc(t.resetProgress)}</button>`;
  const ask = $('#resetAsk'), yes = $('#resetYes'), no = $('#resetNo');
  if (ask) ask.addEventListener('click', () => { confirming = true; renderProgress(ctx); });
  if (no) no.addEventListener('click', () => { confirming = false; renderProgress(ctx); });
  if (yes) yes.addEventListener('click', () => {
    confirming = false; resetProgress(); renderProgress(ctx); ctx.toast(t.progressReset);
  });

  ctx.bindOpenLab(document.querySelector('#page-progress'));
  ctx.icons();
}
