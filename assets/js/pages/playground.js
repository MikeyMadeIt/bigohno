// Playground: write sort(a) / search(a, target) in JS, run against test
// cases inside a Web Worker sandbox (Blob + timeout termination).
// CodeMirror loads lazily from CDN; a plain textarea is the fallback.
import { SORTERS, SORT_META } from '../algorithms/sorting.js';
import { SEARCHERS, SEARCH_META } from '../algorithms/searching.js';
import { recordScore } from '../core/progress.js';

export const TEMPLATES = {
  sort: `// Complete working example — edit it, break it, make it yours.
// Return the array sorted ascending (or sort it in place).
function sort(a) {
  // your code here — try bubble sort first!
  for (let i = 0; i < a.length; i++)
    for (let j = 0; j < a.length - i - 1; j++)
      if (a[j] > a[j + 1]) [a[j], a[j + 1]] = [a[j + 1], a[j]];
  return a;
}`,
  search: `// Complete working example — edit it, break it, make it yours.
// a is sorted ascending. Return the index of target, or -1.
function search(a, target) {
  // your code here — try binary search!
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] === target) return mid;
    if (a[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}`,
};

export const SORT_TESTS = [
  { name: { en: 'empty array', tl: 'walang laman' }, input: [] },
  { name: { en: 'single element', tl: 'isang element' }, input: [7] },
  { name: { en: 'already sorted', tl: 'naka-sort na' }, input: [1, 2, 3, 4, 5] },
  { name: { en: 'reversed', tl: 'baligtad' }, input: [9, 7, 5, 3, 1] },
  { name: { en: 'duplicates', tl: 'may duplicates' }, input: [4, 2, 4, 2, 4, 1] },
  { name: { en: 'negatives', tl: 'may negatives' }, input: [0, -3, 5, -10, 2] },
  { name: { en: 'mixed values', tl: 'halu-halo' }, input: [42, 7, 19, 73, 5, 19, 88] },
  { name: { en: 'larger reversed', tl: 'mas malaking baligtad' }, input: Array.from({ length: 30 }, (_, i) => 30 - i) },
];

export const SEARCH_TESTS = [
  { name: { en: 'empty array', tl: 'walang laman' }, input: [], target: 5 },
  { name: { en: 'single hit', tl: 'isang element, tama' }, input: [7], target: 7 },
  { name: { en: 'first element', tl: 'unang element' }, input: [3, 9, 14, 21, 30], target: 3 },
  { name: { en: 'middle element', tl: 'gitnang element' }, input: [3, 9, 14, 21, 30], target: 14 },
  { name: { en: 'last element', tl: 'huling element' }, input: [3, 9, 14, 21, 30], target: 30 },
  { name: { en: 'absent value', tl: 'wala ang value' }, input: [3, 9, 14, 21, 30], target: 10 },
  { name: { en: 'duplicates (any match)', tl: 'duplicates (kahit alin)' }, input: [2, 5, 5, 5, 9], target: 5 },
  { name: { en: 'negatives', tl: 'may negatives' }, input: [-10, -3, 0, 4, 9], target: -3 },
];

export function checkSortResult(input, output) {
  if (!Array.isArray(output) || output.length !== input.length) return false;
  const counts = new Map();
  for (const v of input) counts.set(v, (counts.get(v) || 0) + 1);
  for (let i = 0; i < output.length; i++) {
    if (typeof output[i] !== 'number' || !counts.get(output[i])) return false;
    counts.set(output[i], counts.get(output[i]) - 1);
    if (i > 0 && output[i] < output[i - 1]) return false;
  }
  return true;
}

export function checkSearchResult(input, target, output) {
  // Strict: return the index, or exactly -1 when absent.
  // null/undefined do not count as -1.
  if (!Number.isInteger(output)) return false;
  return input.includes(target) ? input[output] === target : output === -1;
}

export function expectedFor(mode, test) {
  return mode === 'sort'
    ? [...test.input].sort((x, y) => x - y)
    : (test.input.includes(test.target) ? test.input.indexOf(test.target) : -1);
}

// Same evaluation the worker performs; exported for unit tests.
export function runCasesLocally(mode, fn) {
  const tests = mode === 'sort' ? SORT_TESTS : SEARCH_TESTS;
  return tests.map((test) => {
    const a = [...test.input];
    const t0 = performance.now();
    try {
      let got = mode === 'sort' ? fn(a) : fn(a, test.target);
      if (mode === 'sort' && got === undefined) got = a; // in-place sort
      const pass = mode === 'sort'
        ? checkSortResult(test.input, got)
        : checkSearchResult(test.input, test.target, got);
      return { name: test.name, input: test.input, target: test.target, expected: expectedFor(mode, test), got, pass, ms: performance.now() - t0 };
    } catch (err) {
      return { name: test.name, input: test.input, target: test.target, expected: expectedFor(mode, test), got: null, pass: false, error: String(err && err.message || err), ms: performance.now() - t0 };
    }
  });
}

// Worker program: user code runs with no DOM and no network helpers.
// The checkers are embedded so the worker is fully self-contained.
export function workerSource(mode, code) {
  const fnName = mode === 'sort' ? 'sort' : 'search';
  const tests = mode === 'sort' ? SORT_TESTS : SEARCH_TESTS;
  return `
    self.fetch = undefined; self.importScripts = undefined;
    self.XMLHttpRequest = undefined; self.WebSocket = undefined;
    const checkSortResult = ${checkSortResult.toString()};
    const checkSearchResult = ${checkSearchResult.toString()};
    const tests = ${JSON.stringify(tests)};
    const mode = ${JSON.stringify(mode)};
    let fn, loadError = null;
    try {
      fn = new Function(${JSON.stringify(code)} + '\\n;return typeof ${fnName} !== "undefined" ? ${fnName} : undefined;')();
      if (typeof fn !== 'function') loadError = 'Define function ${fnName}(${mode === 'sort' ? 'a' : 'a, target'}) { ... }';
    } catch (err) { loadError = String(err && err.message || err); }
    const results = tests.map((test) => {
      const expected = mode === 'sort'
        ? [...test.input].sort((x, y) => x - y)
        : (test.input.includes(test.target) ? test.input.indexOf(test.target) : -1);
      if (loadError) return { name: test.name, input: test.input, target: test.target, expected, got: null, pass: false, error: loadError, ms: 0 };
      const a = [...test.input];
      const t0 = performance.now();
      try {
        let got = mode === 'sort' ? fn(a) : fn(a, test.target);
        if (mode === 'sort' && got === undefined) got = a;
        const pass = mode === 'sort' ? checkSortResult(test.input, got) : checkSearchResult(test.input, test.target, got);
        return { name: test.name, input: test.input, target: test.target, expected, got: got === undefined ? null : got, pass, ms: performance.now() - t0 };
      } catch (err) {
        return { name: test.name, input: test.input, target: test.target, expected, got: null, pass: false, error: String(err && err.message || err), ms: performance.now() - t0 };
      }
    });
    self.postMessage({ results });
  `;
}

export function parseValues(text) {
  const vals = String(text).split(/[,\s]+/).filter(Boolean).map(Number);
  if (!vals.length || vals.length > 40 || vals.some((v) => !Number.isFinite(v))) return null;
  return vals;
}

// Custom-input tester: run a built-in algorithm, return result + counters.
export function runBuiltIn(group, id, values, target) {
  if (group === 'sorting') {
    const steps = SORTERS[id](values);
    const last = steps[steps.length - 1];
    return { result: last.a, cmp: last.cmp, swp: last.swp, steps: steps.length - 1 };
  }
  const steps = SEARCHERS[id](values, target);
  const last = steps[steps.length - 1];
  return { result: last.a, found: last.found, cmp: last.cmp, swp: last.swp, steps: steps.length - 1 };
}

/* ---------------- UI ---------------- */
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
let ctxRef = null, editor = null, editorTried = false, bound = false;
const codeByMode = { sort: TEMPLATES.sort, search: TEMPLATES.search };
let lastResults = null, lastMode = 'sort';

const mode = () => $('#pgMode').value;
const getCode = () => (editor ? editor.getValue() : $('#pgCode').value);
const setCode = (v) => { if (editor) editor.setValue(v); else $('#pgCode').value = v; };

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src; s.onload = resolve; s.onerror = reject;
    setTimeout(() => reject(new Error('timeout')), 6000);
    document.head.appendChild(s);
  });
}

async function initEditor() {
  if (editorTried) { if (editor) editor.refresh(); return; }
  editorTried = true;
  try {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'https://cdn.jsdelivr.net/npm/codemirror@5.65.16/lib/codemirror.min.css';
    document.head.appendChild(css);
    await loadScript('https://cdn.jsdelivr.net/npm/codemirror@5.65.16/lib/codemirror.min.js');
    await loadScript('https://cdn.jsdelivr.net/npm/codemirror@5.65.16/mode/javascript/javascript.min.js');
    if (!window.CodeMirror) throw new Error('no CodeMirror');
    editor = window.CodeMirror.fromTextArea($('#pgCode'), {
      mode: 'javascript', lineNumbers: true, indentUnit: 2, tabSize: 2,
      viewportMargin: Infinity,
    });
    editor.setValue($('#pgCode').value || codeByMode[mode()]); // keep edits typed while CDN loaded
  } catch {
    editor = null; // textarea fallback stays visible and fully usable
    $('#pgEditorNote').hidden = false;
    $('#pgEditorNote').textContent = ctxRef.t().pgEditorFallback;
  }
}

function renderResults() {
  const box = $('#pgResults');
  if (!lastResults) { box.innerHTML = ''; return; }
  const t = ctxRef.t(), lang = ctxRef.lang();
  if (lastResults.message) {
    box.innerHTML = `<p class="pg-message" role="status">${esc(lastResults.message)}</p>`;
    return;
  }
  const results = lastResults.results;
  const passed = results.filter((r) => r.pass).length;
  // One shared load/syntax error: show it once, not as 8 failed rows.
  if (passed === 0 && results.length && results.every((r) => r.error && r.error === results[0].error)) {
    box.innerHTML = `<p class="pg-summary" role="status">0/${results.length} ${esc(t.pgPassed)}</p>
      <p class="pg-message" role="status">${esc(t.pgSameError)} ${esc(results[0].error)}</p>`;
    return;
  }
  const totalMs = results.reduce((s, r) => s + (r.ms || 0), 0);
  box.innerHTML = `
    <p class="pg-summary ${passed === results.length ? 'all-pass' : ''}" role="status">
      ${passed}/${results.length} ${esc(t.pgPassed)} · ${totalMs.toFixed(2)} ms</p>
    <ul class="pg-cases">${results.map((r) => `
      <li class="${r.pass ? 'pass' : 'fail'}">
        <span class="pg-badge" aria-hidden="true">${r.pass ? '✓' : '✗'}</span>
        <div>
          <strong>${esc(r.name[lang] || r.name.en)}</strong>
          <span class="mono pg-detail">${esc(t.pgInput)} [${r.input.join(', ')}]${lastMode === 'search' ? `, target ${r.target}` : ''}
          · ${esc(t.pgExpected)} ${esc(lastMode === 'search' && r.expected >= 0 && r.input.filter((v) => v === r.target).length > 1
            ? `${t.pgAnyMatch} (${r.expected}…)` : JSON.stringify(r.expected))} · ${esc(t.pgGot)} ${esc(JSON.stringify(r.got))}
          · ${(r.ms || 0).toFixed(2)} ms${r.error ? ` · ${esc(t.pgError)}: ${esc(r.error)}` : ''}</span>
        </div>
      </li>`).join('')}</ul>`;
}

function runTests() {
  const t = ctxRef.t();
  const m = mode(); lastMode = m;
  codeByMode[m] = getCode();
  if (typeof Worker === 'undefined') {
    lastResults = { message: t.pgNoWorker }; renderResults(); return;
  }
  lastResults = { message: t.pgRunning }; renderResults();
  let worker;
  try {
    worker = new Worker(URL.createObjectURL(new Blob([workerSource(m, codeByMode[m])], { type: 'text/javascript' })));
  } catch {
    lastResults = { message: t.pgNoWorker }; renderResults(); return;
  }
  const timer = setTimeout(() => {
    worker.terminate();
    lastResults = { message: t.pgTimeout }; renderResults();
  }, 3000);
  worker.onmessage = (e) => {
    clearTimeout(timer); worker.terminate();
    lastResults = { results: e.data.results };
    recordScore(`playground-${m}`, e.data.results.filter((r) => r.pass).length);
    renderResults();
  };
  worker.onerror = (e) => {
    clearTimeout(timer); worker.terminate();
    lastResults = { message: `${t.pgError}: ${e.message || 'worker error'}` }; renderResults();
  };
}

function runTester() {
  const t = ctxRef.t();
  const [group, id] = $('#pgAlgo').value.split(':');
  const values = parseValues($('#pgValues').value);
  const out = $('#pgTesterOut');
  if (!values || values.some((v) => v < -999 || v > 999)) {
    out.innerHTML = `<p class="pg-message" role="status">${esc(t.pgBadValues)}</p>`; return;
  }
  const rawTarget = $('#pgTarget').value.trim();
  const target = rawTarget === '' ? NaN : Number(rawTarget);
  if (group === 'searching' && (!Number.isInteger(target) || target < -999 || target > 999)) {
    out.innerHTML = `<p class="pg-message" role="status">${esc(t.targetBad)}</p>`; return;
  }
  const r = runBuiltIn(group, id, values, target);
  const name = group === 'sorting' ? SORT_META[id].name : SEARCH_META[id].name;
  const foundText = group === 'searching'
    ? (r.found >= 0 ? `${target} ${t.pgFoundAt} ${r.found}` : `${target} ${t.pgNotFound}`) : '';
  out.innerHTML = `
    ${id === 'binary' ? `<p class="pg-note">${esc(t.pgBinaryNote)}</p>` : ''}
    <p class="pg-summary" role="status">${esc(t.pgResult)} — ${esc(name)}${foundText ? `: ${esc(foundText)}` : ''}</p>
    <p class="mono pg-tester-array">[${r.result.join(', ')}]</p>
    <p class="mono pg-detail">${esc(t.comparisons)} ${r.cmp} · ${esc(t.swaps)} ${r.swp} · ${r.steps} ${esc(t.pgSteps)}</p>`;
  ctxRef.bindOpenLab(out);
}

export function renderPlayground(ctx) {
  ctxRef = ctx;
  if (!bound) {
    bound = true;
    $('#pgCode').value = codeByMode.sort;
    const sel = $('#pgAlgo');
    sel.innerHTML =
      `<optgroup label="${esc(ctx.t().navSorting)}">${Object.entries(SORT_META).map(([id, m]) => `<option value="sorting:${id}">${esc(m.name)}</option>`).join('')}</optgroup>` +
      `<optgroup label="${esc(ctx.t().navSearching)}">${Object.entries(SEARCH_META).map(([id, m]) => `<option value="searching:${id}">${esc(m.name)}</option>`).join('')}</optgroup>`;
    $('#pgMode').addEventListener('change', () => {
      const prev = lastMode; codeByMode[prev] = getCode();
      lastMode = mode(); setCode(codeByMode[lastMode]);
      lastResults = null; renderResults();
    });
    $('#pgRun').addEventListener('click', runTests);
    $('#pgReset').addEventListener('click', () => { codeByMode[mode()] = TEMPLATES[mode()]; setCode(TEMPLATES[mode()]); });
    $('#pgAlgo').addEventListener('change', () => {
      $('#pgTargetCtl').hidden = !$('#pgAlgo').value.startsWith('searching');
    });
    $('#pgTesterRun').addEventListener('click', runTester);
  }
  $('#pgMode')?.setAttribute('aria-label', ctx.t().pgMode);
  $('#pgAlgo')?.setAttribute('aria-label', ctx.t().pgAlgo);
  const groups = document.querySelectorAll('#pgAlgo optgroup');
  if (groups.length === 2) { groups[0].label = ctx.t().navSorting; groups[1].label = ctx.t().navSearching; }
  initEditor();
  renderResults();
}
