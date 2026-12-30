// Audit regression tests: snapshot permutations, messages, snippet
// behaviour (extracted + executed), validation helpers, graph builder.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SORTERS, SORT_META } from '../assets/js/algorithms/sorting.js';
import { SEARCHERS } from '../assets/js/algorithms/searching.js';
import { HASH_CODE, HEAP_CODE, ARRAY_CODE } from '../assets/js/algorithms/structures.js';
import { GRAPH_META, BST_CODE, bfsSteps, dfsSteps, dijkstraSteps, astarSteps,
         shortestPath, addGraphEdge, addGraphNode, adjacency, weightedAdjacency,
         defaultGraph } from '../assets/js/algorithms/trees-graphs.js';
import { STRUCT_META, SIMPLE_STRUCT_LINES } from '../assets/js/core/i18n.js';
import { CODE_EXTRA } from '../assets/js/algorithms/code-extra.js';
import { validLang, validTheme, clampStep, parseWhole } from '../assets/js/utils/validate.js';
import { checkSearchResult } from '../assets/js/pages/playground.js';

const sortedCopy = (a) => [...a].sort((x, y) => x - y);
const INPUTS = [[2, 1], [5, 2, 9, 1, 7, 3], [3, 3, 1, 2], [1, 2, 3], [], [7], [9, 8, 7, 6, 5, 4, 3, 2, 1]];

test('every sorting snapshot is a permutation of the input', () => {
  for (const [name, fn] of Object.entries(SORTERS)) {
    for (const input of INPUTS) {
      for (const step of fn(input)) {
        assert.deepEqual(sortedCopy(step.a), sortedCopy(input),
          `${name} on [${input}] showed [${step.a}]`);
        for (const i of step.hi) assert.ok(i >= 0 && i < Math.max(input.length, 1), `${name} hi ${i}`);
      }
      assert.deepEqual(fn(input).at(-1).a, sortedCopy(input), `${name} final`);
    }
  }
});

test('insertion/merge sorted flags do not flicker off mid-operation', () => {
  const ins = SORTERS.insertion([5, 2, 9, 1, 7]);
  for (const step of ins) {
    if (step.kind === 'compare' || step.kind === 'swap') assert.ok(step.sorted.length > 0);
  }
  const mer = SORTERS.merge([5, 2, 9, 1, 7, 3, 8, 4]);
  const placeSteps = mer.filter((s) => s.kind === 'swap');
  assert.ok(placeSteps.length > 0 && placeSteps.every((s) => s.sorted.length > 0));
});

test('selection swap message names the value swapped in', () => {
  const swaps = SORTERS.selection([3, 1, 2]).filter((s) => s.kind === 'swap');
  assert.equal(swaps[0].msg.en, 'Swap 1 into position 0.');
  assert.equal(swaps[1].msg.en, 'Swap 2 into position 1.');
});

test('bubble early exit: sorted input is O(n) comparisons', () => {
  assert.equal(SORTERS.bubble([1, 2, 3, 4, 5]).at(-1).cmp, 4);
  assert.match(SORT_META.bubble.code.py.join('\n'), /if not swapped: break/);
  assert.match(SORT_META.bubble.code.js.join('\n'), /if \(!swapped\) break/);
  assert.match(CODE_EXTRA['sorting:bubble'].java.join('\n'), /if \(!swapped\) break/);
  assert.match(CODE_EXTRA['sorting:bubble'].cpp.join('\n'), /if \(!swapped\) break/);
});

test('heap sort empty/single: no undefined root, no out-of-range hi', () => {
  for (const input of [[], [7]]) {
    const steps = SORTERS.heap(input);
    assert.ok(steps.every((s) => !s.msg.en.includes('undefined')));
    assert.ok(steps.every((s) => s.hi.every((i) => i < input.length)));
  }
});

test('searching ranges are never inverted', () => {
  for (const fn of Object.values(SEARCHERS)) {
    for (const target of [0, 1, 2, 9]) {
      for (const step of fn([3, 1, 2], target)) {
        if (step.range && step.range.length) assert.ok(step.range[0] <= step.range[1]);
      }
    }
  }
});

test('JS hash snippet: negative keys and absent delete are safe', () => {
  const src = HASH_CODE.js.join('\n');
  const { table, insert, search, remove } = new Function(
    `${src}; return { table, insert, search, remove };`)();
  insert(table, -3); // used to index bucket -3 and crash
  assert.equal(search(table, -3), true);
  insert(table, 10);
  remove(table, 999); // absent: used to splice(-1) and delete a real key
  assert.equal(search(table, 10), true);
  remove(table, -3);
  assert.equal(search(table, -3), false);
});

test('JS heap snippet: siftDown defined, peek + empty extract guarded', () => {
  const src = HEAP_CODE.js.join('\n');
  const { insert, peek, extractMax } = new Function(
    `${src}; return { insert, peek, extractMax };`)();
  const heap = [];
  assert.equal(peek(heap), null);
  assert.equal(extractMax(heap), null);
  for (const v of [3, 9, 1, 7]) insert(heap, v);
  assert.equal(peek(heap), 9);
  assert.deepEqual([extractMax(heap), extractMax(heap), extractMax(heap), extractMax(heap)],
    [9, 7, 3, 1]);
});

test('JS Dijkstra/A* snippets: popMin defined, unreachable returns -1', () => {
  for (const id of ['dijkstra', 'astar']) {
    const src = GRAPH_META[id].code.js.join('\n');
    assert.match(src, /function popMin/);
    assert.match(src, /function pushMin/);
  }
  const graph = { A: [['B', 2]], B: [['A', 2], ['C', 3]], C: [['B', 3]], D: [] };
  const dijkstra = new Function(`${GRAPH_META.dijkstra.code.js.join('\n')}; return dijkstra;`)();
  assert.equal(dijkstra(graph, 'A').C, 5);
  const astar = new Function(`${GRAPH_META.astar.code.js.join('\n')}; return astar;`)();
  assert.equal(astar(graph, 'A', 'C', () => 0), 5);
  assert.equal(astar(graph, 'A', 'D', () => 0), -1);
  assert.match(GRAPH_META.astar.code.py.join('\n'), /return -1/);
});

test('JS linked list / BST snippets define Node and take head/root', () => {
  const linked = STRUCT_META.linked.code.js.join('\n');
  const L = new Function(`${linked}; return { insertHead, insertTail, search, deleteValue };`)();
  let head = L.insertHead(null, 2);
  head = L.insertTail(head, 3);
  head = L.insertHead(head, 1);
  assert.equal(L.search(head, 3), 2);
  assert.equal(L.search(head, 9), -1);
  head = L.deleteValue(head, 2);
  assert.equal(L.search(head, 2), -1);

  const bst = BST_CODE.js.join('\n');
  const B = new Function(`${bst}; return { insert, search, remove, inorder, preorder, postorder };`)();
  let root = null;
  for (const v of [50, 30, 70, 20]) root = B.insert(root, v);
  const io = []; B.inorder(root, io);
  assert.deepEqual(io, [20, 30, 50, 70]);
  const pre = []; B.preorder(root, pre);
  assert.deepEqual(pre, [50, 30, 20, 70]);
  const post = []; B.postorder(root, post);
  assert.deepEqual(post, [20, 30, 70, 50]);
  root = B.remove(root, 30);
  assert.equal(B.search(root, 30), null);
});

test('merge/queue/BFS snippets avoid O(n) pop(0)/shift', () => {
  assert.doesNotMatch(SORT_META.merge.code.py.join('\n'), /pop\(0\)/);
  assert.doesNotMatch(SORT_META.merge.code.js.join('\n'), /\.shift\(\)/);
  assert.doesNotMatch(STRUCT_META.queue.code.js.join('\n'), /\.shift\(\)/);
  assert.doesNotMatch(GRAPH_META.bfs.code.js.join('\n'), /\.shift\(\)/);
  assert.doesNotMatch(GRAPH_META.bfs.code.py.join('\n'), /visit\(/);
  assert.doesNotMatch(GRAPH_META.dfs.code.js.join('\n'), /visit\(/);
});

test('array search snippet returns -1 when absent (py/js)', () => {
  assert.match(ARRAY_CODE.py.join('\n'), /else -1/);
  assert.match(ARRAY_CODE.js.join('\n'), /indexOf/);
});

test('simple structure op lines point at the op line', () => {
  for (const [kind, ops] of Object.entries(SIMPLE_STRUCT_LINES)) {
    for (const [op, line] of Object.entries(ops)) {
      assert.ok(STRUCT_META[kind].code.py[line.py], `${kind}:${op} py`);
      assert.ok(STRUCT_META[kind].code.js[line.js], `${kind}:${op} js`);
    }
  }
  assert.match(STRUCT_META.queue.code.py[SIMPLE_STRUCT_LINES.queue.peek.py], /peek/);
  assert.match(STRUCT_META.linked.code.js[SIMPLE_STRUCT_LINES.linked.insertTail.js], /new Node/);
});

test('code-extra maps cover every py line and stay in bounds', () => {
  const metas = { sorting: SORT_META, graphs: GRAPH_META, structures: STRUCT_META };
  for (const [key, e] of Object.entries(CODE_EXTRA)) {
    const [group, id] = key.split(':');
    const meta = metas[group]?.[id];
    if (!meta) continue; // searching covered by length parity below
    assert.equal(e.map.java.length, meta.code.py.length, `${key} java map`);
    assert.equal(e.map.cpp.length, meta.code.py.length, `${key} cpp map`);
    for (const lang of ['java', 'cpp']) {
      for (const idx of e.map[lang]) assert.ok(idx === -1 || idx < e[lang].length, `${key} ${lang} ${idx}`);
    }
  }
});

test('validation helpers: lang/theme/step/whole', () => {
  assert.equal(validLang('xx'), 'en');
  assert.equal(validLang('tl'), 'tl');
  assert.equal(validLang('xx', null), null);
  assert.equal(validTheme('bogus'), 'light');
  assert.equal(validTheme('dark'), 'dark');
  assert.equal(clampStep(-5, 10), 0);
  assert.equal(clampStep(999, 10), 10);
  assert.equal(clampStep('junk', 10), 0);
  assert.equal(clampStep(3.9, 10), 3);
  assert.equal(parseWhole('', 0, 999), null); // empty is not 0
  assert.equal(parseWhole(' 42 ', 0, 999), 42);
  assert.equal(parseWhole('4.5', 0, 999), null);
  assert.equal(parseWhole('1000', 0, 999), null);
});

test('graph builder validation + adjacency dedupe', () => {
  const g = defaultGraph();
  const bad = addGraphEdge(g, 'A', 'Q', 5);
  assert.equal(bad.added, false);
  assert.equal(bad.graph.edges.length, g.edges.length);
  assert.equal(addGraphEdge(g, 'A', 'B', 500).weight, 99); // clamped, reported
  const nan = addGraphNode(g, NaN, undefined);
  assert.ok(Number.isFinite(nan.graph.nodes.at(-1).x));
  const dup = { nodes: g.nodes, edges: [['A', 'B', 3], ['B', 'A', 3], ['A', 'B', 9]] };
  assert.deepEqual(adjacency(dup).A, ['B']);
  assert.deepEqual(weightedAdjacency(dup).A, [{ to: 'B', w: 3 }]);
});

test('BFS/DFS final message mentions unvisited nodes', () => {
  const g = defaultGraph();
  g.nodes.push({ id: 'Z', x: 600, y: 380 });
  assert.match(bfsSteps('A', g).at(-1).msg.en, /Not reachable from A: Z/);
  assert.match(dfsSteps('A', g).at(-1).msg.en, /Not reachable from A: Z/);
  assert.match(bfsSteps('A', g).at(-1).msg.tl, /Hindi mararating/);
});

test('Dijkstra/A* final frame shows true final distances', () => {
  for (const fn of [dijkstraSteps, astarSteps]) {
    const last = fn('A', 'B').at(-1); // early exit at B, far nodes still final
    assert.equal(last.dist.G, 11);
    assert.ok(Object.values(last.dist).every((d) => d !== null));
  }
  assert.deepEqual(shortestPath('A', 'Q'), { path: [], cost: null, settled: [] });
  assert.equal(shortestPath('A', 'G').cost, 11);
});

test('playground search checker is strict about -1', () => {
  assert.equal(checkSearchResult([1, 2], 9, -1), true);
  assert.equal(checkSearchResult([1, 2], 9, null), false);
  assert.equal(checkSearchResult([1, 2], 9, undefined), false);
});
