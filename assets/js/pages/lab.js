import { SORTERS, SORT_META } from '../algorithms/sorting.js';
import { SEARCHERS, SEARCH_META } from '../algorithms/searching.js';
import { STRINGS, STRUCT_META, SIMPLE_STRUCT_LINES } from '../core/i18n.js';
import { enhanceAllSelects } from '../components/dropdown.js';
import { validLang, validTheme, clampStep, parseWhole } from '../utils/validate.js';
import { RACE_META, GRAPH, GRAPH_META, GRAPHERS, buildBST, bstInsert, bstSearch, bstDelete,
         bstTraverse, bstLayout, treeSize, BST_LINES, defaultGraph, addGraphNode, addGraphEdge,
         removeGraphNode, removeGraphEdge } from '../algorithms/trees-graphs.js';
import { arrayInsert, arrayDelete, arraySearch, ARRAY_LINES, HASH_SIZE, hashKey, buildHash,
         hashInsert, hashSearch, hashDelete, HASH_LINES, heapInsert, heapExtractMax, heapPeek,
         applySwaps, HEAP_LINES } from '../algorithms/structures.js';
import { markVisited, markCompleted, recordScore, loadProgress } from '../core/progress.js';
import { createRouter, parseHash } from './router.js';
import { renderHome } from './home.js';
import { renderPlayground } from './playground.js';
import { renderChallenges } from './challenges.js';
import { renderLearn } from './learn.js';
import { renderProgress } from './progress-page.js';
import { CODE_EXTRA } from '../algorithms/code-extra.js';
import { animateIn, preloadMotion } from '../core/motion.js?v=37';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  lang: validLang(localStorage.getItem('bigohno_lang') || localStorage.getItem('swapswap_lang') || localStorage.getItem('algolab_lang')),
  theme: validTheme(document.documentElement.dataset.theme),
  target: 42,
  group: 'sorting', algo: 'bubble',
  values: [], steps: [], step: 0, playing: false, timer: null,
  codeLang: 'py', quiz: false, quizScore: 0, quizTotal: 0, quizAskedFor: -1, quizPending: null,
  struct: { array: [7, 19, 42, 15, 73], stack: [7, 19, 42], queue: [7, 19, 42], linked: [7, 19, 42],
            hash: buildHash([7, 19, 42, 15, 28]), heap: [80, 50, 70, 20, 40, 60] },
  // Highlight/message state for array/hash/heap animations.
  fx: { hi: [], found: null, bucket: -1, chainAt: -1, msg: null, line: -1, timer: null, busy: false },
  graphStart: 'A', graphDest: 'G', graph: defaultGraph(),
  builder: { mode: 'run', pick: null },
  race: { a: 'bubble', b: 'quick', values: [], stepsA: [], stepsB: [], idx: 0, playing: false, timer: null },
  explainLog: [], structOp: {},
  bst: { root: buildBST([50, 30, 70, 20, 40, 60, 80]), path: [], current: null, found: null,
         output: [], outputLabel: '', line: -1, timer: null, busy: false },
};
const t = () => STRINGS[state.lang];

/* Step history: last ~4 explanations, current highlighted (not one big line). */
function renderExplain(entries) {
  const list = $('#explainHistory'); if (!list) return;
  const key = entries.map(e => `${e.label}|${e.msg}`).join('\n');
  if (list._key === key) return;
  list._key = key;
  const count = $('#explainCount'); if (count) count.textContent = entries.length ? t().stepHistoryLast.replace('{n}', entries.length) : '';
  list.replaceChildren(...entries.map((e, i) => {
    const li = document.createElement('li');
    li.className = 'explain-item' + (i === entries.length - 1 ? ' current' : '');
    if (i === entries.length - 1) li.setAttribute('aria-current', 'step');
    const badge = document.createElement('span');
    badge.className = 'explain-step mono';
    badge.textContent = e.label === '' || e.label == null ? '·' : e.label;
    const msg = document.createElement('span');
    msg.className = 'explain-msg'; msg.textContent = e.msg;
    li.append(badge, msg);
    return li;
  }));
}
function setExplain(msg, label = '') {
  if (!msg) { state.explainLog = []; renderExplain([]); return; }
  const log = state.explainLog, last = log[log.length - 1];
  if (last && last.msg === msg && String(last.label) === String(label)) return;
  // Stepping/scrubbing backwards (race reset, replay) starts a fresh log.
  if (typeof label === 'number' && last && typeof last.label === 'number' && label < last.label) log.length = 0;
  log.push({ label, msg });
  state.explainLog = log.slice(-4);
  renderExplain(state.explainLog);
}
function clearExplain() { setExplain(''); }
// Playback history is derived from the steps themselves, so scrubbing is exact.
function renderStepExplain() {
  const from = Math.max(0, state.step - 3);
  const entries = state.steps.slice(from, state.step + 1)
    .map((s, i) => ({ label: from + i, msg: s.msg[state.lang] || s.msg.en }));
  state.explainLog = entries;
  renderExplain(entries);
}

const GROUPS = {
  sorting: Object.keys(SORT_META),
  searching: Object.keys(SEARCH_META),
  structures: Object.keys(STRUCT_META),
  graphs: Object.keys(GRAPH_META),
  race: Object.keys(RACE_META),
};
const ICONS = { bubble: 'arrow-up-narrow-wide', selection: 'mouse-pointer-click', insertion: 'align-start-vertical', merge: 'git-merge', quick: 'zap', heapSort: 'mountain', linear: 'scan-search', binary: 'split', array: 'layout-grid', stack: 'layers', queue: 'list-ordered', linked: 'link', hash: 'hash', heap: 'crown', race: 'flag', bst: 'git-fork', bfs: 'network', dfs: 'route', dijkstra: 'milestone', astar: 'compass' };
const iconFor = (id, group) => ICONS[group === 'sorting' && id === 'heap' ? 'heapSort' : id] || 'circle';

function meta() {
  if (state.group === 'sorting') return SORT_META[state.algo];
  if (state.group === 'searching') return SEARCH_META[state.algo];
  if (state.group === 'race') return RACE_META[state.algo];
  if (state.group === 'graphs') return GRAPH_META[state.algo];
  return STRUCT_META[state.algo];
}
function algoName(id, group) {
  if (group === 'structures') return STRUCT_META[id].name[state.lang];
  if (group === 'race') return t().raceMode;
  return { sorting: SORT_META, searching: SEARCH_META, graphs: GRAPH_META }[group][id].name;
}

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => { el.hidden = true; }, 2600);
}
function clearToast() { clearTimeout(toast._t); $('#toast').hidden = true; }
function icons() { if (window.lucide) lucide.createIcons(); }

/* ---------- i18n / theme ---------- */
function applyLang() {
  state.lang = validLang(state.lang);
  document.documentElement.lang = state.lang;
  $$('[data-i18n]').forEach(el => { const v = t()[el.dataset.i18n]; if (v) el.textContent = v; });
  $$('[data-i18n-html]').forEach(el => { const v = t()[el.dataset.i18nHtml]; if (v) el.innerHTML = v; });
  $$('[data-i18n-title]').forEach(el => { const v = t()[el.dataset.i18nTitle]; if (v) { el.title = v; el.setAttribute('aria-label', v); } });
  ['#langEn','#langEnM'].forEach(id=>$(id)?.setAttribute('aria-pressed', state.lang === 'en'));
  ['#langTl','#langTlM'].forEach(id=>$(id)?.setAttribute('aria-pressed', state.lang === 'tl'));
  state.explainLog = []; buildPicker(); renderAll(false); refreshPages(); updateTitle();
}
function applyTheme() {
  state.theme = validTheme(state.theme);
  document.documentElement.dataset.theme = state.theme;
  localStorage.setItem('bigohno_theme', state.theme);
  ['#themeBtn','#themeBtnM'].forEach(id=>{const el=$(id); if(el) el.innerHTML = state.theme === 'dark' ? SVG.sun : SVG.moon;});
}

/* ---------- picker: searchable catalog, no horizontal hunting ---------- */
const CAT_LABEL = { sorting: 'navSorting', race: 'navRace', searching: 'navSearching', structures: 'navStructures', graphs: 'navGraphs' };
const CAT_DESC = { sorting: 'catDescSorting', searching: 'catDescSearching', structures: 'catDescStructures', graphs: 'catDescGraphs', race: 'catDescRace' };
const lastAlgo = {};
let pickerQuery = '';

function pickerMeta(group, id) {
  if (group === 'structures') return STRUCT_META[id];
  if (group === 'race') return RACE_META[id];
  return { sorting: SORT_META, searching: SEARCH_META, graphs: GRAPH_META }[group][id];
}
function pickerEntries() {
  const all = Object.entries(GROUPS).flatMap(([group, ids]) => ids.map((id) => ({ group, id })));
  const q = pickerQuery.trim().toLowerCase();
  if (!q) return all.filter((e) => e.group === state.group);
  return all.filter(({ group, id }) => {
    const m = pickerMeta(group, id);
    const haystack = [algoName(id, group), t()[CAT_LABEL[group]], t()[CAT_DESC[group]],
      m?.avg, m?.best, m?.worst, id].join(' ').toLowerCase();
    return q.split(/\s+/).every((word) => haystack.includes(word));
  });
}
function buildPicker({ animate = false } = {}) {
  lastAlgo[state.group] = state.algo;
  const searching = Boolean(pickerQuery.trim());
  const visited = new Set(loadProgress().visited);
  const search = $('#algoSearch'), clear = $('#algoSearchClear');
  if (search) {
    search.placeholder = t().pickSearchPh;
    search.setAttribute('aria-label', t().pickSearch);
    if (search.value !== pickerQuery) search.value = pickerQuery;
  }
  if (clear) {
    clear.hidden = !searching;
    clear.setAttribute('aria-label', t().pickClear);
  }
  $('#pickerCurrent').textContent = `${t()[CAT_LABEL[state.group]]} › ${algoName(state.algo, state.group)}`;
  $('#catScroll').innerHTML = Object.keys(GROUPS).map(g => `
    <button type="button" class="cat-pill cat-tab${state.group === g ? ' current' : ''}" role="tab" data-cat="${g}"
      aria-selected="${!searching && state.group === g}" aria-pressed="${!searching && state.group === g}">
      <span class="cat-tab-main"><strong>${t()[CAT_LABEL[g]]}</strong><span class="pill-count">${GROUPS[g].length}</span></span>
      <span class="cat-tab-desc">${t()[CAT_DESC[g]]}</span>
    </button>`).join('');
  const entries = pickerEntries();
  $('#pickerHint').textContent = searching
    ? t().pickResults
    : `${t()[CAT_DESC[state.group]]}. ${t().pickTap}`;
  $('#pickerCount').textContent = `${entries.length} / 20`;
  $('#algoScroll').innerHTML = entries.length ? entries.map(({ group, id }) => {
    const m = pickerMeta(group, id);
    const selected = state.group === group && state.algo === id;
    const complexity = group === 'race' ? '1v1' : m.avg;
    return `<button type="button" class="algo-pill algo-card${selected ? ' selected' : ''}"
      data-group="${group}" data-algo="${id}" aria-pressed="${selected}"
      aria-label="${algoName(id, group)}, ${t()[CAT_LABEL[group]]}, ${complexity}">
      <span class="algo-card-main">
        <strong>${algoName(id, group)}</strong>
        <span class="algo-card-sub"><span class="pill-o">${complexity}</span>${searching ? `<small>${t()[CAT_LABEL[group]]}</small>` : ''}</span>
      </span>
      <span class="algo-check" aria-hidden="true">✓</span>
    </button>`;
  }).join('') : `<p class="picker-empty">${t().pickNoResults}</p>`;
  $$('.cat-pill').forEach(b => b.addEventListener('click', () => {
    pickerQuery = '';
    const g = b.dataset.cat;
    if (g !== state.group) select(g, lastAlgo[g] || GROUPS[g][0]);
    else buildPicker({ animate: true });
  }));
  $$('.algo-pill').forEach(b => b.addEventListener('click', () => {
    pickerQuery = '';
    select(b.dataset.group, b.dataset.algo, { scrollStage: true });
  }));
  requestAnimationFrame(() => {
    document.querySelector('.cat-tab.current')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  });
  if (animate) {
    animateIn(document.querySelectorAll('.cat-tab'), { y: 6, stagger: 0.025, duration: 0.32 });
    animateIn(document.querySelectorAll('.algo-card'), { y: 10, stagger: 0.03, duration: 0.38 });
  }
}
function select(group, algo, { scrollStage = false } = {}) {
  stop(); stopRace(); stopBst(); stopFx(); fxReset(); state.builder.pick = null;
  state.group = group; state.algo = algo; state.quizAskedFor = -1; hideQuiz(); state.explainLog = [];
  buildPicker({ animate: true });
  if (group === 'race') buildRace(!state.race.values.length);
  else if (group !== 'structures') rebuildSteps(true);
  renderAll(true);
  markVisited(`${group}:${algo}`);
  // On mobile the picker can fill the viewport; bring the stage to the
  // user instead of leaving it below the fold.
  if (scrollStage && document.body.dataset.page === 'lab' && window.innerWidth <= 760) {
    requestAnimationFrame(() => {
      document.querySelector('.stage-card')?.scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth', block: 'start',
      });
    });
  }
}

/* ---------- data / steps ---------- */
function randomValues(n) {
  const set = new Set();
  while (set.size < n) set.add(5 + Math.floor(Math.random() * 91));
  return [...set];
}
function rebuildSteps(resetStep) {
  if (state.group === 'sorting') state.steps = SORTERS[state.algo](state.values);
  else if (state.group === 'searching') {
    state.steps = SEARCHERS[state.algo](state.values, state.target);
  }
  else if (state.group === 'graphs') {
    state.steps = (state.algo === 'dijkstra' || state.algo === 'astar')
      ? GRAPHERS[state.algo](state.graphStart, state.graphDest, state.graph)
      : GRAPHERS[state.algo](state.graphStart, state.graph);
  }
  if (resetStep) state.step = 0;
  state.step = clampStep(state.step, state.steps.length - 1);
  const scrub = $('#scrub');
  scrub.max = state.steps.length - 1; scrub.value = state.step; syncRange(scrub);
}

/* ---------- render ---------- */
function renderAll(animate) {
  const m = meta(), isStruct = state.group === 'structures', isRace = state.group === 'race',
        isGraph = state.group === 'graphs';
  $('#algoTitle').textContent = algoName(state.algo, state.group);
  $('#crumb').innerHTML = `${t()[CAT_LABEL[state.group]]} <span aria-hidden="true">›</span> <b>${algoName(state.algo, state.group)}</b>`;
  const legend = $('#stageLegend');
  legend.hidden = state.group !== 'sorting';
  if (!legend.hidden) {
    legend.innerHTML = `<span><i class="lg lg-unsorted"></i>${t().legendUnsorted}</span><span><i class="lg lg-compare"></i>${t().legendCompare}</span><span><i class="lg lg-swap"></i>${t().legendSwap}</span>`
      + (state.algo === 'quick' ? `<span><i class="lg lg-pivot"></i>${t().legendPivot}</span>` : '')
      + `<span><i class="lg lg-sorted"></i>${t().legendSorted}</span>`;
  }
  $('#algoDesc').textContent = m.desc[state.lang];
  $('#complexity').innerHTML = isRace
    ? `<span>${SORT_META[state.race.a].name} <b>${t().algoA.slice(-1)}</b></span><span>${SORT_META[state.race.b].name} <b>${t().algoB.slice(-1)}</b></span>`
    : `<span>${t().best} <b>${m.best}</b></span><span>${t().avg} <b>${m.avg}</b></span><span>${t().worst} <b>${m.worst}</b></span><span>${t().space} <b>${m.space}</b></span>`;
  $('#playerControls').hidden = isStruct || isRace;
  $('#structureControls').hidden = !isStruct;
  $('#raceControls').hidden = !isRace;
  $('#raceBanner').hidden = !isRace;
  $('#statsRow').hidden = isStruct || isRace || isGraph;
  $('#codeCard').hidden = isRace;
  $('#bars').hidden = state.group !== 'sorting';
  $('#cells').hidden = state.group !== 'searching';
  $('#structure').hidden = !isStruct;
  $('#raceStage').hidden = !isRace;
  $('#graphStage').hidden = !isGraph;
  $('#targetCtl').hidden = state.group !== 'searching';
  $('#quizCtl').style.display = state.group === 'sorting' ? '' : 'none';
  $('#optionsGroup').hidden = state.group !== 'sorting';
  $('#sizeCtl').style.display = isGraph ? 'none' : '';
  $('#shuffleBtn').style.display = isGraph ? 'none' : '';
  $('#randomBtn').style.display = isGraph ? 'none' : '';
  $('#customRow').style.display = isGraph ? 'none' : '';
  $('#graphRow').hidden = !isGraph;
  $('#builderRow').hidden = !isGraph;
  $('#graphDestCtl').hidden = !(isGraph && (state.algo === 'dijkstra' || state.algo === 'astar'));
  if (isGraph) renderBuilderHint();
  $('#statSwpWrap').style.display = state.group === 'searching' ? 'none' : '';
  $('#statsRow').style.gridTemplateColumns = state.group === 'searching' ? 'repeat(3,1fr)' : '';
  if (animate && !reduced) {
    const card = document.querySelector('.stage-card');
    card.classList.remove('switch-in'); void card.offsetWidth; card.classList.add('switch-in');
  }
  const keysHint = document.querySelector('.keys-hint');
  if (keysHint) {
    keysHint.hidden = isStruct;
    keysHint.textContent = isRace ? t().keysRace : t().keys;
  }
  const raceNote = $('#raceSameNote');
  if (raceNote) {
    raceNote.hidden = !(isRace && state.race.a === state.race.b);
    raceNote.textContent = t().raceSameNote;
  }
  $('#graphStart')?.setAttribute('aria-label', t().startNode);
  $('#graphDest')?.setAttribute('aria-label', t().destNode);
  $('#raceA')?.setAttribute('aria-label', t().algoA);
  $('#raceB')?.setAttribute('aria-label', t().algoB);
  if (isStruct) { renderStructure(); renderCode(structCodeLine()); }
  else if (isRace) renderRace();
  else renderStep();
  icons();
}

function structCodeLine() {
  if (state.algo === 'bst') return bstCodeLine();
  return state.fx.line && typeof state.fx.line === 'object' ? state.fx.line : -1;
}
function bstCodeLine() {
  return state.bst.line && typeof state.bst.line === 'object' ? state.bst.line : -1;
}

// Counter with a small tick pulse when the value changes.
function setStat(el, val) {
  if (el.textContent !== String(val)) {
    el.textContent = val;
    if (!reduced) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
  }
}

// Bars keep identity across steps: each value's element slides to its new
// slot (FLIP via transform), so swaps actually travel instead of resizing.
function renderBarsInto(box, step) {
  const max = Math.max(...step.a, 1), n = step.a.length;
  box.classList.toggle('many', n > 24);
  if (!box.querySelector('.bar-wrap') || box.querySelectorAll('.bar-wrap').length !== n) {
    box.innerHTML = step.a.map(() =>
      '<div class="bar-wrap"><span class="bar-val"></span><div class="bar"></div></div>').join('')
      + '<div class="bar-index-row" aria-hidden="true">'
      + step.a.map((_, i) => `<span>[${i}]</span>`).join('') + '</div>';
    box._vals = null; box._elem = null;
  }
  // Match current values to previous elements (multiset, handles duplicates).
  const prev = box._vals || step.a;
  const prevElem = box._elem || step.a.map((_, i) => i);
  const queues = new Map();
  prev.forEach((v, pos) => { if (!queues.has(v)) queues.set(v, []); queues.get(v).push(prevElem[pos]); });
  const order = step.a.map(v => queues.get(v)?.shift() ?? -1);
  const used = new Set(order.filter(i => i >= 0));
  let spare = 0;
  for (let i = 0; i < n; i++) if (order[i] < 0) { while (used.has(spare)) spare++; order[i] = spare; used.add(spare); }
  step.a.forEach((v, pos) => {
    const wrap = box.querySelectorAll('.bar-wrap')[order[pos]], bar = wrap.children[1];
    wrap.style.width = `${100 / n}%`;
    wrap.style.transform = `translateX(${pos * 100}%)`;
    wrap.style.zIndex = step.hi.includes(pos) ? 2 : 1;
    wrap.style.setProperty('--d', `${pos * 45}ms`);
    bar.style.height = `${Math.max(4, (v / max) * 80)}%`;
    const barCls = pos === step.pivot ? 'pivot'
      : step.hi.includes(pos) && (step.kind === 'compare' || step.kind === 'swap')
        ? (step.kind === 'swap' ? 'swap' : 'hi')
      : step.sorted?.includes(pos) ? 'done'
      : step.hi.includes(pos) ? 'hi' : '';
    bar.className = 'bar ' + barCls;
    wrap.children[0].textContent = v;
    wrap.children[0].className = 'bar-val' + (barCls ? ' on ' + barCls : '');
  });
  box.classList.toggle('wave', !!step.sorted && step.sorted.length >= n && n > 1);
  box._vals = [...step.a]; box._elem = order;
}

function renderStep() {
  state.step = clampStep(state.step, state.steps.length - 1);
  const s = state.steps[state.step];
  if (!s) return;
  if (state.group === 'sorting') {
    renderBarsInto($('#bars'), s);
  } else if (state.group === 'graphs') {
    renderGraph(s);
  } else {
    $('#cells').innerHTML = s.a.map((v, i) => {
      const inRange = !s.range || (s.range.length > 0 && i >= s.range[0] && i <= s.range[1]);
      const cls = s.found === i ? 'found' : s.hi.includes(i) ? 'hi' : inRange ? '' : 'out';
      return `<div class="cell ${cls}"><b>${v}</b><small>[${i}]</small></div>`;
    }).join('');
  }
  renderStepExplain();
  syncMini();
  setStat($('#statCmp'), s.cmp);
  setStat($('#statSwp'), s.swp);
  setStat($('#statStep'), state.step);
  setStat($('#statProg'), `${state.steps.length > 1 ? Math.round((state.step / (state.steps.length - 1)) * 100) : 0}%`);
  $('#stepCount').textContent = `${state.step} / ${state.steps.length - 1}`;
  $('#scrubPct').textContent = `${state.steps.length > 1 ? Math.round((state.step / (state.steps.length - 1)) * 100) : 0}%`;
  $('#scrub').value = state.step; syncRange($('#scrub'));
  renderCode(s.line);
  if (state.steps.length > 1 && state.step === state.steps.length - 1) {
    const key = `${state.group}:${state.algo}`;
    if (!loadProgress().completed.includes(key)) markCompleted(key);
  }
}

const CODE_FILE = { py: 'py', js: 'js', java: 'java', cpp: 'cpp' };
function codeLines() {
  if (state.codeLang === 'py' || state.codeLang === 'js') return meta().code[state.codeLang];
  return CODE_EXTRA[`${state.group}:${state.algo}`]?.[state.codeLang] || meta().code.py;
}
// VSCode-style syntax colors (token classes styled per theme in CSS).
const CODE_KEYWORDS = {
  py: ['def','return','if','elif','else','for','while','in','not','and','or','None','True','False','len','range','class','import','from','break','continue','pass','is'],
  js: ['function','return','if','else','for','while','const','let','var','new','null','undefined','true','false','break','continue','of','in','class','this'],
  java: ['public','private','static','void','int','long','double','boolean','class','new','return','if','else','for','while','null','true','false','break','continue','this','final'],
  cpp: ['int','long','double','bool','void','auto','class','struct','return','if','else','for','while','nullptr','true','false','break','continue','const','using','namespace','std','include','vector','queue','stack','priority_queue','pair','size_t'],
};
const CODE_CONTROL = new Set(['if','elif','else','for','while','return','break','continue','in','of']);
function highlightCode(line, lang) {
  const esc = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const kw = new Set(CODE_KEYWORDS[lang] || []);
  const re = /(#[^\n]*|\/\/[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g;
  let out = '', last = 0, m;
  while ((m = re.exec(line))) {
    out += esc(line.slice(last, m.index));
    const [tok, comment, str, num, word] = m;
    if (comment && (lang === 'py' ? tok.startsWith('#') : tok.startsWith('//'))) out += `<span class="tok-com">${esc(tok)}</span>`;
    else if (comment && lang === 'cpp' && tok.startsWith('#')) out += `<span class="tok-ctl">${esc(tok.split(' ')[0])}</span>${esc(tok.slice(tok.split(' ')[0].length))}`;
    else if (comment) out += esc(tok);
    else if (str) out += `<span class="tok-str">${esc(tok)}</span>`;
    else if (num) out += `<span class="tok-num">${esc(tok)}</span>`;
    else if (word) {
      const next = line.slice(re.lastIndex).match(/^\s*(\()?/);
      const prev = line.slice(0, m.index).trimEnd().slice(-1);
      if (kw.has(word)) out += `<span class="${CODE_CONTROL.has(word) ? 'tok-ctl' : 'tok-kw'}">${word}</span>`;
      else if (next && next[1]) out += `<span class="tok-fn">${word}</span>`;
      else if (/^[A-Z]/.test(word)) out += `<span class="tok-type">${word}</span>`;
      else if (prev === '.') out += `<span class="tok-prop">${word}</span>`;
      else out += `<span class="tok-var">${word}</span>`;
    }
    last = re.lastIndex;
  }
  return out + esc(line.slice(last));
}
function renderCode(lineObj) {
  const lines = codeLines();
  let hl = -1;
  if (lineObj && typeof lineObj === 'object') {
    if (state.codeLang === 'py' || state.codeLang === 'js') hl = lineObj[state.codeLang] ?? -1;
    else hl = CODE_EXTRA[`${state.group}:${state.algo}`]?.map?.[state.codeLang]?.[lineObj.py] ?? -1;
  }
  const pre = $('#codePre');
  const cacheKey = `${state.group}:${state.algo}:${state.codeLang}:${lines.length}`;
  if (pre._cacheKey !== cacheKey) {
    pre.innerHTML = lines.map((l, i) =>
      `<span class="line"><span class="ln">${i + 1}</span><span class="src">${highlightCode(l, state.codeLang) || ' '}</span></span>`).join('');
    pre._cacheKey = cacheKey;
    pre.scrollTop = 0;
  }
  const base = algoName(state.algo, state.group).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  $('#codeFile').textContent = `${base}.${CODE_FILE[state.codeLang]}`;
  pre.querySelector('.line.hl')?.classList.remove('hl');
  const hlEl = hl >= 0 ? pre.children[hl] : null;
  if (hlEl) {
    hlEl.classList.add('hl');
    // Follow the running line inside the code block only (never scrolls page).
    const top = hlEl.offsetTop, bottom = top + hlEl.offsetHeight;
    if (top < pre.scrollTop + 8 || bottom > pre.scrollTop + pre.clientHeight - 8) {
      pre.scrollTo({ top: Math.max(0, top - pre.clientHeight / 2 + hlEl.offsetHeight / 2),
                     behavior: reduced ? 'auto' : 'smooth' });
    }
  }
}

/* ---------- player ---------- */
function delay() { return 1050 - Number($('#speed').value) * 95; }
const SVG = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
};
function setPlayIcon() {
  $('#playBtn').innerHTML = state.playing ? SVG.pause : SVG.play;
  $('#playBtn').classList.toggle('is-playing', state.playing);
  syncMini();
}
let ctlVisible = true;
function syncMini() {
  const mini = $('#miniTransport'); if (!mini) return;
  const race = state.group === 'race';
  const playing = race ? state.race.playing : state.playing;
  const total = race ? Math.max(...raceTotals(), 0) : Math.max(state.steps.length - 1, 0);
  const cur = race ? state.race.idx : state.step;
  const pct = total > 0 ? Math.round((cur / total) * 100) : 0;
  $('#miniPlayBtn').innerHTML = playing ? SVG.pause : SVG.play;
  $('#miniStep').textContent = `${cur} / ${total}`;
  $('#miniPct').textContent = `${pct}%`;
  $('#miniBarFill').style.width = `${pct}%`;
  const show = playing && !ctlVisible && !document.querySelector('#page-lab').hidden;
  if (show && mini.hidden) { mini.hidden = false; requestAnimationFrame(() => mini.classList.add('show')); }
  else if (!show) { mini.classList.remove('show'); mini.hidden = true; }
}
function stop() { state.playing = false; clearTimeout(state.timer); setPlayIcon(); }
function play() {
  if (state.step >= state.steps.length - 1) { state.step = 0; state.quizAskedFor = -1; renderStep(); }
  state.playing = true; setPlayIcon(); tick();
}
function tick() {
  if (!state.playing) return;
  if (state.step >= state.steps.length - 1) { stop(); return; }
  // Predict mode: pause before a compare step whose outcome is a swap or not.
  if (state.quiz && state.group === 'sorting') {
    const next = state.steps[state.step + 1];
    const after = state.steps[state.step + 2];
    if (next && next.kind === 'compare' && state.quizAskedFor !== state.step + 1) {
      state.quizAskedFor = state.step + 1;
      state.quizPending = !!(after && after.kind === 'swap' && after.hi.join() === next.hi.join());
      stop(); showQuiz(); return;
    }
  }
  state.timer = setTimeout(() => { state.step++; renderStep(); tick(); }, delay());
}
function showQuiz() {
  const opts = $('#optionsGroup');
  opts.classList.remove('collapsed');
  if (typeof syncAccordionAria === 'function') syncAccordionAria();
  $('#quizQ').textContent = t().quizQ;
  $('#quizYes').textContent = t().quizYes;
  $('#quizNo').textContent = t().quizNo;
  $('#quizBox').hidden = false;
}
function hideQuiz() { $('#quizBox').hidden = true; state.quizPending = null; }
function answerQuiz(yes) {
  if (state.quizPending === null) return;
  state.quizTotal++;
  const right = yes === state.quizPending;
  if (right) { state.quizScore++; recordScore('predict', state.quizScore); }
  $('#quizScore').textContent = `${state.quizScore}/${state.quizTotal}`;
  toast(right ? t().quizRight : t().quizWrong);
  hideQuiz();
  state.step++; renderStep();
  play();
}


/* ---------- race mode ---------- */
function buildRace(newValues) {
  const r = state.race;
  if (newValues || !r.values.length) r.values = randomValues(Number($('#raceSize').value));
  r.stepsA = SORTERS[r.a](r.values);   // identical input for both sides
  r.stepsB = SORTERS[r.b](r.values);
  r.idx = 0;
}
function raceTotals() { return [state.race.stepsA.length - 1, state.race.stepsB.length - 1]; }
function setRacePlayIcon() {
  $('#racePlayBtn').innerHTML = state.race.playing ? SVG.pause : SVG.play;
  $('#racePlayBtn').classList.toggle('is-playing', state.race.playing);
  syncMini();
}
function stopRace() { state.race.playing = false; clearTimeout(state.race.timer); setRacePlayIcon(); }
function playRace() {
  const r = state.race, [ta, tb] = raceTotals();
  if (r.idx >= Math.max(ta, tb)) { r.idx = 0; renderRace(); }
  r.playing = true; setRacePlayIcon(); tickRace();
}
function tickRace() {
  const r = state.race;
  if (!r.playing) return;
  const [ta, tb] = raceTotals();
  if (r.idx >= Math.max(ta, tb)) { stopRace(); renderRace(); return; }
  r.timer = setTimeout(() => { r.idx++; renderRace(); tickRace(); },
    1050 - Number($('#raceSpeed').value) * 95);
}
function renderRace() {
  const r = state.race, tl = state.lang === 'tl';
  const sides = [
    { key: 'a', id: r.a, steps: r.stepsA }, { key: 'b', id: r.b, steps: r.stepsB },
  ];
  const totals = raceTotals(), maxTotal = Math.max(...totals);
  const done = sides.map((side, i) => r.idx >= totals[i]);
  const bothDone = done[0] && done[1];
  const winner = bothDone ? (totals[0] === totals[1] ? -1 : totals[0] < totals[1] ? 0 : 1) : -2;
  const box = $('#raceStage'), skeletonKey = `${r.a}|${r.b}|${r.values.length}`;
  if (box.dataset.key !== skeletonKey) {
    box.dataset.key = skeletonKey;
    box.innerHTML = sides.map((side, i) => `
      <div class="race-side" data-side="${i}">
        <div class="race-head"><h3>${SORT_META[side.id].name}</h3><span class="race-badge" hidden></span></div>
        <div class="bars race-bars"></div>
        <div class="race-progress"><i></i></div>
        <p class="race-counters mono"></p>
      </div>`).join('');
  }
  sides.forEach((side, i) => {
    const el = box.children[i], step = side.steps[Math.min(r.idx, totals[i])];
    el.classList.toggle('winner', winner === i);
    el.classList.toggle('finished', done[i] && !bothDone);
    const badge = el.querySelector('.race-badge');
    badge.hidden = !(winner === i || (done[i] && !bothDone));
    badge.textContent = winner === i ? t().winner : (tl ? 'tapos na' : 'finished');
    renderBarsInto(el.querySelector('.race-bars'), step);
    el.querySelector('.race-progress i').style.width = `${totals[i] ? (Math.min(r.idx, totals[i]) / totals[i]) * 100 : 100}%`;
    const counters = el.querySelector('.race-counters');
    const text = `${t().comparisons} ${step.cmp} · ${t().swaps} ${step.swp} · ${t().step} ${Math.min(r.idx, totals[i])}/${totals[i]}`;
    if (counters.textContent !== text) {
      counters.textContent = text;
      if (!reduced) { counters.classList.remove('tick'); void counters.offsetWidth; counters.classList.add('tick'); }
    }
  });
  syncMini(); $('#raceStepCount').textContent = `${r.idx} / ${maxTotal}`;
  const banner = $('#raceBanner');
  const name = (i) => SORT_META[sides[i].id].name;
  if (bothDone) {
    if (!loadProgress().completed.includes('race:race')) markCompleted('race:race');
    banner.hidden = false;
    banner.textContent = winner === -1
      ? (tl ? `Tabla! Parehong ${totals[0]} steps.` : `Dead heat — both finished in ${totals[0]} steps.`)
      : (tl ? `${t().winner}: ${name(winner)} — ${totals[winner]} steps laban sa ${totals[1 - winner]}.`
            : `${t().winner}: ${name(winner)} — ${totals[winner]} steps vs ${totals[1 - winner]}.`);
    setExplain(tl
      ? `Parehong input, parehong orasan. ${name(0)}: ${totals[0]} steps. ${name(1)}: ${totals[1]} steps. I-shuffle at ulitin, o palitan ang matchup.`
      : `Same input, same clock. ${name(0)}: ${totals[0]} steps. ${name(1)}: ${totals[1]} steps. Shuffle and run it back, or change the matchup.`, r.idx);
  } else if (done[0] || done[1]) {
    const first = done[0] ? 0 : 1;
    banner.hidden = false;
    banner.textContent = tl
      ? `${name(first)} ang unang natapos sa ${totals[first]} steps — tumatakbo pa ang ${name(1 - first)}…`
      : `${name(first)} finished first in ${totals[first]} steps — ${name(1 - first)} is still sorting…`;
    setExplain(banner.textContent, r.idx);
  } else {
    banner.hidden = true;
    setExplain(r.idx === 0
      ? (tl ? `Parehong values ang dalawa: [${r.values.join(', ')}]. Pindutin ang play — sabay silang gagalaw, isang step bawat tick.`
            : `Both sides get the exact same values: [${r.values.join(', ')}]. Press play — they move together, one step per tick.`)
      : (tl ? `Step ${r.idx}: ${name(0)} ${Math.round((r.idx / totals[0]) * 100)}% · ${name(1)} ${Math.round((r.idx / totals[1]) * 100)}%.`
            : `Step ${r.idx}: ${name(0)} ${Math.round((r.idx / totals[0]) * 100)}% · ${name(1)} ${Math.round((r.idx / totals[1]) * 100)}%.`), r.idx);
  }
}

/* ---------- graphs (BFS / DFS / Dijkstra / A* + builder) ---------- */
const isWeighted = () => state.algo === 'dijkstra' || state.algo === 'astar';
function renderBuilderHint() {
  const mode = state.builder.mode;
  $('#builderHint').textContent = mode === 'connect' ? t().builderHintConnect
    : mode === 'delete' ? t().builderHintDelete : t().builderHintRun;
  $('#builderConnect').setAttribute('aria-pressed', mode === 'connect'); $('#builderConnect').classList.toggle('is-active', mode === 'connect');
  $('#builderDelete').setAttribute('aria-pressed', mode === 'delete'); $('#builderDelete').classList.toggle('is-active', mode === 'delete');
}
function syncGraphSelects() {
  const ids = state.graph.nodes.map(n => n.id);
  if (!ids.includes(state.graphStart)) state.graphStart = ids[0] || 'A';
  if (!ids.includes(state.graphDest)) state.graphDest = ids[ids.length - 1] || state.graphStart;
  for (const [sel, val] of [['#graphStart', state.graphStart], ['#graphDest', state.graphDest]]) {
    $(sel).innerHTML = ids.map(id => `<option value="${id}">${id}</option>`).join('');
    $(sel).value = val;
  }
}
// Any builder mutation: stop playback, rebuild steps on the new graph.
function graphChanged() {
  stop(); state.builder.pick = null;
  syncGraphSelects(); rebuildSteps(true); renderAll(false);
}
function renderGraph(step) {
  const graph = state.graph;
  const pos = Object.fromEntries(graph.nodes.map(n => [n.id, n]));
  const frontierSet = new Set(step.frontier), visitedSet = new Set(step.visited);
  const pathSet = new Set(step.path || []);
  const pathEdges = new Set();
  (step.path || []).forEach((id, i, arr) => { if (i) pathEdges.add([arr[i - 1], id].sort().join('-')); });
  const cls = (id) => [
    id === step.current ? 'current' : visitedSet.has(id) ? 'visited'
      : frontierSet.has(id) ? 'frontier' : 'unseen',
    pathSet.has(id) && step.kind === 'done' ? 'on-path' : '',
    isWeighted() && id === state.graphDest ? 'dest' : '',
    state.builder.pick === id ? 'pick' : '',
  ].join(' ');
  const edgeKey = (a, b) => [a, b].sort().join('-');
  const edges = graph.edges.map(([a, b, w]) => {
    if (!pos[a] || !pos[b]) return '';
    const isPath = pathEdges.has(edgeKey(a, b));
    const isRelax = step.edge && edgeKey(step.edge[0], step.edge[1]) === edgeKey(a, b);
    const active = !isWeighted() && step.current && (a === step.current || b === step.current) &&
      (visitedSet.has(a) || frontierSet.has(a)) && (visitedSet.has(b) || frontierSet.has(b));
    const ecls = isPath ? 'path' : isRelax ? 'relax' : active ? 'active' : '';
    const mx = (pos[a].x + pos[b].x) / 2, my = (pos[a].y + pos[b].y) / 2;
    return `<line x1="${pos[a].x}" y1="${pos[a].y}" x2="${pos[b].x}" y2="${pos[b].y}" class="g-edge-hit" data-edge="${a}|${b}"/>`
      + `<line x1="${pos[a].x}" y1="${pos[a].y}" x2="${pos[b].x}" y2="${pos[b].y}" class="g-edge ${ecls}"/>`
      + `<text x="${mx}" y="${my}" class="g-weight ${ecls}">${w}</text>`;
  }).join('');
  const nodes = graph.nodes.map(n =>
    `<g class="g-node ${cls(n.id)}" data-node="${n.id}" tabindex="0" role="button" aria-label="Node ${n.id}"><circle class="g-node-hit" cx="${n.x}" cy="${n.y}" r="42"/><circle cx="${n.x}" cy="${n.y}" r="27"/><text x="${n.x}" y="${n.y}">${n.id}</text></g>`).join('');
  const chips = (ids, markLast) => ids.length
    ? ids.map((id, i) => `<span class="chip${markLast && i === ids.length - 1 ? ' chip-top' : ''}">${id}${markLast && i === ids.length - 1 ? `<small>${t().top}</small>` : ''}</span>`).join('')
    : `<span class="chip chip-empty">${t().frontierEmpty}</span>`;
  let rows = '';
  if (isWeighted()) {
    const distChips = graph.nodes.map(n => {
      const d = step.dist ? step.dist[n.id] : null;
      const sc = step.scores ? step.scores[n.id] : null;
      const c = n.id === step.current ? 'chip-current' : pathSet.has(n.id) && step.kind === 'done' ? 'chip-done' : '';
      const detail = sc ? `<small>g ${sc.g} · h ${sc.h} · f ${sc.f}</small>` : '';
      return `<span class="chip chip-dist ${c}">${n.id}: ${d === null || d === undefined ? '∞' : d}${detail}</span>`;
    }).join('');
    rows += `<div class="frontier-row"><span class="struct-label">${t().distLabel}</span><div class="chips">${distChips}</div></div>`
      + `<div class="frontier-row"><span class="struct-label">${t().priorityLabel}</span><div class="chips">${chips(step.frontier, false)}</div></div>`
      + `<div class="frontier-row"><span class="struct-label">${t().settledLabel}</span><div class="chips">${step.visited.length ? step.visited.map(id => `<span class="chip chip-done">${id}</span>`).join('<span class="arrow">→</span>') : `<span class="chip chip-empty">—</span>`}</div></div>`;
    if (step.path && step.path.length) {
      rows += `<div class="frontier-row"><span class="struct-label">${t().pathLabel}</span><div class="chips">${step.path.map(id => `<span class="chip chip-done">${id}</span>`).join('<span class="arrow">→</span>')}</div></div>`;
    }
  } else {
    const isBfs = state.algo === 'bfs';
    rows = `<div class="frontier-row"><span class="struct-label">${isBfs ? t().queueLabel : t().stackLabel}</span>
        <div class="chips">${chips(step.frontier, !isBfs)}</div></div>
      <div class="frontier-row"><span class="struct-label">${t().visitedLabel}</span>
        <div class="chips">${step.visited.length ? step.visited.map(id => `<span class="chip chip-done">${id}</span>`).join('<span class="arrow">→</span>') : `<span class="chip chip-empty">—</span>`}</div></div>`;
  }
  $('#graphStage').innerHTML = `
    <svg class="graph-svg" viewBox="0 0 650 420" role="img" aria-label="${GRAPH_META[state.algo].name} graph"><rect class="g-bg" x="0" y="0" width="650" height="420"/>${edges}${nodes}</svg>
    ${rows}
    <div class="graph-legend mono">
      <span><i class="dot current"></i>${t().legendCurrent}</span>
      <span><i class="dot visited"></i>${isWeighted() ? t().settledLabel.toLowerCase() : t().legendVisited}</span>
      <span><i class="dot frontier"></i>${t().legendFrontier}</span>
      <span><i class="dot unseen"></i>${t().legendUnseen}</span>
      ${isWeighted() ? `<span><i class="dot dest"></i>${t().legendDest}</span><span><i class="dot path"></i>${t().legendPath}</span>` : ''}
    </div>`;
  renderBuilderHint();
}

// Builder interactions (delegated: the SVG is rebuilt every step).
function graphNodeTap(id) {
  const b = state.builder, tl = state.lang === 'tl';
  if (b.mode === 'delete') {
    state.graph = removeGraphNode(state.graph, id);
    graphChanged();
    toast(tl ? `Na-delete ang node ${id} at ang mga edge niya.` : `Deleted node ${id} and its edges.`);
    return;
  }
  if (b.mode === 'connect') {
    if (!b.pick) { b.pick = id; renderStep(); return; }
    if (b.pick === id) { b.pick = null; renderStep(); return; }
    const rawW = parseWhole($('#edgeWeight').value, -9999, 9999);
    const res = addGraphEdge(state.graph, b.pick, id, rawW === null ? 3 : rawW);
    const from = b.pick;
    $('#edgeWeight').value = res.weight; // show the clamped weight actually used
    if (!res.added && !res.updated) { toast(tl ? 'Hindi ma-connect ang mga node na iyan.' : 'Those nodes cannot be connected.'); return; }
    state.graph = res.graph;
    graphChanged();
    clearToast();
    toast(res.updated
      ? (tl ? `Na-update ang ${from}–${id}: weight ${res.weight}.` : `Updated ${from}–${id}: weight ${res.weight}.`)
      : (tl ? `Na-connect ang ${from}–${id} (weight ${res.weight}).` : `Connected ${from}–${id} (weight ${res.weight}).`));
    return;
  }
  // Run mode: tapping a node makes it the start.
  stop(); state.graphStart = id; syncGraphSelects(); rebuildSteps(true); renderStep();
}
function graphEdgeTap(a, b) {
  if (state.builder.mode !== 'delete') return;
  const tl = state.lang === 'tl';
  state.graph = removeGraphEdge(state.graph, a, b);
  graphChanged();
  toast(tl ? `Na-delete ang edge ${a}–${b}.` : `Deleted edge ${a}–${b}.`);
}
function graphAddNodeAt(x, y) {
  const res = addGraphNode(state.graph, x, y);
  if (res.full) { toast(t().graphFull); return; }
  state.graph = res.graph;
  graphChanged();
  toast(state.lang === 'tl' ? `Naidagdag ang node ${res.id}. I-Connect mo siya sa iba.` : `Added node ${res.id}. Connect it to the rest.`);
}

/* ---------- structures ---------- */
function logOp(text) {
  const el = $('#opsLog');
  el.textContent = (text + '\n' + el.textContent).split('\n').slice(0, 8).join('\n');
}
function renderStructure() {
  const kind = state.algo, arr = state.struct[kind], box = $('#structure');
  const ops = {
    array: [['arrInsert', t().insertAt, 'primary'], ['arrAppend', t().append], ['arrAccess', t().access], ['arrDelete', t().deleteAt], ['arrSearch', t().searchVal]],
    hash: [['hashInsert', t().hashInsert, 'primary'], ['hashSearch', t().hashSearch], ['hashDelete', t().hashDelete]],
    heap: [['heapInsert', t().heapInsert, 'primary'], ['heapExtract', t().extractMax], ['heapPeek', t().peek]],
    stack: [['push', t().push, 'primary'], ['pop', t().pop], ['peek', t().peek]],
    queue: [['enqueue', t().enqueue, 'primary'], ['dequeue', t().dequeue], ['peek', t().peek]],
    linked: [['insertHead', t().insertHead, 'primary'], ['insertTail', t().insertTail], ['deleteVal', t().deleteVal], ['searchVal', t().searchVal]],
    bst: [['bstInsert', t().insert, 'primary'], ['bstSearch', t().searchVal], ['bstDelete', t().deleteVal],
          ['inorder', t().inorder], ['preorder', t().preorder], ['postorder', t().postorder]],
  }[kind];
  const activeOp = state.structOp[kind] || ops[0][0];
  const busy = state.fx.busy || state.bst.busy;
  $('#structureOps').innerHTML = ops.map(([op, label]) =>
    `<button type="button" class="chip-btn${op === activeOp ? ' primary is-active' : ''}" data-op="${op}" aria-pressed="${op === activeOp}"${busy ? ' disabled' : ''}>${label}</button>`).join('');
  $$('#structureOps [data-op]').forEach(b => b.addEventListener('click', () => {
    state.structOp[kind] = b.dataset.op;
    $$('#structureOps [data-op]').forEach(x => {
      const on = x === b;
      x.classList.toggle('primary', on); x.classList.toggle('is-active', on);
      x.setAttribute('aria-pressed', on);
    });
    structOp(b.dataset.op);
  }));
  $('#structIndexCtl').hidden = kind !== 'array';
  const vLabel = $('#structValueLabel');
  vLabel.textContent = kind === 'hash' ? t().key : t().value;
  vLabel.removeAttribute('data-i18n');
  if (kind === 'bst') { renderBST(); return; }
  if (kind === 'array') { renderArrayStruct(); return; }
  if (kind === 'hash') { renderHashStruct(); return; }
  if (kind === 'heap') { renderHeapStruct(); return; }

  if (!arr.length) {
    box.innerHTML = `<p class="struct-empty">${kind === 'stack' ? t().emptyStack : kind === 'queue' ? t().emptyQueue : t().emptyList}</p>`;
    clearExplain();
    return;
  }
  if (kind === 'stack') {
    box.innerHTML = `<span class="struct-label">↑ ${t().top}</span><div class="stack-visual">${
      arr.map((v, i) => `<div class="stack-item${i === arr.length - 1 ? ' top' : ''}">${v}</div>`).join('')
    }</div><span class="struct-label">base</span>`;
    setExplain(state.lang === 'tl'
      ? `Stack: ${arr.length} item(s). Ang top ay ${arr[arr.length - 1]} — siya lang ang pwedeng i-pop.`
      : `Stack: ${arr.length} item(s). Top is ${arr[arr.length - 1]} — only it can be popped.`);
  } else if (kind === 'queue') {
    box.innerHTML = `<span class="struct-label">${t().front} →</span><div class="queue-visual">${
      arr.map((v, i) => `<div class="node${i === 0 ? ' head' : ''}">${v}<small>${i === 0 ? t().front : i === arr.length - 1 ? t().back : ''}</small></div>`).join('<span class="arrow">→</span>')
    }</div>`;
    setExplain(state.lang === 'tl'
      ? `Queue: ${arr.length} item(s). Si ${arr[0]} ang susunod na aalis (front).`
      : `Queue: ${arr.length} item(s). ${arr[0]} leaves next (front).`);
  } else {
    box.innerHTML = `<span class="struct-label">${t().head} →</span><div class="list-visual">${
      arr.map((v, i) => `<div class="node${i === 0 ? ' head' : ''}">${v}<small>${i === 0 ? t().head : 'node ' + i}</small></div>`).join('<span class="arrow">→</span>')
    }<span class="arrow">→</span><div class="node" style="border-style:dashed">${t().nullNode}</div></div>`;
    setExplain(state.lang === 'tl'
      ? `Linked list: ${arr.length} node(s). Bawat node ay tumuturo sa susunod; ang huli ay tumuturo sa null.`
      : `Linked list: ${arr.length} node(s). Each node points to the next; the last points to null.`);
  }
}

/* ---------- Array / hash table / heap structures ---------- */
function setStructBusy() {
  const busy = state.fx.busy || state.bst.busy;
  $$('#structureOps [data-op]').forEach(b => { b.disabled = busy; });
  $('#structureControls')?.setAttribute('aria-busy', String(busy));
  $('#structureControls')?.classList.toggle('is-busy', busy);
}
function stopFx() { clearTimeout(state.fx.timer); state.fx.busy = false; setStructBusy(); }
function fxMsg(en, tl) { state.fx.msg = { en, tl }; }
function fxExplain(fallbackEn, fallbackTl) {
  setExplain(state.fx.msg ? state.fx.msg[state.lang]
    : (state.lang === 'tl' ? fallbackTl : fallbackEn));
}
// Play frames like bstFrames: each mutates fx/struct state, then re-renders.
function fxFrames(frames, onDone) {
  stopFx();
  let i = 0;
  const stepFn = () => {
    if (i >= frames.length) { state.fx.busy = false; setStructBusy(); if (onDone) onDone(); return; }
    frames[i++]();
    ({ array: renderArrayStruct, hash: renderHashStruct, heap: renderHeapStruct }[state.algo] || renderStructure)();
    renderCode(structCodeLine());
    state.fx.timer = setTimeout(stepFn, reduced ? 0 : 520);
  };
  state.fx.busy = true; setStructBusy(); stepFn();
}
function fxReset() {
  const fx = state.fx;
  fx.hi = []; fx.found = null; fx.bucket = -1; fx.chainAt = -1; fx.msg = null; fx.line = -1;
}
function structVal(max = 999, min = 0) {
  const val = parseWhole($('#structValue').value, min, max);
  if (val === null) {
    toast(t().valueBad.replace('{min}', min).replace('{max}', max));
    return null;
  }
  clearToast();
  return val;
}

function renderArrayStruct() {
  const arr = state.struct.array, box = $('#structure'), fx = state.fx;
  if (!arr.length) {
    box.innerHTML = `<p class="struct-empty">${t().emptyArray}</p>`;
    fxExplain('Empty array — append a value to start.', 'Walang laman ang array — mag-append ng value.');
    return;
  }
  box.innerHTML = `<span class="struct-label">${t().arrayLabel}</span><div class="array-visual">${
    arr.map((v, i) => {
      const cls = fx.found === i ? 'found' : fx.hi.includes(i) ? 'hi' : '';
      return `<div class="cell ${cls}"><b>${v}</b><small>[${i}]</small></div>`;
    }).join('')
  }</div>`;
  fxExplain(`Array of ${arr.length}. Access by index is O(1); insert/delete in the middle shifts the tail.`,
            `Array na may ${arr.length}. O(1) ang access gamit ang index; ang insert/delete sa gitna ay nagshi-shift ng buntot.`);
}
function arrayOp(op) {
  if (state.fx.busy) return;
  const arr = state.struct.array, fx = state.fx, tl = state.lang === 'tl';
  const index = Number($('#structIndex').value);
  fxReset();
  if (op === 'arrAccess') {
    if (!Number.isInteger(index) || index < 0 || index >= arr.length) {
      toast(tl ? `Index 0–${arr.length - 1} lang ang meron.` : `Only indices 0–${arr.length - 1} exist.`); return;
    }
    fx.hi = [index]; fx.found = index; fx.line = ARRAY_LINES.access;
    fxMsg(`a[${index}] = ${arr[index]}. One arithmetic step to the address — O(1), no walking.`,
          `a[${index}] = ${arr[index]}. Isang arithmetic step lang papunta sa address — O(1), walang paglalakad.`);
    renderStructure(); renderCode(structCodeLine());
    logOp(`access(${index}) → ${arr[index]}  // O(1)`);
    return;
  }
  if (op === 'arrSearch') {
    const val = structVal(); if (val === null) return;
    const res = arraySearch(arr, val);
    fx.line = ARRAY_LINES.search;
    const frames = res.path.map(i => () => {
      fx.hi = [i]; fx.found = arr[i] === val ? i : null;
      fxMsg(arr[i] === val ? `a[${i}] = ${val} — found after ${i + 1} check(s).`
                           : `a[${i}] = ${arr[i]} — not ${val}. Keep walking.`,
            arr[i] === val ? `a[${i}] = ${val} — nahanap pagkatapos ng ${i + 1} check(s).`
                           : `a[${i}] = ${arr[i]} — hindi ${val}. Tuloy ang lakad.`);
    });
    if (res.index === -1) frames.push(() => {
      fx.hi = []; fxMsg(`${val} is not in the array (${arr.length} checks).`, `Wala ang ${val} sa array (${arr.length} checks).`);
    });
    fxFrames(frames, () => logOp(`search(${val}) → ${res.index >= 0 ? `index ${res.index}` : 'not found'}  // O(n)`));
    return;
  }
  if (op === 'arrDelete') {
    if (!Number.isInteger(index) || index < 0 || index >= arr.length) {
      toast(tl ? `Index 0–${arr.length - 1} lang ang meron.` : `Only indices 0–${arr.length - 1} exist.`); return;
    }
    const res = arrayDelete(arr, index);
    fx.line = ARRAY_LINES.delete;
    const frames = [() => {
      fx.hi = [index];
      fxMsg(`Delete a[${index}] = ${res.deleted}. Everything after it shifts one slot left.`,
            `I-delete ang a[${index}] = ${res.deleted}. Lahat ng kasunod ay magshi-shift ng isang slot pakaliwa.`);
    }, ...res.shifted.map(k => () => {
      fx.hi = [k];
      fxMsg(`${arr[k]} shifts from [${k}] to [${k - 1}].`, `Magshi-shift ang ${arr[k]} mula [${k}] papuntang [${k - 1}].`);
    }), () => {
      state.struct.array = res.arr; fx.hi = [];
      fxMsg(`Deleted ${res.deleted}. ${res.shifted.length} element(s) shifted — that is the O(n) cost.`,
            `Na-delete ang ${res.deleted}. ${res.shifted.length} element(s) ang nag-shift — iyan ang O(n) na gastos.`);
    }];
    fxFrames(frames, () => logOp(`delete(${index}) → ${res.deleted}, shifted ${res.shifted.length}  // O(n)`));
    return;
  }
  // insert / append
  const val = structVal(); if (val === null) return;
  if (arr.length >= 14) { toast(tl ? 'Puno na ang demo array (14 max). Mag-delete muna.' : 'Demo array is full (14 max). Delete one first.'); return; }
  const at = op === 'arrAppend' ? arr.length : index;
  if (!Number.isInteger(at) || at < 0 || at > arr.length) {
    toast(tl ? `Index 0–${arr.length} lang ang pwede.` : `Index must be 0–${arr.length}.`); return;
  }
  const res = arrayInsert(arr, at, val);
  fx.line = op === 'arrAppend' ? ARRAY_LINES.append : ARRAY_LINES.insert;
  const frames = [...res.shifted.map(k => () => {
    fx.hi = [k];
    fxMsg(`Make room: ${arr[k]} shifts from [${k}] to [${k + 1}].`, `Magbigay ng pwesto: magshi-shift ang ${arr[k]} mula [${k}] papuntang [${k + 1}].`);
  }), () => {
    state.struct.array = res.arr; fx.hi = [at]; fx.found = at;
    fxMsg(op === 'arrAppend'
      ? `Appended ${val} at [${at}] — no shifting at the end, O(1) amortized.`
      : `Inserted ${val} at [${at}]. ${res.shifted.length} element(s) shifted right.`,
      op === 'arrAppend'
      ? `Na-append ang ${val} sa [${at}] — walang shift sa dulo, O(1) amortized.`
      : `Na-insert ang ${val} sa [${at}]. ${res.shifted.length} element(s) ang nag-shift pakanan.`);
  }];
  fxFrames(frames, () => logOp(op === 'arrAppend' ? `append(${val})  // O(1) amortized` : `insert(${at}, ${val}), shifted ${res.shifted.length}  // O(n)`));
}

function renderHashStruct() {
  const buckets = state.struct.hash, box = $('#structure'), fx = state.fx;
  const total = buckets.reduce((n, c) => n + c.length, 0);
  box.innerHTML = `<p class="hash-fn mono">${t().hashFn}: <b>h(k) = k mod ${HASH_SIZE}</b></p>
    <div class="hash-visual">${buckets.map((chain, b) => `
      <div class="bucket-row${fx.bucket === b ? ' active' : ''}">
        <span class="bucket-idx">${t().bucketLabel} ${b}</span>
        <div class="bucket-chain">${chain.length
          ? chain.map((k, i) => `<span class="chain-item${fx.bucket === b && fx.chainAt === i ? (fx.found ? ' found' : ' hi') : ''}">${k}</span>`).join('<span class="arrow">→</span>')
            + '<span class="arrow">→</span><span class="chain-empty">null</span>'
          : `<span class="chain-empty">${t().chainEmpty}</span>`}</div>
      </div>`).join('')}</div>`;
  fxExplain(`Hash table: ${total} key(s) in ${HASH_SIZE} buckets. The hash function jumps straight to the bucket; only its chain is walked.`,
            `Hash table: ${total} key(s) sa ${HASH_SIZE} buckets. Diretso ang hash function sa bucket; ang chain lang niya ang nilalakad.`);
}
function hashOp(op) {
  if (state.fx.busy) return;
  const buckets = state.struct.hash, fx = state.fx;
  const key = structVal(); if (key === null) return;
  const bucket = hashKey(key);
  fxReset();
  const chain = buckets[bucket];
  const hashFrame = () => {
    fx.bucket = bucket; fx.chainAt = -1; fx.line = HASH_LINES.hash;
    fxMsg(`h(${key}) = ${key} mod ${HASH_SIZE} = ${bucket} — go straight to bucket ${bucket}.`,
          `h(${key}) = ${key} mod ${HASH_SIZE} = ${bucket} — diretso sa bucket ${bucket}.`);
  };
  const walkFrames = (upto) => chain.slice(0, upto).map((k, i) => () => {
    fx.bucket = bucket; fx.chainAt = i; fx.found = k === key; fx.line = HASH_LINES.walk[op];
    fxMsg(k === key ? `${k} — that's the key.` : `${k} ≠ ${key} — walk the chain.`,
          k === key ? `${k} — iyan ang key.` : `${k} ≠ ${key} — lakadin ang chain.`);
  });
  if (op === 'hashInsert') {
    const res = hashInsert(buckets, key);
    const frames = [hashFrame, ...walkFrames(res.at === -1 ? chain.length : res.at + 1), () => {
      state.struct.hash = res.buckets; fx.bucket = bucket;
      fx.chainAt = res.at === -1 ? res.buckets[bucket].length - 1 : res.at;
      fx.found = true; fx.line = HASH_LINES.insert;
      fxMsg(res.inserted
        ? (chain.length ? `Bucket ${bucket} was busy — ${key} chains at the end. Collisions are normal; chains keep them cheap.`
                        : `Inserted ${key} into empty bucket ${bucket}.`)
        : `${key} is already in bucket ${bucket} — one copy is enough.`,
        res.inserted
        ? (chain.length ? `May laman na ang bucket ${bucket} — nagkadena ang ${key} sa dulo. Normal ang collisions; mura pa rin dahil sa chain.`
                        : `Na-insert ang ${key} sa bakanteng bucket ${bucket}.`)
        : `Nasa bucket ${bucket} na ang ${key} — sapat na ang isang kopya.`);
    }];
    fxFrames(frames, () => logOp(`insert(${key}) → h=${bucket}${res.inserted ? '' : ' (already present)'}  // avg O(1)`));
  } else if (op === 'hashSearch') {
    const res = hashSearch(buckets, key);
    const frames = [hashFrame, ...walkFrames(res.found ? res.at + 1 : chain.length), () => {
      fx.bucket = bucket; fx.chainAt = res.at; fx.found = res.found; fx.line = HASH_LINES.search;
      fxMsg(res.found ? `Found ${key} in bucket ${bucket} after ${res.probes} probe(s) — the other buckets were never touched.`
                      : `${key} is not in bucket ${bucket}, so it is not in the table at all.`,
            res.found ? `Nahanap ang ${key} sa bucket ${bucket} pagkatapos ng ${res.probes} probe(s) — hindi ginalaw ang ibang buckets.`
                      : `Wala ang ${key} sa bucket ${bucket}, kaya wala siya sa buong table.`);
    }];
    fxFrames(frames, () => logOp(`search(${key}) → h=${bucket}, ${res.found ? `found, ${res.probes} probe(s)` : 'not found'}  // avg O(1)`));
  } else {
    const res = hashDelete(buckets, key);
    const frames = [hashFrame, ...walkFrames(res.at === -1 ? chain.length : res.at + 1), () => {
      state.struct.hash = res.buckets; fx.bucket = bucket; fx.chainAt = -1; fx.found = false; fx.line = HASH_LINES.delete;
      fxMsg(res.deleted ? `Deleted ${key} from bucket ${bucket}; the rest of the chain closes ranks.`
                        : `${key} is not in bucket ${bucket} — nothing to delete.`,
            res.deleted ? `Na-delete ang ${key} sa bucket ${bucket}; nagsara ang natitirang chain.`
                        : `Wala ang ${key} sa bucket ${bucket} — walang ide-delete.`);
    }];
    fxFrames(frames, () => logOp(`delete(${key}) → h=${bucket}, ${res.deleted ? 'removed' : 'not found'}  // avg O(1)`));
  }
}

function renderHeapStruct() {
  const heap = state.struct.heap, box = $('#structure'), fx = state.fx;
  if (!heap.length) {
    box.innerHTML = `<p class="struct-empty">${t().emptyHeap}</p>`;
    fxExplain('Empty heap — insert a value to start.', 'Walang laman ang heap — mag-insert ng value.');
    return;
  }
  const depth = Math.floor(Math.log2(heap.length)) + 1;
  const W = 560, dy = 72, pad = 36, H = (depth - 1) * dy + pad * 2;
  const pos = heap.map((v, i) => {
    const d = Math.floor(Math.log2(i + 1));
    const slots = 2 ** d, slot = i - (slots - 1);
    return { x: ((slot + 0.5) / slots) * W, y: pad + d * dy };
  });
  const edges = heap.map((v, i) => i === 0 ? '' :
    `<line x1="${pos[(i - 1) >> 1].x}" y1="${pos[(i - 1) >> 1].y}" x2="${pos[i].x}" y2="${pos[i].y}" class="heap-edge"/>`).join('');
  const nodes = heap.map((v, i) => {
    const cls = fx.hi.includes(i) ? (fx.found ? 'hi' : 'swap') : i === 0 ? 'root' : '';
    return `<g class="heap-node ${cls}"><circle cx="${pos[i].x}" cy="${pos[i].y}" r="22"/><text x="${pos[i].x}" y="${pos[i].y}">${v}</text></g>`;
  }).join('');
  box.innerHTML = `<span class="struct-label">${t().heapTreeLabel}</span>
    <svg class="heap-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Binary max-heap">${edges}${nodes}</svg>
    <span class="struct-label">${t().heapArrayLabel}</span>
    <div class="heap-array">${heap.map((v, i) => {
      const cls = fx.hi.includes(i) ? (fx.found ? 'hi' : 'swap') : i === 0 ? 'root' : '';
      return `<div class="cell ${cls}"><b>${v}</b><small>[${i}]</small></div>`;
    }).join('')}</div>`;
  fxExplain(`Max-heap of ${heap.length}: root ${heap[0]} is the maximum. Children of [i] live at [2i+1] and [2i+2] — no pointers needed.`,
            `Max-heap na may ${heap.length}: ang root na ${heap[0]} ang pinakamalaki. Ang mga anak ng [i] ay nasa [2i+1] at [2i+2] — hindi kailangan ng pointers.`);
}
function heapOp(op) {
  if (state.fx.busy) return;
  const heap = state.struct.heap, fx = state.fx, tl = state.lang === 'tl';
  fxReset();
  if (op === 'heapPeek') {
    if (!heap.length) { toast(t().emptyHeap); return; }
    fx.hi = [0]; fx.found = true; fx.line = HEAP_LINES.peek;
    fxMsg(`Peek: the maximum is ${heap[0]}, sitting at the root — O(1).`,
          `Peek: ang pinakamalaki ay ${heap[0]}, nasa root — O(1).`);
    renderStructure(); renderCode(structCodeLine());
    logOp(`peek() → ${heapPeek(heap)}  // O(1)`);
    return;
  }
  if (op === 'heapInsert') {
    const val = structVal(99); if (val === null) return;
    if (heap.length >= 15) { toast(tl ? 'Puno na ang demo heap (15 max). Mag-extract muna.' : 'Demo heap is full (15 max). Extract one first.'); return; }
    const res = heapInsert(heap, val);
    const startArr = [...heap, val];
    const frames = [() => {
      state.struct.heap = startArr; fx.hi = [startArr.length - 1]; fx.found = true; fx.line = HEAP_LINES.insertDone;
      fxMsg(`${val} joins at the end of the array, then bubbles up past smaller parents.`,
            `Sumasali ang ${val} sa dulo ng array, tapos magba-bubble up lagpas sa mas maliliit na magulang.`);
    }, ...res.swaps.map(([p, i], k) => () => {
      state.struct.heap = applySwaps(startArr, res.swaps, k + 1);
      fx.hi = [p, i]; fx.found = false; fx.line = HEAP_LINES.insert;
      fxMsg(`${val} > parent ${state.struct.heap[i]} — swap up.`, `${val} > magulang na ${state.struct.heap[i]} — mag-swap pataas.`);
    }), () => {
      state.struct.heap = res.heap; fx.hi = [res.index]; fx.found = true;
      fxMsg(res.swaps.length ? `${val} settles at index ${res.index} after ${res.swaps.length} swap(s) — heap property restored.`
                             : `${val} stays at index ${res.index}; its parent is already bigger.`,
            res.swaps.length ? `Tumigil ang ${val} sa index ${res.index} pagkatapos ng ${res.swaps.length} swap(s) — ayos na ulit ang heap property.`
                             : `Mananatili ang ${val} sa index ${res.index}; mas malaki na ang magulang niya.`);
    }];
    fxFrames(frames, () => logOp(`insert(${val}) → index ${res.index}, ${res.swaps.length} swap(s)  // O(log n)`));
    return;
  }
  // extract max
  if (!heap.length) { toast(t().emptyHeap); return; }
  const res = heapExtractMax(heap);
  const frames = [() => {
    fx.hi = [0]; fx.found = true; fx.line = HEAP_LINES.extract;
    fxMsg(`Extract max: ${res.max} leaves from the root.`, `Extract max: aalis ang ${res.max} mula sa root.`);
  }];
  if (res.moved !== null && res.heap.length) {
    const startArr = [res.moved, ...heap.slice(1, -1)];
    frames.push(() => {
      state.struct.heap = startArr; fx.hi = [0]; fx.found = false; fx.line = HEAP_LINES.sift;
      fxMsg(`Last element ${res.moved} moves to the root, then sifts down past bigger children.`,
            `Ang huling element na ${res.moved} ay lilipat sa root, tapos magsi-sift down lagpas sa mas malalaking anak.`);
    });
    res.swaps.forEach(([i, c], k) => frames.push(() => {
      state.struct.heap = applySwaps(startArr, res.swaps, k + 1);
      fx.hi = [i, c]; fx.found = false; fx.line = HEAP_LINES.sift;
      fxMsg(`Child ${state.struct.heap[i]} is bigger — swap down.`, `Mas malaki ang anak na ${state.struct.heap[i]} — mag-swap pababa.`);
    }));
  }
  frames.push(() => {
    state.struct.heap = res.heap; fx.hi = res.heap.length ? [0] : []; fx.found = true;
    fxMsg(res.heap.length ? `Done. New maximum at the root: ${res.heap[0]}.` : 'Done. The heap is empty.',
          res.heap.length ? `Tapos. Bagong pinakamalaki sa root: ${res.heap[0]}.` : 'Tapos. Walang laman ang heap.');
  });
  fxFrames(frames, () => logOp(`extractMax() → ${res.max}, ${res.swaps.length} swap(s)  // O(log n)`));
}

/* ---------- BST ---------- */
function stopBst() { clearTimeout(state.bst.timer); state.bst.busy = false; setStructBusy(); }
function bstMsg(en, tl) { state.bst.msg = { en, tl }; }
function renderBST() {
  const b = state.bst, box = $('#structure');
  if (!b.msg) bstMsg('Smaller goes left, bigger goes right. Insert, search, delete, or run a traversal.',
                      'Mas maliit sa kaliwa, mas malaki sa kanan. Mag-insert, mag-search, mag-delete, o mag-traversal.');
  setExplain(b.msg[state.lang]);
  if (!b.root) {
    box.innerHTML = `<p class="struct-empty">${state.lang === 'tl' ? 'Walang laman ang tree — mag-insert ng value (1–99).' : 'Empty tree — insert a value (1–99) to plant the root.'}</p>`;
    return;
  }
  const { nodes, edges, width, height } = bstLayout(b.root);
  const dx = 66, dy = 74, r = 22, pad = 34;
  const W = Math.max(340, (width - 1) * dx + pad * 2), H = (height - 1) * dy + pad * 2;
  const x0 = (W - (width - 1) * dx) / 2;
  const pos = Object.fromEntries(nodes.map(n => [n.val, { x: x0 + n.x * dx, y: pad + n.y * dy }]));
  const pathSet = new Set(b.path), outSet = new Set(b.output);
  const edgeSvg = edges.map(e => {
    const on = pathSet.has(e.from) && pathSet.has(e.to);
    return `<line x1="${pos[e.from].x}" y1="${pos[e.from].y}" x2="${pos[e.to].x}" y2="${pos[e.to].y}" class="bst-edge${on ? ' on-path' : ''}"/>`;
  }).join('');
  const nodeSvg = nodes.map(n => {
    const cls = n.val === b.current ? (b.found === false ? 'missing' : 'current')
      : outSet.has(n.val) ? 'output' : pathSet.has(n.val) ? 'path' : '';
    return `<g class="bst-node ${cls}"><circle cx="${pos[n.val].x}" cy="${pos[n.val].y}" r="${r}"/><text x="${pos[n.val].x}" y="${pos[n.val].y}">${n.val}</text></g>`;
  }).join('');
  const out = b.output.length
    ? `<div class="frontier-row"><span class="struct-label">${b.outputLabel} · ${t().traversalOut}</span>
         <div class="chips">${b.output.map(v => `<span class="chip chip-done">${v}</span>`).join('<span class="arrow">→</span>')}</div></div>`
    : '';
  box.innerHTML = `<svg class="bst-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Binary search tree">${edgeSvg}${nodeSvg}</svg>${out}`;
}
// Play a list of frames; each frame mutates bst state then re-renders.
function bstFrames(frames, onDone) {
  stopBst();
  let i = 0;
  const stepFn = () => {
    if (i >= frames.length) { state.bst.busy = false; setStructBusy(); if (onDone) onDone(); return; }
    frames[i++]();
    renderBST(); renderCode(bstCodeLine());
    state.bst.timer = setTimeout(stepFn, reduced ? 0 : 560);
  };
  state.bst.busy = true; setStructBusy(); stepFn();
}
function bstPathFrames(path, val, line, verb) {
  return path.map((nodeVal, i) => () => {
    const b = state.bst;
    b.path = path.slice(0, i + 1); b.current = nodeVal; b.found = null; b.output = [];
    b.line = typeof line === 'function' ? line(val, nodeVal) : line;
    if (val === nodeVal) bstMsg(`Found ${val} — that's this node.`, `Nahanap ang ${val} — ito mismo ang node.`);
    else if (val < nodeVal) bstMsg(`${verb} ${val}: ${val} < ${nodeVal}, go left.`, `${verb} ${val}: ${val} < ${nodeVal}, pumunta sa kaliwa.`);
    else bstMsg(`${verb} ${val}: ${val} > ${nodeVal}, go right.`, `${verb} ${val}: ${val} > ${nodeVal}, pumunta sa kanan.`);
  });
}
function bstOp(op) {
  const b = state.bst, tl = state.lang === 'tl';
  if (['inorder', 'preorder', 'postorder'].includes(op)) {
    const seq = bstTraverse(b.root, op);
    if (!seq.length) { toast(tl ? 'Walang laman ang tree.' : 'The tree is empty.'); return; }
    const label = { inorder: t().inorder, preorder: t().preorder, postorder: t().postorder }[op];
    const rule = {
      inorder: ['Left, node, right — a BST inorder walk comes out sorted.', 'Kaliwa, node, kanan — ang inorder ng BST ay lumalabas na naka-sort.'],
      preorder: ['Node, left, right — root first, handy for copying a tree.', 'Node, kaliwa, kanan — root muna, pang-kopya ng tree.'],
      postorder: ['Left, right, node — children before parent, handy for deleting a tree.', 'Kaliwa, kanan, node — anak bago magulang, pang-delete ng tree.'],
    }[op];
    bstFrames(seq.map((v, i) => () => {
      b.path = []; b.current = v; b.found = true; b.output = seq.slice(0, i + 1);
      b.outputLabel = label; b.line = BST_LINES[op];
      bstMsg(`${label}: visit ${v}. ${rule[0]}`, `${label}: bisitahin si ${v}. ${rule[1]}`);
    }), () => {
      b.current = null;
      bstMsg(`${label} done: ${seq.join(' → ')}.${op === 'inorder' ? ' Sorted, every time.' : ''}`,
             `Tapos ang ${label}: ${seq.join(' → ')}.${op === 'inorder' ? ' Naka-sort, palagi.' : ''}`);
      renderBST(); logOp(`${op}() → [${seq.join(', ')}]`);
    });
    return;
  }
  const val = structVal(99, 1);
  if (val === null) return;
  if (op === 'bstInsert') {
    if (treeSize(b.root) >= 15) { toast(tl ? 'Puno na ang demo tree (15 nodes max). Mag-delete muna.' : 'Demo tree is full (15 nodes max). Delete one first.'); return; }
    const res = bstInsert(b.root, val);
    const frames = bstPathFrames(res.path, val, (v, n) => v < n ? BST_LINES.insertLeft : v > n ? BST_LINES.insertRight : BST_LINES.insertEqual, tl ? 'I-insert ang' : 'Insert');
    frames.push(() => {
      b.root = res.root; b.current = val; b.found = !res.duplicate; b.line = res.duplicate ? BST_LINES.insertDuplicate : BST_LINES.insertDone;
      if (res.duplicate) bstMsg(`${val} is already in the tree — BSTs here keep one copy.`, `Nasa tree na ang ${val} — isang kopya lang dito.`);
      else bstMsg(`Inserted ${val} as a new leaf. Tree now has ${treeSize(b.root)} node(s).`, `Na-insert ang ${val} bilang bagong leaf. ${treeSize(b.root)} node(s) na ang tree.`);
    });
    bstFrames(frames, () => logOp(res.duplicate ? `insert(${val}) → already present` : `insert(${val}) → leaf added, path ${res.path.join(' → ') || 'root'}`));
  } else if (op === 'bstSearch') {
    const res = bstSearch(b.root, val);
    const frames = bstPathFrames(res.path, val, BST_LINES.search, tl ? 'Hanapin ang' : 'Search');
    frames.push(() => {
      b.current = res.found ? val : res.path[res.path.length - 1] ?? null;
      b.found = res.found; b.line = BST_LINES.searchDone;
      bstMsg(res.found ? `Found ${val} in ${res.path.length} comparison(s) — half the tree skipped each step.`
                       : `${val} is not in the tree. The search fell off a leaf after ${res.path.length} comparison(s).`,
             res.found ? `Nahanap ang ${val} sa ${res.path.length} comparison(s) — kalahati ng tree ang nalaktawan bawat step.`
                       : `Wala ang ${val} sa tree. Nahulog ang search sa leaf pagkatapos ng ${res.path.length} comparison(s).`);
    });
    bstFrames(frames, () => logOp(`search(${val}) → ${res.found ? 'found' : 'not found'}, path ${res.path.join(' → ') || '∅'}`));
  } else if (op === 'bstDelete') {
    const res = bstDelete(b.root, val);
    const frames = bstPathFrames(res.path, val, (v, n) => v < n ? BST_LINES.deleteLeft : v > n ? BST_LINES.deleteRight : BST_LINES.deleteEqual, tl ? 'I-delete ang' : 'Delete');
    frames.push(() => {
      b.root = res.root; b.path = []; b.current = res.successor; b.found = res.deleted;
      b.line = !res.deleted ? BST_LINES.deleteDone : res.successor !== null ? BST_LINES.deleteSuccessor : BST_LINES.deleteChild;
      if (!res.deleted) bstMsg(`${val} is not in the tree — nothing to delete.`, `Wala ang ${val} sa tree — walang ide-delete.`);
      else if (res.successor !== null) bstMsg(`Deleted ${val}. It had two children, so its inorder successor ${res.successor} took its place.`,
                                              `Na-delete ang ${val}. Dalawa ang anak niya, kaya ang inorder successor na ${res.successor} ang pumalit.`);
      else bstMsg(`Deleted ${val}. Its child (if any) slid up into its place.`, `Na-delete ang ${val}. Ang anak niya (kung meron) ang umakyat sa pwesto niya.`);
    });
    bstFrames(frames, () => logOp(`delete(${val}) → ${res.deleted ? 'removed' + (res.successor !== null ? `, successor ${res.successor}` : '') : 'not found'}`));
  }
}

function structOp(op) {
  if (state.fx.busy || state.bst.busy) { toast(t().structBusy); return; }
  markCompleted(`structures:${state.algo}`);
  if (state.algo === 'bst') { bstOp(op); return; }
  if (state.algo === 'array') { arrayOp(op); return; }
  if (state.algo === 'hash') { hashOp(op); return; }
  if (state.algo === 'heap') { heapOp(op); return; }
  const kind = state.algo, arr = state.struct[kind];
  const tl = state.lang === 'tl';
  const needVal = ['push', 'enqueue', 'insertHead', 'insertTail', 'deleteVal', 'searchVal'].includes(op);
  const val = needVal ? structVal() : null;
  if (needVal && val === null) return;
  // Every op highlights its own snippet line.
  state.fx.line = SIMPLE_STRUCT_LINES[kind]?.[op] || -1;
  clearToast();
  switch (op) {
    case 'push': arr.push(val); logOp(`push(${val}) → top = ${val}`); break;
    case 'pop': logOp(arr.length ? `pop() → ${arr.pop()}` : 'pop() → empty!'); break;
    case 'peek': logOp(arr.length ? `peek() → ${kind === 'queue' ? arr[0] : arr[arr.length - 1]}` : 'peek() → empty!'); break;
    case 'enqueue': arr.push(val); logOp(`enqueue(${val}) → back = ${val}`); break;
    case 'dequeue': logOp(arr.length ? `dequeue() → ${arr.shift()}` : 'dequeue() → empty!'); break;
    case 'insertHead': arr.unshift(val); logOp(`insertHead(${val}) — O(1), no walking needed`); break;
    case 'insertTail': arr.push(val); logOp(`insertTail(${val}) — walked ${Math.max(0, arr.length - 1)} node(s)`); break;
    case 'deleteVal': {
      const i = arr.indexOf(val);
      if (i >= 0) { arr.splice(i, 1); logOp(`delete(${val}) — found at index ${i}, unlinked`); }
      else logOp(`delete(${val}) — not found`);
      break;
    }
    case 'searchVal': {
      const i = arr.indexOf(val);
      logOp(i >= 0 ? `search(${val}) — found at index ${i} after ${i + 1} step(s)` : `search(${val}) — not found after ${arr.length} step(s)`);
      toast(i >= 0 ? (tl ? `Nahanap ang ${val} sa index ${i}.` : `Found ${val} at index ${i}.`) : (tl ? `Walang ${val} sa list.` : `${val} is not in the list.`));
      break;
    }
  }
  renderStructure();
  renderCode(structCodeLine());
}

/* ---------- custom sliders: fill + value bubble ---------- */
function syncRange(el) {
  const min = Number(el.min) || 0, max = Number(el.max) || 100, val = Number(el.value) || 0;
  el.style.setProperty('--fill', `${max > min ? ((val - min) / (max - min)) * 100 : 0}%`);
  const out = document.getElementById(el.id + 'Val');
  if (out) out.textContent = val;
}
function syncRanges() { $$('input.range').forEach(syncRange); }
$$('input.range').forEach(el => el.addEventListener('input', () => syncRange(el)));

/* ---------- events ---------- */
function shuffle() {
  if (state.group === 'graphs' || state.group === 'structures') return;
  if (state.group === 'race') { stopRace(); buildRace(true); renderRace(); return; }
  stop(); hideQuiz(); state.quizAskedFor = -1;
  state.values = randomValues(Number($('#size').value));
  if (state.group === 'searching') {
    // Half the time pick a target that exists, so search succeeds often.
    state.target = Math.random() < 0.6
      ? state.values[Math.floor(Math.random() * state.values.length)]
      : 5 + Math.floor(Math.random() * 91);
    $('#targetInput').value = state.target;
  }
  rebuildSteps(true); renderAll();
}

$('#playBtn').addEventListener('click', () => state.playing ? stop() : play());
$('#nextBtn').addEventListener('click', () => { stop(); if (state.step < state.steps.length - 1) { state.step++; renderStep(); } });
$('#prevBtn').addEventListener('click', () => { stop(); if (state.step > 0) { state.step--; renderStep(); } });
$('#resetBtn').addEventListener('click', () => { stop(); state.step = 0; state.quizAskedFor = -1; hideQuiz(); renderStep(); });
$('#scrub').addEventListener('input', (e) => { stop(); state.step = Number(e.target.value); renderStep(); });
$('#shuffleBtn').addEventListener('click', shuffle);
$('#randomBtn').addEventListener('click', () => {
  const vals = randomValues(Number($('#size').value));
  $('#customInput').value = vals.join(', ');
  stop(); hideQuiz(); state.quizAskedFor = -1;
  state.values = vals;
  if (state.group === 'searching') {
    state.target = Math.random() < 0.6
      ? vals[Math.floor(Math.random() * vals.length)]
      : 5 + Math.floor(Math.random() * 91);
    $('#targetInput').value = state.target;
  }
  rebuildSteps(true); renderAll();
  toast(state.lang === 'tl' ? 'Random values — pwede mong i-edit sa Custom values.' : 'Random values — edit them in Custom values if you like.');
});
$('#size').addEventListener('change', shuffle);
$('#targetInput').addEventListener('change', () => {
  const val = parseWhole($('#targetInput').value, -999, 999);
  if (val === null) { // cleared/invalid target: restore, never silently 0
    $('#targetInput').value = state.target;
    toast(t().targetBad);
    return;
  }
  clearToast();
  state.target = val;
  stop(); rebuildSteps(true); renderStep();
});
$('#customBtn').addEventListener('click', () => {
  const vals = $('#customInput').value.split(/[,\s]+/).filter(Boolean).map(Number);
  if (vals.length < 3 || vals.length > 40 || vals.some(v => !Number.isInteger(v) || v < 1 || v > 999)) { toast(t().customBad); return; }
  clearToast();
  stop(); state.values = vals; $('#size').value = Math.min(40, Math.max(5, vals.length)); syncRange($('#size'));
  rebuildSteps(true); renderAll();
});
$('#quizToggle').addEventListener('change', (e) => {
  state.quiz = e.target.checked; state.quizAskedFor = -1; hideQuiz();
  if (!state.quiz) { state.quizScore = 0; state.quizTotal = 0; $('#quizScore').textContent = ''; }
});
$('#quizYes').addEventListener('click', () => answerQuiz(true));
$('#quizNo').addEventListener('click', () => answerQuiz(false));
$$('[data-code-lang]').forEach(b => b.addEventListener('click', () => setCodeLang(b.dataset.codeLang)));
function setCodeLang(l) {
  if (l === state.codeLang) return;
  state.codeLang = l;
  const pre = $('#codePre'); pre.classList.remove('code-switch'); void pre.offsetWidth; pre.classList.add('code-switch');
  $$('[data-code-lang]').forEach(b => b.setAttribute('aria-selected', b.dataset.codeLang === l));
  if (state.group === 'structures') renderCode(structCodeLine());
  else if (state.group !== 'race' && state.steps[state.step]) renderCode(state.steps[state.step].line);
}
$('#codeCopy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(codeLines().join('\n')); toast(t().copied); }
  catch (e) { toast(codeLines().join('\n').slice(0, 60) + '…'); }
});
$('#racePlayBtn').addEventListener('click', () => state.race.playing ? stopRace() : playRace());
$('#raceResetBtn').addEventListener('click', () => { stopRace(); state.race.idx = 0; renderRace(); });
$('#raceShuffleBtn').addEventListener('click', shuffle);
$('#raceSize').addEventListener('change', () => { stopRace(); buildRace(true); renderRace(); });
for (const [sel, key] of [['#raceA', 'a'], ['#raceB', 'b']]) {
  $(sel).addEventListener('change', (e) => {
    stopRace(); state.race[key] = e.target.value; buildRace(false); renderAll(false);
  });
}
$('#graphStart').addEventListener('change', (e) => {
  stop(); state.graphStart = e.target.value; rebuildSteps(true); renderStep();
});
$('#graphDest').addEventListener('change', (e) => {
  stop(); state.graphDest = e.target.value; rebuildSteps(true); renderStep();
});
function setBuilderMode(mode) {
  state.builder.mode = state.builder.mode === mode ? 'run' : mode;
  state.builder.pick = null;
  renderBuilderHint(); renderStep();
}
$('#builderConnect').addEventListener('click', () => setBuilderMode('connect'));
$('#builderDelete').addEventListener('click', () => setBuilderMode('delete'));
$('#builderAdd').addEventListener('click', () => {
  // Place at the emptiest spot on a coarse grid (no drag needed on mobile).
  let best = null, bestScore = -1;
  for (let x = 70; x <= 580; x += 85) for (let y = 60; y <= 360; y += 75) {
    const d = Math.min(...state.graph.nodes.map(n => Math.hypot(n.x - x, n.y - y)), 999);
    if (d > bestScore) { bestScore = d; best = { x, y }; }
  }
  graphAddNodeAt(best.x, best.y);
});
$('#builderReset').addEventListener('click', () => {
  state.graph = defaultGraph();
  state.builder.mode = 'run';
  graphChanged();
  toast(state.lang === 'tl' ? 'Na-reset ang graph sa default.' : 'Graph reset to the default.');
});
$('#graphStage').addEventListener('click', (e) => {
  const nodeEl = e.target.closest('[data-node]');
  if (nodeEl) { graphNodeTap(nodeEl.dataset.node); return; }
  const edgeEl = e.target.closest('[data-edge]');
  if (edgeEl) { const [a, b] = edgeEl.dataset.edge.split('|'); graphEdgeTap(a, b); return; }
  const svg = e.target.closest('svg.graph-svg');
  if (svg && state.builder.mode !== 'delete') {
    const r = svg.getBoundingClientRect();
    graphAddNodeAt(((e.clientX - r.left) / r.width) * 650, ((e.clientY - r.top) / r.height) * 420);
  }
});
$('#graphStage').addEventListener('keydown', (e) => {
  const nodeEl = e.target.closest && e.target.closest('[data-node]');
  if (nodeEl && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); graphNodeTap(nodeEl.dataset.node); }
});
['#themeBtn','#themeBtnM'].forEach(id=>$(id)?.addEventListener('click', (e) => {
  const flip = () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; applyTheme(); };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduced) { flip(); return; }
  const r = e.currentTarget.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const vt = document.startViewTransition(flip);
  vt.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 550, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' });
  }).catch(() => {});
}));
['#langEn','#langEnM'].forEach(id=>$(id)?.addEventListener('click', () => { state.lang = 'en'; localStorage.setItem('bigohno_lang', 'en'); applyLang(); }));
['#langTl','#langTlM'].forEach(id=>$(id)?.addEventListener('click', () => { state.lang = 'tl'; localStorage.setItem('bigohno_lang', 'tl'); applyLang(); }));
$$('[data-goto]').forEach(b => b.addEventListener('click', () => goLab(b.dataset.goto, GROUPS[b.dataset.goto][0])));
$$('.brand').forEach(b=>b.addEventListener('click', (e) => { e.preventDefault(); router.go('home'); }));

document.addEventListener('keydown', (e) => {
  if (document.body.dataset.page !== 'lab') return;
  if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  if (document.activeElement.closest && document.activeElement.closest('.CodeMirror')) return;
  // A focused button owns Space (native activation); an open custom
  // dropdown owns arrows/Enter/Esc/typeahead.
  if (e.code === 'Space' && document.activeElement.closest?.('button, a, [role="button"]')) return;
  if (document.querySelector('.dd-menu:not([hidden])')) return;
  if (state.group === 'structures') return;
  if (state.group === 'race') {
    if (e.code === 'Space') { e.preventDefault(); state.race.playing ? stopRace() : playRace(); }
    else if (e.key.toLowerCase() === 'r') shuffle();
    return;
  }
  if (e.code === 'Space') { e.preventDefault(); state.playing ? stop() : play(); }
  else if (e.key === 'ArrowRight') $('#nextBtn').click();
  else if (e.key === 'ArrowLeft') $('#prevBtn').click();
  else if (e.key.toLowerCase() === 'r') shuffle();
});

$('#algoSearch')?.addEventListener('input', (e) => {
  pickerQuery = e.target.value;
  buildPicker();
});
$('#algoSearchClear')?.addEventListener('click', () => {
  pickerQuery = '';
  buildPicker({ animate: true });
  $('#algoSearch')?.focus();
});

/* ---------- pages / router ---------- */
const shownPages = new Set();
const pageRenderers = {
  home: renderHome, playground: renderPlayground, challenges: renderChallenges,
  learn: renderLearn, progress: renderProgress,
};
const ctx = {
  lang: () => state.lang, t, toast, icons,
  // Playground tester "Watch it in the Lab": exact values + algorithm.
  openLabWith(group, algo, values, target) {
    goLab(group, algo, { values, target });
  },
  bindOpenLab(root) {
    if (!root) return;
    root.querySelectorAll('[data-open-lab]').forEach((b) => {
      if (b.dataset.bound) return;
      b.dataset.bound = '1';
      b.addEventListener('click', () => {
        const [group, algo] = b.dataset.openLab.split(':');
        goLab(group, algo, { predict: b.dataset.predict === '1' });
      });
    });
  },
};
function updateTitle() {
  const page = document.body.dataset.page || 'home';
  const key = 'title' + page[0].toUpperCase() + page.slice(1);
  if (t()[key]) document.title = t()[key];
}
ctx.bindOpenLab(document.querySelector('.sidebar'));
function refreshPages() {
  for (const page of shownPages) if (pageRenderers[page]) pageRenderers[page](ctx);
}
const router = createRouter({
  onShow(page) {
    clearToast();
    shownPages.add(page);
    if (page === 'lab') markVisited(`${state.group}:${state.algo}`);
    else if (pageRenderers[page]) pageRenderers[page](ctx);
    const section = document.querySelector(`section[data-page="${page}"]`);
    if (section) {
      // Wait out the splash gate on first load so the entrance is seen.
      const gateDelay = document.documentElement.classList.contains('splash-gate') ? 1.42 : 0;
      const targets = page === 'lab'
        ? section.querySelectorAll('.lab-picker, .stage-head, .stage, .explain, .ctl-panel:not([hidden]), .code-card')
        : section.querySelectorAll(
          ':scope > .hero, :scope > .section-title, :scope > .section-sub, :scope > .how, '
          + ':scope > .page-head, :scope > .stats-row, :scope > .pg-grid > *, '
          + ':scope > .challenge-grid > *, :scope > .learn-grid > *, '
          + ':scope > .progress-block, :scope > .featured-grid > *, :scope > .category-grid > *');
      animateIn(targets, { y: 12, stagger: 0.045, duration: 0.46, delay: gateDelay });
    }
    updateTitle();
  },
});
function goLab(group, algo, { predict = false, values = null, target = null } = {}) {
  if (parseHash(location.hash) !== 'lab') location.hash = 'lab';
  router.show('lab', { scroll: false });
  if (Array.isArray(values) && values.length) {
    state.values = [...values];
    $('#customInput').value = values.join(', ');
    $('#size').value = Math.min(40, Math.max(5, values.length)); syncRange($('#size'));
    if (Number.isInteger(target)) { state.target = target; $('#targetInput').value = target; }
    // Shareable exact state in the URL (refresh keeps the same bars).
    const q = new URLSearchParams({ group, algo, values: values.join(',') });
    if (group === 'searching' && Number.isInteger(target)) q.set('target', target);
    history.replaceState(null, '', `${location.pathname}?${q}#lab`);
  }
  select(group, algo);
  if (predict) {
    state.quiz = true; $('#quizToggle').checked = true;
    state.quizAskedFor = -1;
    toast(state.lang === 'tl' ? 'Predict mode: i-play at hulaan ang bawat swap.' : 'Predict mode on — press play and call each swap.');
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
}

/* ---------- init ---------- */
preloadMotion();
// Splash: ~900ms bars-swap on first load only; pointer-events:none + CSS
// auto-hide mean it can never trap the page, even if this script dies.
(function splash() {
  const el = $('#splash');
  let seen = false;
  try { seen = sessionStorage.getItem('bigohno_splash') === '1'; sessionStorage.setItem('bigohno_splash', '1'); } catch (e) {}
  if (!el || reduced || seen) { document.documentElement.classList.remove('splash-gate'); if (el) el.remove(); return; }
  setTimeout(() => { el.classList.add('done'); setTimeout(() => { document.documentElement.classList.remove('splash-gate'); el.remove(); }, 390); }, 1080);
})();
// Mini transport lives on <body>: fixed positioning inside the shell /
// page sections breaks when entrance animations leave a transform on
// an ancestor (it becomes the containing block for fixed elements).
document.body.appendChild($('#miniTransport'));
// Populate race / graph selects.
for (const sel of ['#raceA', '#raceB']) {
  $(sel).innerHTML = Object.entries(SORT_META).map(([id, m]) => `<option value="${id}">${m.name}</option>`).join('');
}
$('#raceA').value = state.race.a; $('#raceB').value = state.race.b;
syncGraphSelects();
setRacePlayIcon();
state.values = randomValues(Number($('#size').value));
// Deep links: ?algo=quick|binary|stack... &step=N &theme=dark &lang=tl
const params = new URLSearchParams(location.search);
// ?algo=heap is ambiguous (Heap Sort vs Binary Heap): ?group= disambiguates.
if (GROUPS[params.get('group')]?.includes(params.get('algo'))) {
  state.group = params.get('group'); state.algo = params.get('algo');
} else {
  for (const [group, ids] of Object.entries(GROUPS)) {
    if (ids.includes(params.get('algo'))) { state.group = group; state.algo = params.get('algo'); }
  }
}
// Deep-link theme/lang: validated, and both persist (consistently).
if (params.get('theme') && validTheme(params.get('theme'), null)) {
  state.theme = params.get('theme');
  localStorage.setItem('bigohno_theme', state.theme);
}
if (params.get('lang') && validLang(params.get('lang'), null)) {
  state.lang = params.get('lang');
  localStorage.setItem('bigohno_lang', state.lang);
}
// Exact values deep link (Playground Watch / shared): ?values=83,66,82&target=19
if (params.get('values') && (state.group === 'sorting' || state.group === 'searching')) {
  const vals = params.get('values').split(',').map(Number);
  if (vals.length >= 1 && vals.length <= 40 && vals.every(v => Number.isInteger(v) && v >= -999 && v <= 999)) {
    state.values = vals;
    $('#customInput').value = vals.join(', ');
    $('#size').value = Math.min(40, Math.max(5, vals.length));
    const tg = parseWhole(params.get('target'), -999, 999);
    if (tg !== null) { state.target = tg; $('#targetInput').value = tg; }
  }
}
if (GRAPH.nodes.some(n => n.id === params.get('start'))) state.graphStart = params.get('start');
if (GRAPH.nodes.some(n => n.id === params.get('dest'))) state.graphDest = params.get('dest');
syncGraphSelects();
if (state.group === 'race') buildRace(true);
else rebuildSteps(true);
if (params.get('step')) state.step = clampStep(params.get('step'), state.steps.length - 1);
enhanceAllSelects();
applyTheme();
syncRanges();
setPlayIcon();
applyLang();
if (params.get('step') && state.group !== 'structures' && state.group !== 'race') renderStep();
const algoParam = [...Object.values(GROUPS)].flat().includes(params.get('algo'));
const initialPage = (algoParam || params.get('step')) ? 'lab' : (parseHash(location.hash) || 'home');
if (initialPage === 'lab' && parseHash(location.hash) !== 'lab') {
  history.replaceState(null, '', location.pathname + location.search + '#lab');
}
router.show(initialPage, { scroll: false });

/* Lab 10x: sticky mini transport + mobile accordion groups */
$('#miniPlayBtn')?.addEventListener('click', () => {
  if (state.group === 'race') state.race.playing ? stopRace() : playRace();
  else state.playing ? stop() : play();
});
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => {
    ctlVisible = es.some(e => e.isIntersecting);
    syncMini();
  }, { rootMargin: '-40px 0px' });
  ['#playerControls', '#raceControls'].forEach(sel => { const el = $(sel); if (el) io.observe(el); });
}
document.querySelectorAll('.ctl-group.accordion').forEach(g => {
  g.classList.add('collapsed'); // default closed on mobile; desktop CSS forces open
  const label = g.querySelector('.ctl-group-label');
  const body = document.createElement('div'); body.className = 'ctl-group-body';
  const inner = document.createElement('div'); inner.className = 'ctl-group-body-inner';
  [...g.children].filter(el => el !== label).forEach(el => inner.appendChild(el));
  body.appendChild(inner); g.appendChild(body);
});
function syncAccordionAria() {
  const mobile = window.innerWidth <= 700;
  document.querySelectorAll('.ctl-group.accordion .ctl-group-label').forEach(label => {
    if (mobile) {
      label.setAttribute('role', 'button'); label.setAttribute('tabindex', '0');
      label.setAttribute('aria-expanded', String(!label.closest('.ctl-group').classList.contains('collapsed')));
    } else {
      // Desktop forces accordions open in CSS; don't claim button/expanded.
      label.removeAttribute('role'); label.removeAttribute('tabindex');
      label.removeAttribute('aria-expanded');
    }
  });
}
document.querySelectorAll('.ctl-group.accordion .ctl-group-label').forEach(label => {
  const toggle = () => {
    if (window.innerWidth > 700) return;
    label.closest('.ctl-group').classList.toggle('collapsed');
    syncAccordionAria();
  };
  label.addEventListener('click', toggle);
  label.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
});
syncAccordionAria();
window.addEventListener('resize', syncAccordionAria);
window.addEventListener('scroll', () => syncMini(), { passive: true });
