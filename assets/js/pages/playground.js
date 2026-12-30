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

export const EXAMPLES = {
  sort: {
    bubble: TEMPLATES.sort,
    selection: `function sort(a) {
  for (let i = 0; i < a.length; i++) {
    let min = i;
    for (let j = i + 1; j < a.length; j++)
      if (a[j] < a[min]) min = j;
    [a[i], a[min]] = [a[min], a[i]];
  }
  return a;
}`,
    insertion: `function sort(a) {
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
    a[j + 1] = key;
  }
  return a;
}`,
    merge: `function sort(a) {
  if (a.length < 2) return a;
  const mid = a.length >> 1;
  const L = sort(a.slice(0, mid)), R = sort(a.slice(mid));
  const out = [];
  while (L.length && R.length) out.push(L[0] <= R[0] ? L.shift() : R.shift());
  return [...out, ...L, ...R];
}`,
    quick: `function sort(a) {
  if (a.length < 2) return a;
  const pivot = a[a.length - 1];
  const lo = a.slice(0, -1).filter((x) => x <= pivot);
  const hi = a.slice(0, -1).filter((x) => x > pivot);
  return [...sort(lo), pivot, ...sort(hi)];
}`,
    blank: `function sort(a) {
  // your code here — return the array sorted ascending
  return a;
}`,
  },
  search: {
    linear: `function search(a, target) {
  for (let i = 0; i < a.length; i++)
    if (a[i] === target) return i;
  return -1;
}`,
    binary: TEMPLATES.search,
    blank: `function search(a, target) {
  // your code here — return the index of target, or -1
  return -1;
}`,
  },
};
export const EXAMPLE_LABELS = {
  bubble: 'Bubble', selection: 'Selection', insertion: 'Insertion',
  merge: 'Merge', quick: 'Quick', linear: 'Linear', binary: 'Binary',
};

export const PY_TEMPLATES = {
  sort: `# Complete working example — edit it, break it, make it yours.
# Return the list sorted ascending (or sort it in place).
def sort(a):
    # your code here — try bubble sort first!
    for i in range(len(a)):
        for j in range(len(a) - i - 1):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
    return a`,
  search: `# Complete working example — edit it, break it, make it yours.
# a is sorted ascending. Return the index of target, or -1.
def search(a, target):
    # your code here — try binary search!
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
};

export const PY_EXAMPLES = {
  sort: {
    bubble: PY_TEMPLATES.sort,
    selection: `def sort(a):
    for i in range(len(a)):
        m = i
        for j in range(i + 1, len(a)):
            if a[j] < a[m]:
                m = j
        a[i], a[m] = a[m], a[i]
    return a`,
    insertion: `def sort(a):
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key
    return a`,
    merge: `def sort(a):
    if len(a) < 2:
        return a
    mid = len(a) // 2
    left, right = sort(a[:mid]), sort(a[mid:])
    out = []
    while left and right:
        out.append(left.pop(0) if left[0] <= right[0] else right.pop(0))
    return out + left + right`,
    quick: `def sort(a):
    if len(a) < 2:
        return a
    pivot = a[-1]
    lo = [x for x in a[:-1] if x <= pivot]
    hi = [x for x in a[:-1] if x > pivot]
    return sort(lo) + [pivot] + sort(hi)`,
    blank: `def sort(a):
    # your code here — return the list sorted ascending
    return a`,
  },
  search: {
    linear: `def search(a, target):
    for i, value in enumerate(a):
        if value == target:
            return i
    return -1`,
    binary: PY_TEMPLATES.search,
    blank: `def search(a, target):
    # your code here — return the index of target, or -1
    return -1`,
  },
};
export const TEMPLATES_BY_LANG = { javascript: TEMPLATES, python: PY_TEMPLATES };
export const EXAMPLES_BY_LANG = { javascript: EXAMPLES, python: PY_EXAMPLES };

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
    const logs = [];
    const fmt = (v) => { try { return typeof v === 'string' ? v : JSON.stringify(v); } catch { return String(v); } };
    console.log = console.info = console.warn = console.error = (...args) => {
      if (logs.length < 50) logs.push(args.map(fmt).join(' ').slice(0, 300));
    };
    const errInfo = (err) => {
      const msg = String(err && err.message || err);
      const m = /<anonymous>:([0-9]+):[0-9]+/.exec(String(err && err.stack || ''));
      // new Function adds a 2-line wrapper before user code.
      return { error: msg, errorKind: err && err.name === 'SyntaxError' ? 'syntax' : 'runtime',
               errorLine: m ? Math.max(1, Number(m[1]) - 2) : null };
    };
    const checkSortResult = ${checkSortResult.toString()};
    const checkSearchResult = ${checkSearchResult.toString()};
    const tests = ${JSON.stringify(tests)};
    const mode = ${JSON.stringify(mode)};
    let fn, loadError = null;
    try {
      fn = new Function(${JSON.stringify(code)} + '\\n;return typeof ${fnName} !== "undefined" ? ${fnName} : undefined;')();
      if (typeof fn !== 'function') loadError = { error: 'Define function ${fnName}(${mode === 'sort' ? 'a' : 'a, target'}) { ... }', errorKind: 'missing', errorLine: null };
    } catch (err) { loadError = errInfo(err); }
    const results = tests.map((test) => {
      const expected = mode === 'sort'
        ? [...test.input].sort((x, y) => x - y)
        : (test.input.includes(test.target) ? test.input.indexOf(test.target) : -1);
      if (loadError) return { name: test.name, input: test.input, target: test.target, expected, got: null, pass: false, ...loadError, ms: 0 };
      const a = [...test.input];
      const t0 = performance.now();
      try {
        let got = mode === 'sort' ? fn(a) : fn(a, test.target);
        if (mode === 'sort' && got === undefined) got = a;
        const pass = mode === 'sort' ? checkSortResult(test.input, got) : checkSearchResult(test.input, test.target, got);
        return { name: test.name, input: test.input, target: test.target, expected, got: got === undefined ? null : got, pass, ms: performance.now() - t0 };
      } catch (err) {
        return { name: test.name, input: test.input, target: test.target, expected, got: null, pass: false, ...errInfo(err), ms: performance.now() - t0 };
      }
    });
    self.postMessage({ results, logs });
  `;
}

// Python runs in a dedicated worker. Pyodide is imported only when the
// first Python run starts, then the worker stays alive for later runs.
export function pythonWorkerSource() {
  return `
    const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
    let pyodide = null, logs = [];
    const checkSortResult = ${checkSortResult.toString()};
    const checkSearchResult = ${checkSearchResult.toString()};
    async function ensurePython() {
      if (pyodide) return false;
      importScripts(PYODIDE + 'pyodide.js');
      pyodide = await loadPyodide({ indexURL: PYODIDE });
      pyodide.setStdout({ batched: (line) => { if (logs.length < 50) logs.push(String(line).slice(0, 300)); } });
      pyodide.setStderr({ batched: (line) => { if (logs.length < 50) logs.push(String(line).slice(0, 300)); } });
      return true;
    }
    self.onmessage = async (e) => {
      const { id, mode, code, tests } = e.data;
      logs = [];
      try {
        const loadedNow = await ensurePython();
        pyodide.globals.set('PAYLOAD_JSON', JSON.stringify({ mode, code, tests }));
        const out = pyodide.runPython(String.raw\`
import json, time, traceback
payload = json.loads(PAYLOAD_JSON)
mode = payload["mode"]; code = payload["code"]; tests = payload["tests"]
fn_name = "sort" if mode == "sort" else "search"
def expected(test):
    if mode == "sort":
        return sorted(test["input"])
    return test["input"].index(test["target"]) if test["target"] in test["input"] else -1
def error_info(err):
    line = None
    for frame in reversed(traceback.extract_tb(err.__traceback__)):
        if frame.filename == "<playground>":
            line = frame.lineno
            break
    if line is None and isinstance(err, SyntaxError):
        line = err.lineno
    kind = "syntax" if isinstance(err, SyntaxError) else "runtime"
    return {"error": f"{type(err).__name__}: {err}", "errorKind": kind, "errorLine": line}
namespace = {"__name__": "__main__"}
load_error = None
fn = None
try:
    exec(compile(code, "<playground>", "exec"), namespace)
    fn = namespace.get(fn_name)
    if not callable(fn):
        sig = "sort(a)" if mode == "sort" else "search(a, target)"
        load_error = {"error": f"Define def {sig}: ...", "errorKind": "missing", "errorLine": None}
except BaseException as err:
    load_error = error_info(err)
results = []
for test in tests:
    base = {"name": test["name"], "input": test["input"], "target": test.get("target"),
            "expected": expected(test), "got": None, "pass": False, "ms": 0}
    if load_error:
        base.update(load_error)
        results.append(base)
        continue
    a = list(test["input"])
    start = time.perf_counter()
    try:
        got = fn(a) if mode == "sort" else fn(a, test["target"])
        if mode == "sort" and got is None:
            got = a
        if isinstance(got, tuple):
            got = list(got)
        base["got"] = got
    except BaseException as err:
        base.update(error_info(err))
    base["ms"] = (time.perf_counter() - start) * 1000
    results.append(base)
json.dumps({"results": results})
\`);
        const parsed = JSON.parse(out);
        for (const r of parsed.results) {
          if (!r.error) {
            r.pass = mode === 'sort'
              ? checkSortResult(r.input, r.got)
              : checkSearchResult(r.input, r.target, r.got);
          }
        }
        self.postMessage({ id, results: parsed.results, logs, loadedNow });
      } catch (err) {
        self.postMessage({ id, loadFailed: true, error: String(err && err.message || err), logs });
      }
    };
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
const codeByLangMode = {
  javascript: { sort: TEMPLATES.sort, search: TEMPLATES.search },
  python: { sort: PY_TEMPLATES.sort, search: PY_TEMPLATES.search },
};
let currentLanguage = 'javascript';
let pythonWorker = null, pythonReady = false, pythonRunId = 0;
let lastResults = null, lastMode = 'sort', currentMode = 'sort';
const codeByMode = () => codeByLangMode[currentLanguage];
let fontSize = 13.5, errorLineHandle = null;
let testerSnapshot = null; // last Run result; cleared on any input change

const mode = () => currentMode;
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

const CM = 'https://cdn.jsdelivr.net/npm/codemirror@5.65.16';
async function initEditor() {
  if (editorTried) { if (editor) editor.refresh(); return; }
  editorTried = true;
  try {
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = `${CM}/lib/codemirror.min.css`;
    document.head.appendChild(css);
    const hintCss = document.createElement('link');
    hintCss.rel = 'stylesheet'; hintCss.href = `${CM}/addon/hint/show-hint.min.css`;
    document.head.appendChild(hintCss);
    await loadScript(`${CM}/lib/codemirror.min.js`);
    await loadScript(`${CM}/mode/javascript/javascript.min.js`);
    try { await loadScript(`${CM}/mode/python/python.min.js`); } catch { /* JS editor still works */ }
    // Addons are progressive enhancement; editor works without any of them.
    for (const addon of ['edit/matchbrackets', 'edit/closebrackets', 'selection/active-line',
                         'hint/show-hint', 'hint/javascript-hint']) {
      try { await loadScript(`${CM}/addon/${addon}.min.js`); } catch { /* optional */ }
    }
    if (!window.CodeMirror) throw new Error('no CodeMirror');
    editor = window.CodeMirror.fromTextArea($('#pgCode'), {
      mode: currentLanguage === 'python' ? 'python' : 'javascript', lineNumbers: true, indentUnit: 2, tabSize: 2,
      // Fixed height + internal scroll: height:auto with viewportMargin
      // Infinity made the editor grow with content and broke mobile
      // scrolling / fixed bottom-nav behaviour on this page.
      viewportMargin: 10,
      matchBrackets: true, autoCloseBrackets: true, styleActiveLine: true,
      extraKeys: {
        Tab: (cm) => cm.somethingSelected() ? cm.indentSelection('add')
          : cm.replaceSelection('  ', 'end'),
        'Ctrl-Space': 'autocomplete',
        'Ctrl-Enter': () => runTests(),
        'Cmd-Enter': () => runTests(),
      },
    });
    editor.setSize(null, 320);
    editor.getWrapperElement().style.fontSize = `${fontSize}px`;
    editor.setValue($('#pgCode').value || codeByMode()[mode()]); // keep edits typed while CDN loaded
    editor.on('inputRead', (cm, change) => {
      if (currentLanguage === 'javascript' && change.text[0] && /[\w.]/.test(change.text[0]) && cm.showHint) {
        cm.showHint({ completeSingle: false });
      }
    });
    editor.on('change', () => { clearErrorLine(); updateEditorStatus(); });
  } catch {
    editor = null; // textarea fallback stays visible and fully usable
    $('#pgEditorNote').hidden = false;
    $('#pgEditorNote').textContent = ctxRef.t().pgEditorFallback;
  }
}

function clearErrorLine() {
  if (editor && errorLineHandle) {
    editor.removeLineClass(errorLineHandle, 'background', 'pg-error-line');
    errorLineHandle = null;
  }
}
function markErrorLine(line) {
  clearErrorLine();
  if (!editor || !line) return;
  const idx = Math.min(line - 1, editor.lineCount() - 1);
  if (idx < 0) return;
  errorLineHandle = editor.addLineClass(idx, 'background', 'pg-error-line');
  editor.scrollIntoView({ line: idx, ch: 0 }, 60);
}

// Syntax errors carry no line in the stack; locate it with acorn, lazily.
async function locateSyntaxLine(code) {
  try {
    const acorn = await import(/* @vite-ignore */ 'https://esm.sh/acorn@8.14.0?bundle');
    acorn.parse(code, { ecmaVersion: 'latest' });
  } catch (err) {
    if (err && err.loc && err.loc.line) return err.loc.line;
  }
  return null;
}

function errorCard(r) {
  const t = ctxRef.t();
  const kind = r.errorKind === 'syntax' ? t.pgErrSyntax
    : r.errorKind === 'missing' ? t.pgErrMissing : t.pgErrRuntime;
  const hint = r.errorKind === 'syntax' ? t.pgErrHintSyntax
    : r.errorKind === 'missing' ? t.pgErrHintMissing : '';
  return `<div class="pg-error-card" role="alert">
    <strong>${esc(kind)}${r.errorLine ? ` · ${esc(t.pgErrLine)} ${r.errorLine}` : ''}</strong>
    <span class="mono">${esc(r.error)}</span>
    ${hint ? `<span class="pg-error-hint">${esc(hint)}</span>` : ''}
  </div>`;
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
  const logs = lastResults.logs || [];
  const consoleHtml = logs.length
    ? `<div class="pg-console"><span class="pg-console-head mono">${esc(t.pgConsole)}</span>${
        logs.map((l) => `<span class="mono">${esc(l)}</span>`).join('')}</div>` : '';
  const passed = results.filter((r) => r.pass).length;
  // One shared load/syntax error: show it once, not as 8 failed rows.
  if (passed === 0 && results.length && results.every((r) => r.error && r.error === results[0].error)) {
    box.innerHTML = `<p class="pg-summary" role="status">0/${results.length} ${esc(t.pgPassed)}</p>
      ${errorCard(results[0])}${consoleHtml}`;
    markErrorLine(results[0].errorLine);
    return;
  }
  const totalMs = results.reduce((s, r) => s + (r.ms || 0), 0);
  const pct = Math.round((passed / results.length) * 100);
  box.innerHTML = `
    <p class="pg-summary ${passed === results.length ? 'all-pass' : ''}" role="status">
      ${passed}/${results.length} ${esc(t.pgPassed)} · ${totalMs.toFixed(2)} ms${
        passed === results.length ? ` · ${esc(t.pgAllPass)}` : ''}</p>
    <div class="pg-progress" aria-hidden="true"><i style="width:${pct}%"></i></div>
    <ul class="pg-cases">${results.map((r) => `
      <li class="${r.pass ? 'pass' : 'fail'}">
        <span class="pg-badge" aria-hidden="true">${r.pass ? '✓' : '✗'}</span>
        <div>
          <strong>${esc(r.name[lang] || r.name.en)}</strong>
          <span class="mono pg-detail">${esc(t.pgInput)} [${r.input.join(', ')}]${lastMode === 'search' ? `, target ${r.target}` : ''}
          · ${esc(t.pgExpected)} ${esc(lastMode === 'search' && r.expected >= 0 && r.input.filter((v) => v === r.target).length > 1
            ? `${t.pgAnyMatch} (${r.expected}…)` : JSON.stringify(r.expected))} · ${esc(t.pgGot)} ${esc(JSON.stringify(r.got))}
          · ${(r.ms || 0).toFixed(2)} ms</span>
          ${r.error ? errorCard(r) : ''}
        </div>
      </li>`).join('')}</ul>${consoleHtml}`;
  const firstErr = results.find((r) => r.error && r.errorLine);
  if (firstErr) markErrorLine(firstErr.errorLine); else clearErrorLine();
}

function setRunBusy(busy, label) {
  const btn = $('#pgRun');
  if (!btn) return;
  btn.disabled = busy;
  const span = btn.querySelector('span');
  if (span) span.textContent = label || ctxRef.t().pgRun;
}

function finishRun(m, results, logs) {
  lastResults = { results, logs: logs || [] };
  recordScore(`playground-${m}`, results.filter((r) => r.pass).length);
  setRunBusy(false);
  renderResults();
}

function runPythonTests(m, code) {
  const t = ctxRef.t();
  if (typeof Worker === 'undefined') {
    lastResults = { message: t.pgNoWorker }; renderResults(); return;
  }
  const id = ++pythonRunId;
  setRunBusy(true, pythonReady ? t.pgRunning : t.pgLoadingPython);
  lastResults = { message: pythonReady ? t.pgRunning : t.pgLoadingPython };
  renderResults();
  try {
    if (!pythonWorker) {
      pythonWorker = new Worker(URL.createObjectURL(
        new Blob([pythonWorkerSource()], { type: 'text/javascript' })));
    }
  } catch {
    setRunBusy(false);
    lastResults = { message: t.pgNoWorker }; renderResults(); return;
  }
  const worker = pythonWorker;
  const timer = setTimeout(() => {
    if (id !== pythonRunId) return;
    worker.terminate();
    if (pythonWorker === worker) { pythonWorker = null; pythonReady = false; }
    setRunBusy(false);
    lastResults = { message: pythonReady ? t.pgTimeout : t.pgPythonFail };
    renderResults();
  }, pythonReady ? 5000 : 60000);
  worker.onmessage = (e) => {
    if (e.data.id !== id) return;
    clearTimeout(timer);
    if (e.data.loadFailed) {
      worker.terminate();
      if (pythonWorker === worker) { pythonWorker = null; pythonReady = false; }
      setRunBusy(false);
      lastResults = { message: t.pgPythonFail }; renderResults(); return;
    }
    const firstLoad = !pythonReady;
    pythonReady = true;
    if (firstLoad) ctxRef.toast(t.pgPythonReady);
    finishRun(m, e.data.results, e.data.logs);
  };
  worker.onerror = () => {
    if (id !== pythonRunId) return;
    clearTimeout(timer);
    worker.terminate();
    if (pythonWorker === worker) { pythonWorker = null; pythonReady = false; }
    setRunBusy(false);
    lastResults = { message: t.pgPythonFail }; renderResults();
  };
  worker.postMessage({
    id, mode: m, code,
    tests: m === 'sort' ? SORT_TESTS : SEARCH_TESTS,
  });
}

function runTests() {
  const t = ctxRef.t();
  const m = mode(); lastMode = m;
  codeByMode()[m] = getCode();
  clearErrorLine();
  if (currentLanguage === 'python') { runPythonTests(m, codeByMode()[m]); return; }
  if (typeof Worker === 'undefined') {
    lastResults = { message: t.pgNoWorker }; renderResults(); return;
  }
  setRunBusy(true, t.pgRunning);
  lastResults = { message: t.pgRunning }; renderResults();
  let worker;
  try {
    worker = new Worker(URL.createObjectURL(new Blob([workerSource(m, codeByMode()[m])], { type: 'text/javascript' })));
  } catch {
    setRunBusy(false);
    lastResults = { message: t.pgNoWorker }; renderResults(); return;
  }
  const timer = setTimeout(() => {
    worker.terminate(); setRunBusy(false);
    lastResults = { message: t.pgTimeout }; renderResults();
  }, 3000);
  worker.onmessage = async (e) => {
    clearTimeout(timer); worker.terminate();
    const results = e.data.results;
    const syn = results.find((r) => r.errorKind === 'syntax' && !r.errorLine);
    if (syn) {
      const line = await locateSyntaxLine(codeByMode()[m]);
      if (line) results.forEach((r) => { if (r.errorKind === 'syntax') r.errorLine = line; });
    }
    finishRun(m, results, e.data.logs);
  };
  worker.onerror = (e) => {
    clearTimeout(timer); worker.terminate(); setRunBusy(false);
    lastResults = { message: `${t.pgError}: ${e.message || 'worker error'}` }; renderResults();
  };
}

const chips = (vals, mark = -1) => `<span class="pg-chips">${vals.map((v, i) =>
  `<span class="pg-chip mono${i === mark ? ' hit' : ''}">${v}</span>`).join('')}</span>`;

function clearTester(changed = false) {
  testerSnapshot = null;
  const out = $('#pgTesterOut');
  if (out) out.innerHTML = `<p class="pg-tester-empty" role="status">${esc(changed ? ctxRef.t().pgChangedRun : ctxRef.t().pgPressRun)}</p>`;
}

function renderTesterResult() {
  const out = $('#pgTesterOut');
  if (!testerSnapshot) { clearTester(); return; }
  const t = ctxRef.t();
  const { group, id, values, target, r } = testerSnapshot;
  const name = group === 'sorting' ? SORT_META[id].name : SEARCH_META[id].name;
  const foundText = group === 'searching'
    ? (r.found >= 0 ? `${target} ${t.pgFoundAt} ${r.found}` : `${target} ${t.pgNotFound}`) : '';
  out.innerHTML = `
    ${id === 'binary' ? `<p class="pg-note">${esc(t.pgBinaryNote)}</p>` : ''}
    <p class="pg-summary" role="status">${esc(t.pgResult)} — ${esc(name)}${foundText ? `: ${esc(foundText)}` : ''}</p>
    <span class="pg-io-label mono">${esc(t.pgInputLabel)}</span>${chips(values)}
    <span class="pg-io-label mono">${esc(t.pgOutputLabel)}</span>${chips(r.result, group === 'searching' ? r.found : -1)}
    <p class="mono pg-detail">${esc(t.comparisons)} ${r.cmp} · ${esc(t.swaps)} ${r.swp} · ${r.steps} ${esc(t.pgSteps)}</p>
    <button type="button" class="chip-btn pg-open-lab" id="pgWatchLab">${esc(t.pgOpenLab)}</button>`;
  // Exact snapshot from Run time — Lab loads these values + algorithm.
  $('#pgWatchLab').addEventListener('click', () => {
    ctxRef.openLabWith(group, id, [...values], target);
  });
}

function runTester(scroll = false) {
  const t = ctxRef.t();
  const [group, id] = $('#pgAlgo').value.split(':');
  const values = parseValues($('#pgValues').value);
  const out = $('#pgTesterOut');
  if (!values || values.some((v) => v < -999 || v > 999)) {
    testerSnapshot = null;
    out.innerHTML = `<p class="pg-message" role="status">${esc(t.pgBadValues)}</p>`; return;
  }
  const rawTarget = $('#pgTarget').value.trim();
  const target = rawTarget === '' ? NaN : Number(rawTarget);
  if (group === 'searching' && (!Number.isInteger(target) || target < -999 || target > 999)) {
    testerSnapshot = null;
    out.innerHTML = `<p class="pg-message" role="status">${esc(t.targetBad)}</p>`; return;
  }
  testerSnapshot = { group, id, values, target, r: runBuiltIn(group, id, values, target) };
  renderTesterResult();
  if (scroll) out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function setMode(next) {
  if (next === currentMode) return;
  codeByMode()[currentMode] = getCode();
  currentMode = next; lastMode = next;
  setCode(codeByMode()[next]);
  $('#pgFileName').textContent = `${next}.${currentLanguage === 'python' ? 'py' : 'js'}`;
  for (const [id, m] of [['#pgModeSort', 'sort'], ['#pgModeSearch', 'search']]) {
    $(id).classList.toggle('active', m === next);
    $(id).setAttribute('aria-selected', String(m === next));
  }
  lastResults = null; renderResults(); clearErrorLine(); renderExamples(); updateEditorStatus();
}

function syncLanguageUi() {
  const ext = currentLanguage === 'python' ? 'py' : 'js';
  $('#pgFileName').textContent = `${mode()}.${ext}`;
  const sel = $('#pgLanguage');
  if (sel && sel.value !== currentLanguage) sel.value = currentLanguage;
  if (editor) editor.setOption('mode', currentLanguage === 'python' ? 'python' : 'javascript');
}
function setLanguage(next) {
  if (next !== 'javascript' && next !== 'python') return;
  if (next === currentLanguage) { syncLanguageUi(); return; }
  codeByMode()[mode()] = getCode();
  currentLanguage = next;
  setCode(codeByMode()[mode()]);
  syncLanguageUi();
  lastResults = null; renderResults(); clearErrorLine(); renderExamples(); updateEditorStatus();
  if (next === 'python' && !pythonReady) ctxRef.toast(ctxRef.t().pgPythonNote);
}

async function formatCode() {
  const t = ctxRef.t();
  if (currentLanguage === 'python') { ctxRef.toast(t.pgFormatPython); return; }
  try {
    if (!window.js_beautify) {
      await loadScript('https://cdn.jsdelivr.net/npm/js-beautify@1.15.1/js/lib/beautify.min.js');
    }
    const out = window.js_beautify(getCode(), { indent_size: 2, end_with_newline: false });
    const cursor = editor ? editor.getCursor() : null;
    setCode(out);
    if (editor && cursor) editor.setCursor(cursor);
    ctxRef.toast(t.pgFormatted);
  } catch {
    ctxRef.toast(t.pgFormatFail);
  }
}

function updateEditorStatus() {
  const el = $('#pgStatus'); if (!el) return;
  const code = getCode();
  el.textContent = `${code.split('\n').length} ${ctxRef.t().pgLines} · ${code.length} ${ctxRef.t().pgChars}`;
}
function renderExamples() {
  const box = $('#pgExamples'); if (!box) return;
  const blank = ctxRef.t().pgBlank;
  box.innerHTML = `<span class="pg-examples-label">${esc(ctxRef.t().pgExamples)}</span>` +
    Object.keys(EXAMPLES_BY_LANG[currentLanguage][mode()]).map((id) =>
      `<button type="button" class="pg-example" data-example="${id}">${esc(id === 'blank' ? blank : EXAMPLE_LABELS[id])}</button>`).join('');
  box.querySelectorAll('[data-example]').forEach((b) => b.addEventListener('click', () => {
    setCode(EXAMPLES_BY_LANG[currentLanguage][mode()][b.dataset.example]);
    codeByMode()[mode()] = getCode();
    clearErrorLine(); updateEditorStatus();
    ctxRef.toast(ctxRef.t().pgExampleLoaded);
  }));
}
const encodeShare = (modeName, code, language = currentLanguage) =>
  btoa(unescape(encodeURIComponent(JSON.stringify({ m: modeName, c: code, l: language }))))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function decodeShare(raw) {
  try {
    const obj = JSON.parse(decodeURIComponent(escape(atob(raw.replace(/-/g, '+').replace(/_/g, '/')))));
    if ((obj.m === 'sort' || obj.m === 'search') && typeof obj.c === 'string' && obj.c.length < 20000) {
      if (obj.l !== 'python') obj.l = 'javascript';
      return obj;
    }
  } catch { /* bad share link: ignore */ }
  return null;
}

export function renderPlayground(ctx) {
  ctxRef = ctx;
  if (!bound) {
    bound = true;
    $('#pgCode').value = codeByMode().sort;
    const sel = $('#pgAlgo');
    sel.innerHTML =
      `<optgroup label="${esc(ctx.t().navSorting)}">${Object.entries(SORT_META).map(([id, m]) => `<option value="sorting:${id}">${esc(m.name)}</option>`).join('')}</optgroup>` +
      `<optgroup label="${esc(ctx.t().navSearching)}">${Object.entries(SEARCH_META).map(([id, m]) => `<option value="searching:${id}">${esc(m.name)}</option>`).join('')}</optgroup>`;
    $('#pgModeSort').addEventListener('click', () => setMode('sort'));
    $('#pgModeSearch').addEventListener('click', () => setMode('search'));
    $('#pgLanguage').addEventListener('change', (e) => setLanguage(e.target.value));
    const menu = $('#pgMenu'), more = $('#pgMore');
    const closeMenu = () => { menu.hidden = true; more.setAttribute('aria-expanded', 'false'); };
    more.addEventListener('click', (e) => {
      e.stopPropagation();
      menu.hidden = !menu.hidden;
      more.setAttribute('aria-expanded', String(!menu.hidden));
      if (!menu.hidden) menu.querySelector('button')?.focus();
    });
    menu.addEventListener('click', () => closeMenu());
    document.addEventListener('click', (e) => {
      if (!menu.hidden && !e.target.closest('.pg-overflow')) closeMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) { closeMenu(); more.focus(); }
    });
    $('#pgRun').addEventListener('click', runTests);
    $('#pgReset').addEventListener('click', () => {
      const template = TEMPLATES_BY_LANG[currentLanguage][mode()];
      codeByMode()[mode()] = template; setCode(template); clearErrorLine();
      lastResults = null; renderResults(); updateEditorStatus();
    });
    $('#pgFormat').addEventListener('click', formatCode);
    $('#pgCopy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(getCode()); ctxRef.toast(ctxRef.t().pgCopied); } catch { /* clipboard denied */ }
    });
    const bumpFont = (d) => {
      fontSize = Math.min(18, Math.max(11, fontSize + d));
      if (editor) { editor.getWrapperElement().style.fontSize = `${fontSize}px`; editor.refresh(); }
      else $('#pgCode').style.fontSize = `${fontSize}px`;
    };
    $('#pgFontDown').addEventListener('click', () => bumpFont(-1));
    $('#pgFontUp').addEventListener('click', () => bumpFont(1));
    $('#pgCode').addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runTests(); }
    });
    $('#pgAlgo').addEventListener('change', () => {
      $('#pgTargetCtl').hidden = !$('#pgAlgo').value.startsWith('searching');
      clearTester(true); // no result until Run is pressed again
    });
    $('#pgValues').addEventListener('input', () => clearTester(true));
    $('#pgTarget').addEventListener('input', () => clearTester(true));
    $('#pgCode').addEventListener('input', updateEditorStatus);
    $('#pgShare').addEventListener('click', async () => {
      codeByMode()[mode()] = getCode();
      const url = `${location.origin}${location.pathname}?pg=${encodeShare(mode(), codeByMode()[mode()])}#playground`;
      try { await navigator.clipboard.writeText(url); ctxRef.toast(ctxRef.t().pgShareCopied); }
      catch { ctxRef.toast(url); }
    });
    $('#pgDownload').addEventListener('click', () => {
      const a = document.createElement('a');
      const ext = currentLanguage === 'python' ? 'py' : 'js';
      a.href = URL.createObjectURL(new Blob([getCode()], { type: currentLanguage === 'python' ? 'text/x-python' : 'text/javascript' }));
      a.download = `${mode()}.${ext}`;
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    // Shared code link (?pg=...): load mode + code once.
    const shared = new URLSearchParams(location.search).get('pg');
    if (shared) {
      const obj = decodeShare(shared);
      if (obj) {
        codeByLangMode[obj.l][obj.m] = obj.c;
        if (obj.l !== currentLanguage) setLanguage(obj.l);
        if (obj.m !== currentMode) setMode(obj.m); else setCode(obj.c);
      }
    }
    $('#pgValues').addEventListener('keydown', (e) => { if (e.key === 'Enter') runTester(true); });
    $('#pgTarget').addEventListener('keydown', (e) => { if (e.key === 'Enter') runTester(true); });
    $('#pgRandom').addEventListener('click', () => {
      const n = 6 + Math.floor(Math.random() * 5);
      $('#pgValues').value = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 99)).join(', ');
      clearTester(true); // random fills values only — Run shows the result
    });
    $('#pgTesterRun').addEventListener('click', () => runTester(true));
  }
  $('#pgAlgo')?.setAttribute('aria-label', ctx.t().pgAlgo);
  const groups = document.querySelectorAll('#pgAlgo optgroup');
  if (groups.length === 2) { groups[0].label = ctx.t().navSorting; groups[1].label = ctx.t().navSearching; }
  syncLanguageUi();
  initEditor();
  renderResults();
  renderExamples();
  updateEditorStatus();
  // NO auto result: show the last Run snapshot only if inputs still match,
  // otherwise a plain "press Run" hint.
  if (testerSnapshot) renderTesterResult(); else clearTester();
}
