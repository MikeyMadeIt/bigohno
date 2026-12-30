// Home page: featured cards, category grid, stats strip.
import { buildCatalog, CATEGORIES } from './learn.js';
import { loadProgress, ALL_ALGO_KEYS } from '../core/progress.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const CAT_LABEL = { sorting: 'navSorting', searching: 'navSearching', structures: 'navStructures', graphs: 'navGraphs' };
const CAT_ICON = { sorting: 'arrow-up-narrow-wide', searching: 'scan-search', structures: 'layers', graphs: 'network' };

export function renderHome(ctx) {
  const t = ctx.t(), lang = ctx.lang();
  const catalog = buildCatalog(lang);

  const featured = [
    { icon: 'flag', title: t.featRaceT, body: t.featRace, open: 'race:race' },
    { icon: 'milestone', title: t.featGraphT, body: t.featGraph, open: 'graphs:dijkstra', extra: 'graphs:astar', extraLabel: 'A*' },
    { icon: 'eye', title: t.featPredictT, body: t.featPredict, open: 'sorting:bubble', predict: true },
    { icon: 'git-fork', title: t.featBstT, body: t.featBst, open: 'structures:bst' },
  ];
  document.querySelector('#featuredGrid').innerHTML = featured.map((f) => `
    <article class="start-row">
      <span class="feature-icon"><i data-lucide="${f.icon}"></i></span>
      <div class="start-copy"><h3>${esc(f.title)}</h3><p>${esc(f.body)}</p></div>
      ${f.extra ? `<button type="button" class="chip-btn start-extra" data-open-lab="${f.extra}">${esc(f.extraLabel)}</button>` : ''}
      <button type="button" class="start-go" data-open-lab="${f.open}"${f.predict ? ' data-predict="1"' : ''} aria-label="${esc(t.tryIt)}: ${esc(f.title)}"><i data-lucide="arrow-right"></i></button>
    </article>`).join('');

  document.querySelector('#categoryGrid').innerHTML = CATEGORIES.map(({ id: group }) => {
    const items = catalog.filter((e) => e.group === group);
    return `
    <article class="category-card">
      <div class="learn-head"><h3><i data-lucide="${CAT_ICON[group]}"></i> ${esc(t[CAT_LABEL[group]])}</h3>
      <span class="cat-chip mono">${items.length}</span></div>
      <div class="algo-chips">${items.map((e) =>
        `<button type="button" class="algo-chip" data-open-lab="${e.key}">${esc(e.name)}</button>`).join('')}</div>
    </article>`;
  }).join('');

  const p = loadProgress();
  const stats = [
    [ALL_ALGO_KEYS.length, t.statVisualizers],
    [CATEGORIES.length, t.statCategories],
    [2, t.statLanguages],
    [`${p.visited.length}/${ALL_ALGO_KEYS.length}`, t.statVisited],
  ];
  document.querySelector('#homeStats').innerHTML = stats.map(([n, label]) =>
    `<div class="hero-stat"><span class="stat-num mono">${esc(n)}</span><span class="stat-label">${esc(label)}</span></div>`).join('');

  ctx.bindOpenLab(document.querySelector('#page-home'));
  ctx.icons();
}
