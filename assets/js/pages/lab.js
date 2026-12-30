import { SORTERS, SORT_META } from '../algorithms/sorting.js';
import { SEARCHERS, SEARCH_META } from '../algorithms/searching.js';
import { STRINGS, STRUCT_META } from '../core/i18n.js';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  lang: localStorage.getItem('bigohno_lang') || localStorage.getItem('swapswap_lang') || localStorage.getItem('algolab_lang') || 'en',
  theme: document.documentElement.dataset.theme || 'light',
  group: 'sorting', algo: 'bubble',
  values: [], steps: [], step: 0, playing: false, timer: null,
  codeLang: 'py', quiz: false, quizScore: 0, quizTotal: 0, quizAskedFor: -1, quizPending: null,
  struct: { stack: [7, 19, 42], queue: [7, 19, 42], linked: [7, 19, 42] },
};
const t = () => STRINGS[state.lang];

const GROUPS = {
  sorting: Object.keys(SORT_META),
  searching: Object.keys(SEARCH_META),
  structures: Object.keys(STRUCT_META),
};
const ICONS = { bubble: 'arrow-up-narrow-wide', selection: 'mouse-pointer-click', insertion: 'align-start-vertical', merge: 'git-merge', quick: 'zap', linear: 'scan-search', binary: 'split', stack: 'layers', queue: 'list-ordered', linked: 'link' };

function meta() {
  if (state.group === 'sorting') return SORT_META[state.algo];
  if (state.group === 'searching') return SEARCH_META[state.algo];
  return STRUCT_META[state.algo];
}
function algoName(id, group) {
  if (group === 'structures') return STRUCT_META[id].name[state.lang];
  return (group === 'sorting' ? SORT_META : SEARCH_META)[id].name;
}

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => { el.hidden = true; }, 2600);
}
function icons() { if (window.lucide) lucide.createIcons(); }

/* ---------- i18n / theme ---------- */
function applyLang() {
  document.documentElement.lang = state.lang;
  $$('[data-i18n]').forEach(el => { const v = t()[el.dataset.i18n]; if (v) el.textContent = v; });
  $$('[data-i18n-html]').forEach(el => { const v = t()[el.dataset.i18nHtml]; if (v) el.innerHTML = v; });
  $('#langEn').setAttribute('aria-pressed', state.lang === 'en');
  $('#langTl').setAttribute('aria-pressed', state.lang === 'tl');
  buildPicker(); renderAll(false);
}
function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  localStorage.setItem('bigohno_theme', state.theme);
  $('#themeBtn').innerHTML = state.theme === 'dark' ? SVG.sun : SVG.moon;
}

/* ---------- picker ---------- */
function buildPicker() {
  for (const [group, ids] of Object.entries(GROUPS)) {
    const box = document.querySelector(`[data-group="${group}"]`);
    box.innerHTML = ids.map(id =>
      `<button type="button" class="pick-btn" data-group="${group}" data-algo="${id}" aria-pressed="${state.group === group && state.algo === id}"><i data-lucide="${ICONS[id]}"></i>${algoName(id, group)}</button>`
    ).join('');
  }
  $$('.pick-btn').forEach(b => b.addEventListener('click', () => select(b.dataset.group, b.dataset.algo)));
  icons();
}
function select(group, algo) {
  stop();
  state.group = group; state.algo = algo; state.quizAskedFor = -1; hideQuiz();
  buildPicker();
  if (group !== 'structures') rebuildSteps(true);
  renderAll(true);
  document.querySelector('.stage-card').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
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
    const target = Number($('#targetInput').value) || 0;
    state.steps = SEARCHERS[state.algo](state.values, target);
  }
  if (resetStep) state.step = 0;
  state.step = Math.min(state.step, state.steps.length - 1);
  const scrub = $('#scrub');
  scrub.max = state.steps.length - 1; scrub.value = state.step;
}

/* ---------- render ---------- */
function renderAll() {
  const m = meta(), isStruct = state.group === 'structures';
  $('#algoTitle').textContent = algoName(state.algo, state.group);
  $('#algoDesc').textContent = isStruct ? m.desc[state.lang] : m.desc[state.lang];
  $('#complexity').innerHTML =
    `<span>${t().best} <b>${m.best}</b></span><span>${t().avg} <b>${m.avg}</b></span><span>${t().worst} <b>${m.worst}</b></span><span>${t().space} <b>${m.space}</b></span>`;
  $('#playerControls').hidden = isStruct;
  $('#structureControls').hidden = !isStruct;
  $('#statsRow').hidden = isStruct;
  $('#bars').hidden = state.group !== 'sorting';
  $('#cells').hidden = state.group !== 'searching';
  $('#structure').hidden = !isStruct;
  $('#targetCtl').hidden = state.group !== 'searching';
  $('#quizCtl').style.display = state.group === 'sorting' ? '' : 'none';
  $('#statSwpWrap').style.display = state.group === 'searching' ? 'none' : '';
  $('#statsRow').style.gridTemplateColumns = state.group === 'searching' ? '1fr 1fr' : '';
  if (isStruct) { renderStructure(); renderCode(-1); }
  else renderStep();
  icons();
}

function renderStep() {
  const s = state.steps[state.step];
  if (!s) return;
  if (state.group === 'sorting') {
    const max = Math.max(...s.a, 1);
    $('#bars').innerHTML = s.a.map((v, i) => {
      const cls = s.sorted?.includes(i) ? 'done' : s.hi.includes(i) ? (s.kind === 'swap' ? 'swap' : 'hi') : '';
      return `<div class="bar-wrap"><div class="bar ${cls}" style="height:${Math.max(4, (v / max) * 100)}%"></div><span class="bar-val">${v}</span></div>`;
    }).join('');
  } else {
    $('#cells').innerHTML = s.a.map((v, i) => {
      const inRange = !s.range || (i >= s.range[0] && i <= s.range[1]);
      const cls = s.found === i ? 'found' : s.hi.includes(i) ? 'hi' : inRange ? '' : 'out';
      return `<div class="cell ${cls}"><b>${v}</b><small>[${i}]</small></div>`;
    }).join('');
  }
  $('#explain').textContent = s.msg[state.lang] || s.msg.en;
  $('#statCmp').textContent = s.cmp;
  $('#statSwp').textContent = s.swp;
  $('#statStep').textContent = state.step;
  $('#stepCount').textContent = `${state.step} / ${state.steps.length - 1}`;
  $('#scrub').value = state.step;
  renderCode(s.line[state.codeLang]);
}

function renderCode(hl) {
  const lines = meta().code[state.codeLang];
  $('#codePre').innerHTML = lines.map((l, i) =>
    `<span class="line${i === hl ? ' hl' : ''}">${l.replace(/&/g, '&amp;').replace(/</g, '&lt;') || ' '}</span>`).join('');
  const pre = $('#codePre'), hlEl = pre.querySelector('.hl');
  if (hlEl) pre.scrollTop = Math.max(0, hlEl.offsetTop - pre.clientHeight / 2);
}

/* ---------- player ---------- */
function delay() { return 1050 - Number($('#speed').value) * 95; }
const SVG = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
};
function setPlayIcon() { $('#playBtn').innerHTML = state.playing ? SVG.pause : SVG.play; }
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
  if (right) state.quizScore++;
  $('#quizScore').textContent = `${state.quizScore}/${state.quizTotal}`;
  toast(right ? t().quizRight : t().quizWrong);
  hideQuiz();
  state.step++; renderStep();
  play();
}

/* ---------- structures ---------- */
function logOp(text) {
  const el = $('#opsLog');
  el.textContent = (text + '\n' + el.textContent).split('\n').slice(0, 8).join('\n');
}
function renderStructure() {
  const kind = state.algo, arr = state.struct[kind], box = $('#structure');
  const ops = {
    stack: [['push', t().push, 'primary'], ['pop', t().pop], ['peek', t().peek]],
    queue: [['enqueue', t().enqueue, 'primary'], ['dequeue', t().dequeue], ['peek', t().peek]],
    linked: [['insertHead', t().insertHead, 'primary'], ['insertTail', t().insertTail], ['deleteVal', t().deleteVal], ['searchVal', t().searchVal]],
  }[kind];
  $('#structureOps').innerHTML = ops.map(([op, label, cls]) =>
    `<button type="button" class="chip-btn ${cls || ''}" data-op="${op}">${label}</button>`).join('');
  $$('#structureOps [data-op]').forEach(b => b.addEventListener('click', () => structOp(b.dataset.op)));

  if (!arr.length) {
    box.innerHTML = `<p class="struct-empty">${kind === 'stack' ? t().emptyStack : kind === 'queue' ? t().emptyQueue : t().emptyList}</p>`;
    $('#explain').textContent = '';
    return;
  }
  if (kind === 'stack') {
    box.innerHTML = `<span class="struct-label">↑ ${t().top}</span><div class="stack-visual">${
      arr.map((v, i) => `<div class="stack-item${i === arr.length - 1 ? ' top' : ''}">${v}</div>`).join('')
    }</div><span class="struct-label">base</span>`;
    $('#explain').textContent = state.lang === 'tl'
      ? `Stack: ${arr.length} item(s). Ang top ay ${arr[arr.length - 1]} — siya lang ang pwedeng i-pop.`
      : `Stack: ${arr.length} item(s). Top is ${arr[arr.length - 1]} — only it can be popped.`;
  } else if (kind === 'queue') {
    box.innerHTML = `<span class="struct-label">${t().front} →</span><div class="queue-visual">${
      arr.map((v, i) => `<div class="node${i === 0 ? ' head' : ''}">${v}<small>${i === 0 ? t().front : i === arr.length - 1 ? t().back : ''}</small></div>`).join('<span class="arrow">→</span>')
    }</div>`;
    $('#explain').textContent = state.lang === 'tl'
      ? `Queue: ${arr.length} item(s). Si ${arr[0]} ang susunod na aalis (front).`
      : `Queue: ${arr.length} item(s). ${arr[0]} leaves next (front).`;
  } else {
    box.innerHTML = `<span class="struct-label">${t().head} →</span><div class="list-visual">${
      arr.map((v, i) => `<div class="node${i === 0 ? ' head' : ''}">${v}<small>${i === 0 ? t().head : 'node ' + i}</small></div>`).join('<span class="arrow">→</span>')
    }<span class="arrow">→</span><div class="node" style="border-style:dashed">${t().nullNode}</div></div>`;
    $('#explain').textContent = state.lang === 'tl'
      ? `Linked list: ${arr.length} node(s). Bawat node ay tumuturo sa susunod; ang huli ay tumuturo sa null.`
      : `Linked list: ${arr.length} node(s). Each node points to the next; the last points to null.`;
  }
}
function structOp(op) {
  const kind = state.algo, arr = state.struct[kind];
  const val = Number($('#structValue').value);
  const tl = state.lang === 'tl';
  const needVal = ['push', 'enqueue', 'insertHead', 'insertTail', 'deleteVal', 'searchVal'].includes(op);
  if (needVal && (!Number.isFinite(val) || val < 0 || val > 999)) { toast(t().customBad); return; }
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
}

/* ---------- events ---------- */
function shuffle() {
  stop(); hideQuiz(); state.quizAskedFor = -1;
  state.values = randomValues(Number($('#size').value));
  if (state.group === 'searching') {
    // Half the time pick a target that exists, so search succeeds often.
    $('#targetInput').value = Math.random() < 0.6
      ? state.values[Math.floor(Math.random() * state.values.length)]
      : 5 + Math.floor(Math.random() * 91);
  }
  rebuildSteps(true); renderAll();
}

$('#playBtn').addEventListener('click', () => state.playing ? stop() : play());
$('#nextBtn').addEventListener('click', () => { stop(); if (state.step < state.steps.length - 1) { state.step++; renderStep(); } });
$('#prevBtn').addEventListener('click', () => { stop(); if (state.step > 0) { state.step--; renderStep(); } });
$('#resetBtn').addEventListener('click', () => { stop(); state.step = 0; state.quizAskedFor = -1; hideQuiz(); renderStep(); });
$('#scrub').addEventListener('input', (e) => { stop(); state.step = Number(e.target.value); renderStep(); });
$('#shuffleBtn').addEventListener('click', shuffle);
$('#size').addEventListener('change', shuffle);
$('#targetInput').addEventListener('change', () => { stop(); rebuildSteps(true); renderStep(); });
$('#customBtn').addEventListener('click', () => {
  const vals = $('#customInput').value.split(/[,\s]+/).filter(Boolean).map(Number);
  if (vals.length < 3 || vals.length > 40 || vals.some(v => !Number.isFinite(v) || v < 1 || v > 999)) { toast(t().customBad); return; }
  stop(); state.values = vals; $('#size').value = Math.min(40, Math.max(5, vals.length));
  rebuildSteps(true); renderAll();
});
$('#quizToggle').addEventListener('change', (e) => {
  state.quiz = e.target.checked; state.quizAskedFor = -1; hideQuiz();
  if (!state.quiz) { state.quizScore = 0; state.quizTotal = 0; $('#quizScore').textContent = ''; }
});
$('#quizYes').addEventListener('click', () => answerQuiz(true));
$('#quizNo').addEventListener('click', () => answerQuiz(false));
$('#tabPy').addEventListener('click', () => setCodeLang('py'));
$('#tabJs').addEventListener('click', () => setCodeLang('js'));
function setCodeLang(l) {
  state.codeLang = l;
  $('#tabPy').setAttribute('aria-selected', l === 'py');
  $('#tabJs').setAttribute('aria-selected', l === 'js');
  if (state.group === 'structures') renderCode(-1);
  else renderCode(state.steps[state.step].line[l]);
}
$('#themeBtn').addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; applyTheme(); });
$('#langEn').addEventListener('click', () => { state.lang = 'en'; localStorage.setItem('bigohno_lang', 'en'); applyLang(); });
$('#langTl').addEventListener('click', () => { state.lang = 'tl'; localStorage.setItem('bigohno_lang', 'tl'); applyLang(); });
$$('[data-goto]').forEach(b => b.addEventListener('click', () => select(b.dataset.goto, GROUPS[b.dataset.goto][0])));
$('#brandHome').addEventListener('click', (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); });

document.addEventListener('keydown', (e) => {
  if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  if (state.group === 'structures') return;
  if (e.code === 'Space') { e.preventDefault(); state.playing ? stop() : play(); }
  else if (e.key === 'ArrowRight') $('#nextBtn').click();
  else if (e.key === 'ArrowLeft') $('#prevBtn').click();
  else if (e.key.toLowerCase() === 'r') shuffle();
});

/* ---------- init ---------- */
state.values = randomValues(Number($('#size').value));
// Deep links: ?algo=quick|binary|stack... &step=N &theme=dark &lang=tl
const params = new URLSearchParams(location.search);
for (const [group, ids] of Object.entries(GROUPS)) {
  if (ids.includes(params.get('algo'))) { state.group = group; state.algo = params.get('algo'); }
}
if (params.get('theme')) state.theme = params.get('theme');
if (params.get('lang')) state.lang = params.get('lang');
rebuildSteps(true);
if (params.get('step')) state.step = Math.min(Number(params.get('step')) || 0, state.steps.length - 1);
applyTheme();
setPlayIcon();
applyLang();
if (params.get('step') && state.group !== 'structures') renderStep();
