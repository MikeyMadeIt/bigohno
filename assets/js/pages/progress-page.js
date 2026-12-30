// Progress page: visited/completed, challenge best scores, achievements,
// reset with inline confirm.
import { loadProgress, resetProgress, ACHIEVEMENTS, ALL_ALGO_KEYS } from '../core/progress.js';
import { buildCatalog } from './learn.js';
import { countUpAll } from '../core/motion.js?v=49';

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

// id, label, max (null = open-ended), page the score is earned on.
const SCORE_META = [
  ['quiz', { en: 'Complexity quiz', tl: 'Complexity quiz' }, 10, 'challenges'],
  ['arrange-complexity', { en: 'Arrange: complexity', tl: 'Arrange: complexity' }, 6, 'challenges'],
  ['arrange-bfs', { en: 'Arrange: BFS order', tl: 'Arrange: BFS order' }, 8, 'challenges'],
  ['arrange-dfs', { en: 'Arrange: DFS order', tl: 'Arrange: DFS order' }, 8, 'challenges'],
  ['playground-sort', { en: 'Playground sort tests', tl: 'Playground sort tests' }, 8, 'playground'],
  ['playground-search', { en: 'Playground search tests', tl: 'Playground search tests' }, 8, 'playground'],
  ['predict', { en: 'Predict correct calls', tl: 'Tamang hula sa Predict' }, null, 'lab'],
];

const GROUPS = [
  ['sorting', 'navSorting'], ['race', 'navRace'], ['searching', 'navSearching'],
  ['structures', 'navStructures'], ['graphs', 'navGraphs'],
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
  const pct = Math.round((p.completed.length / total) * 100);

  $('#progressSummary').innerHTML = [
    [`${p.visited.length}/${total}`, t.visitedLabel2],
    [`${p.completed.length}/${total}`, t.completedLabel],
    [`${p.achievements.length}/${ACHIEVEMENTS.length}`, t.achievementsLabel],
    [`${pct}%`, t.overallLabel],
  ].map(([num, label]) =>
    `<div class="chal-score"><b class="mono">${num}</b><span>${esc(label)}</span></div>`).join('');
  $('#progressMeterFill').style.width = `${pct}%`;
  countUpAll($('#progressSummary'));

  const nextKey = ALL_ALGO_KEYS.find((k) => !p.completed.includes(k));
  $('#progressNext').innerHTML = nextKey
    ? `<div class="progress-next"><span>${esc(t.nextUp)} <b>${esc(nameFor(nextKey))}</b></span>
       <button type="button" class="chip-btn primary" data-open-lab="${nextKey}">${esc(t.openInLab)}</button></div>`
    : `<div class="progress-next"><span><b>${esc(t.allDone)}</b></span></div>`;

  $('#progressAlgos').innerHTML = GROUPS.map(([group, labelKey]) => {
    const keys = ALL_ALGO_KEYS.filter((k) => k.startsWith(`${group}:`));
    if (!keys.length) return '';
    return `<div class="progress-group"><h4>${esc(t[labelKey])}</h4>
      <div class="algo-chips">${keys.map((key) => {
        const done = p.completed.includes(key), seen = p.visited.includes(key);
        const icon = done ? 'check' : seen ? 'eye' : 'circle';
        return `<button type="button" class="algo-chip ${done ? 'done' : seen ? 'seen' : ''}"
          data-open-lab="${key}" aria-label="${esc(nameFor(key))} — ${esc(done ? t.completedLabel : seen ? t.visitedLabel2 : t.tryItBtn)}">
          <i data-lucide="${icon}"></i>${esc(nameFor(key))}</button>`;
      }).join('')}</div></div>`;
  }).join('');

  $('#progressScores').innerHTML = SCORE_META.map(([id, label, max, page]) => {
    const value = p.scores[id];
    const fill = value === undefined ? 0
      : max ? Math.min(100, (value / max) * 100) : Math.min(100, value * 10);
    return `<div class="score-row">
      <span class="score-main">${esc(label[lang])}
        <span class="score-meter" aria-hidden="true"><i style="width:${fill}%"></i></span></span>
      <b class="mono">${value === undefined ? '—' : value}${max ? `/${max}` : ''}</b>
      <button type="button" class="score-go" data-go="${page}">${esc(t.tryItBtn)} →</button>
    </div>`;
  }).join('');
  document.querySelectorAll('#progressScores [data-go]').forEach((b) =>
    b.addEventListener('click', () => { location.hash = b.dataset.go; }));

  $('#achievementsGrid').innerHTML = ACHIEVEMENTS.map((a) => {
    const unlocked = p.achievements.includes(a.id);
    const [title, desc] = ACH_META[a.id][lang];
    return `<article class="achievement-row ${unlocked ? 'unlocked' : 'locked'}">
      <span class="feature-icon"><i data-lucide="${unlocked ? a.icon : 'lock'}"></i></span>
      <span class="achievement-row-main"><h3>${esc(title)}</h3><p>${esc(desc)}</p></span>
      <span class="cat-chip">${esc(unlocked ? t.unlocked : t.locked)}</span>
    </article>`;
  }).join('');

  $('#progressReset').innerHTML = confirming
    ? `<p class="pg-message" role="alert">${esc(t.resetConfirmQ)}</p>
       <div class="card-actions">
         <button type="button" class="chip-btn danger" id="resetYes">${esc(t.yesReset)}</button>
         <button type="button" class="chip-btn" id="resetNo">${esc(t.cancel)}</button>
       </div>`
    : `<div class="progress-reset-row"><p>${esc(t.resetNote)}</p>
       <button type="button" class="chip-btn" id="resetAsk">${esc(t.resetProgress)}</button></div>`;
  const ask = $('#resetAsk'), yes = $('#resetYes'), no = $('#resetNo');
  if (ask) ask.addEventListener('click', () => { confirming = true; renderProgress(ctx); });
  if (no) no.addEventListener('click', () => { confirming = false; renderProgress(ctx); });
  if (yes) yes.addEventListener('click', () => {
    confirming = false; resetProgress(); renderProgress(ctx); ctx.toast(t.progressReset);
  });

  ctx.bindOpenLab(document.querySelector('#page-progress'));
  ctx.icons();
}
