// Procedural DSA question bank: every question is generated from random
// parameters and its answer is computed by simulating the algorithm, so
// runs genuinely differ (not just shuffled). EN/TL, no network needed.
// (Open Trivia DB was checked: category 18 is general computer trivia,
// English-only, CC BY-SA, rate-limited — not DSA traces, so not used.)
import { bfsSteps, dfsSteps, GRAPH, adjacency, weightedAdjacency } from '../algorithms/trees-graphs.js';

export const shuffleWith = (a, rng) => {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
};
const ri = (rng, lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
const pick = (rng, a) => a[Math.floor(rng() * a.length)];
const sampleNums = (rng, n, lo = 2, hi = 99) => {
  const s = new Set();
  while (s.size < n) s.add(ri(rng, lo, hi));
  return [...s];
};
const fmt = (a) => `[${a.join(', ')}]`;

// correct/distractors: strings, or {en,tl}. Builds shuffled 4 options.
function makeQ(rng, kind, qEn, qTl, correct, distractors, exEn, exTl) {
  const norm = (o) => (typeof o === 'string' ? { en: o, tl: o } : o);
  const seen = new Set([norm(correct).en]);
  const opts = [norm(correct)];
  for (const d of distractors) {
    const o = norm(d);
    if (seen.has(o.en)) continue;
    seen.add(o.en); opts.push(o);
    if (opts.length === 4) break;
  }
  let guard = 0;
  while (opts.length < 4 && guard++ < 50) { // numeric fallback padding
    const base = Number(norm(correct).en);
    const v = Number.isFinite(base) ? String(base + guard * (guard % 2 ? 1 : -1)) : `—${guard}`;
    if (!seen.has(v)) { seen.add(v); opts.push({ en: v, tl: v }); }
  }
  const order = shuffleWith(opts.map((_, i) => i), rng);
  return {
    kind,
    q: { en: qEn, tl: qTl },
    options: {
      en: order.map((i) => opts[i].en),
      tl: order.map((i) => opts[i].tl),
    },
    answer: order.indexOf(0),
    explain: { en: exEn, tl: exTl },
  };
}
const numDistractors = (rng, ans, spread = 4) =>
  shuffleWith([ans + 1, ans - 1, ans + 2, ans * 2, Math.max(0, ans - 2), ans + spread], rng)
    .filter((v) => v >= 0 && v !== ans).map(String);
const arrDistractors = (rng, arr) => {
  const out = [];
  const sorted = [...arr].sort((a, b) => a - b);
  out.push(fmt(sorted), fmt([...arr].reverse()));
  const s = shuffleWith(arr, rng);
  out.push(fmt(s));
  const t = [...arr];
  if (t.length > 2) [t[0], t[t.length - 1]] = [t[t.length - 1], t[0]];
  out.push(fmt(t));
  return out;
};

const COMPLEXITIES = ['O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n!)'];
const ALGO_COMPLEXITY = [
  ['Bubble Sort', 'average', 'O(n²)'], ['Bubble Sort', 'best (already sorted, early exit)', 'O(n)'],
  ['Selection Sort', 'average', 'O(n²)'], ['Insertion Sort', 'best (already sorted)', 'O(n)'],
  ['Insertion Sort', 'average', 'O(n²)'], ['Merge Sort', 'worst', 'O(n log n)'],
  ['Quick Sort', 'average', 'O(n log n)'], ['Quick Sort', 'worst', 'O(n²)'],
  ['Heap Sort', 'worst', 'O(n log n)'], ['Binary Search', 'worst', 'O(log n)'],
  ['Linear Search', 'worst', 'O(n)'], ['Linear Search', 'best (target first)', 'O(1)'],
  ['hash table lookup', 'average', 'O(1)'], ['hash table lookup', 'worst', 'O(n)'],
  ['BST search (balanced)', 'average', 'O(log n)'], ['BST search (degenerate)', 'worst', 'O(n)'],
  ['BFS on a graph', 'worst', 'O(V + E)'], ['DFS on a graph', 'worst', 'O(V + E)'],
  ['array access by index', 'worst', 'O(1)'], ['inserting at the front of an array', 'worst', 'O(n)'],
  ['appending to a dynamic array', 'amortized', 'O(1)'], ['heap insert', 'worst', 'O(log n)'],
  ['heap peek (min/max)', 'worst', 'O(1)'], ['linked list search', 'worst', 'O(n)'],
];
const CASE_TL = {
  average: 'average', worst: 'worst', amortized: 'amortized',
  'best (already sorted, early exit)': 'best (naka-sort na, early exit)',
  'best (already sorted)': 'best (naka-sort na)',
  'best (target first)': 'best (nasa unahan ang target)',
};

export const GENERATORS = [
  function complexityOf(rng) {
    const [algo, kase, ans] = pick(rng, ALGO_COMPLEXITY);
    const pool = shuffleWith([...COMPLEXITIES, 'O(V + E)', 'O(V²)'].filter((c) => c !== ans), rng);
    return makeQ(rng, 'complexity',
      `What is the ${kase} time complexity of ${algo}?`,
      `Ano ang ${CASE_TL[kase] || kase} time complexity ng ${algo}?`,
      ans, pool,
      `${algo} (${kase}) runs in ${ans}.`,
      `${ans} ang takbo ng ${algo} (${CASE_TL[kase] || kase}).`);
  },
  function growthCompare(rng) {
    const subset = shuffleWith(COMPLEXITIES, rng).slice(0, 4);
    const ranked = [...subset].sort((a, b) => COMPLEXITIES.indexOf(a) - COMPLEXITIES.indexOf(b));
    const fastest = rng() < 0.5;
    const ans = fastest ? ranked[ranked.length - 1] : ranked[0];
    return makeQ(rng, 'growth',
      `Which grows ${fastest ? 'fastest' : 'slowest'} as n gets huge?`,
      `Alin ang ${fastest ? 'pinakamabilis' : 'pinakamabagal'} lumaki habang lumalaki ang n?`,
      ans, subset.filter((c) => c !== ans),
      `Growth order: ${ranked.join(' < ')}.`,
      `Order ng paglaki: ${ranked.join(' < ')}.`);
  },
  function binarySteps(rng) {
    const a = sampleNums(rng, ri(rng, 7, 11), 2, 120).sort((x, y) => x - y);
    const target = rng() < 0.75 ? pick(rng, a) : ri(rng, 2, 120);
    let lo = 0, hi = a.length - 1, steps = 0, found = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1; steps++;
      if (a[mid] === target) { found = mid; break; }
      if (a[mid] < target) lo = mid + 1; else hi = mid - 1;
    }
    const askSteps = rng() < 0.5;
    if (askSteps) return makeQ(rng, 'binary',
      `Binary Search for ${target} in ${fmt(a)}: how many comparisons (mids checked)?`,
      `Binary Search ng ${target} sa ${fmt(a)}: ilang comparisons (mids na tiningnan)?`,
      String(steps), numDistractors(rng, steps),
      `Halving the range checks ${steps} mid(s)${found >= 0 ? ` and finds it at index ${found}` : ' and proves it is absent'}.`,
      `${steps} mid ang tiningnan sa paghahati${found >= 0 ? ` at nahanap sa index ${found}` : ' at napatunayang wala ito'}.`);
    const mid = (a.length - 1) >> 1;
    return makeQ(rng, 'binary',
      `Binary Search in ${fmt(a)}: which value is checked first?`,
      `Binary Search sa ${fmt(a)}: aling value ang unang titingnan?`,
      String(a[mid]), [String(a[0]), String(a[a.length - 1]), String(a[Math.min(a.length - 1, mid + 1)])],
      `First mid is index ${mid} → ${a[mid]}.`,
      `Unang mid ay index ${mid} → ${a[mid]}.`);
  },
  function linearSteps(rng) {
    const a = sampleNums(rng, ri(rng, 5, 9));
    const present = rng() < 0.8;
    const target = present ? pick(rng, a) : ri(rng, 100, 130);
    const idx = a.indexOf(target);
    const ans = idx === -1 ? a.length : idx + 1;
    return makeQ(rng, 'linear',
      `Linear Search for ${target} in ${fmt(a)}: how many comparisons?`,
      `Linear Search ng ${target} sa ${fmt(a)}: ilang comparisons?`,
      String(ans), numDistractors(rng, ans),
      idx === -1 ? `Not present, so all ${a.length} elements are checked.`
        : `Found at index ${idx}, so ${ans} comparison(s).`,
      idx === -1 ? `Wala ito, kaya lahat ng ${a.length} element ang tiningnan.`
        : `Nahanap sa index ${idx}, kaya ${ans} comparison.`);
  },
  function bubblePass(rng) {
    const a = sampleNums(rng, ri(rng, 5, 7), 2, 60);
    const after = [...a];
    for (let j = 0; j < after.length - 1; j++) {
      if (after[j] > after[j + 1]) [after[j], after[j + 1]] = [after[j + 1], after[j]];
    }
    return makeQ(rng, 'bubble-pass',
      `One full Bubble Sort pass (left to right) on ${fmt(a)} gives…`,
      `Isang buong Bubble Sort pass (kaliwa pakanan) sa ${fmt(a)} ay magbibigay ng…`,
      fmt(after), arrDistractors(rng, after),
      `Each adjacent out-of-order pair swaps; the largest (${Math.max(...a)}) bubbles to the end: ${fmt(after)}.`,
      `Nagpapalit ang bawat magkatabing wala sa ayos; ang pinakamalaki (${Math.max(...a)}) ay napupunta sa dulo: ${fmt(after)}.`);
  },
  function selectionStep(rng) {
    const a = sampleNums(rng, ri(rng, 5, 7), 2, 60);
    const minI = a.indexOf(Math.min(...a));
    const after = [...a];
    [after[0], after[minI]] = [after[minI], after[0]];
    return makeQ(rng, 'selection-step',
      `Selection Sort's first step on ${fmt(a)} (swap the minimum into place) gives…`,
      `Unang step ng Selection Sort sa ${fmt(a)} (ipalit ang minimum sa pwesto) ay magbibigay ng…`,
      fmt(after), arrDistractors(rng, after),
      `Minimum is ${a[minI]} at index ${minI}; swapping it with index 0 gives ${fmt(after)}.`,
      `Ang minimum ay ${a[minI]} sa index ${minI}; ipalit sa index 0: ${fmt(after)}.`);
  },
  function insertionStep(rng) {
    const sortedPart = sampleNums(rng, 3, 2, 60).sort((x, y) => x - y);
    const rest = sampleNums(rng, 2, 2, 60).filter((v) => !sortedPart.includes(v));
    const a = [...sortedPart, ...rest];
    const key = a[3];
    const after = [...a];
    let j = 2;
    while (j >= 0 && after[j] > key) { after[j + 1] = after[j]; j--; }
    after[j + 1] = key;
    return makeQ(rng, 'insertion-step',
      `Insertion Sort: first 3 of ${fmt(a)} are sorted. Inserting ${key} into place gives…`,
      `Insertion Sort: naka-sort na ang unang 3 ng ${fmt(a)}. Pag ipinasok ang ${key} sa pwesto…`,
      fmt(after), arrDistractors(rng, after),
      `${key} shifts left past bigger values and lands at index ${j + 1}: ${fmt(after)}.`,
      `Lilipat pakaliwa ang ${key} lagpas sa mas malalaki at lalapag sa index ${j + 1}: ${fmt(after)}.`);
  },
  function stackOps(rng) {
    const vals = sampleNums(rng, 4, 2, 60);
    const pops = ri(rng, 1, 2);
    const stack = [...vals];
    const popped = [];
    for (let i = 0; i < pops; i++) popped.push(stack.pop());
    const askPeek = rng() < 0.5;
    const ans = askPeek ? stack[stack.length - 1] : popped[popped.length - 1];
    const ops = `push ${vals.join(', push ')}, then pop()${pops > 1 ? ` × ${pops}` : ''}`;
    return makeQ(rng, 'stack',
      `Stack: ${ops}. What does ${askPeek ? 'peek()' : 'the last pop()'} return?`,
      `Stack: ${ops}. Ano ang ibabalik ng ${askPeek ? 'peek()' : 'huling pop()'}?`,
      String(ans), vals.filter((v) => v !== ans).map(String),
      `LIFO: stack is now ${fmt(stack)} (top = ${stack[stack.length - 1]}).`,
      `LIFO: ang stack ngayon ay ${fmt(stack)} (top = ${stack[stack.length - 1]}).`);
  },
  function queueOps(rng) {
    const vals = sampleNums(rng, 4, 2, 60);
    const deqs = ri(rng, 1, 2);
    const q = [...vals];
    const out = [];
    for (let i = 0; i < deqs; i++) out.push(q.shift());
    const askFront = rng() < 0.5;
    const ans = askFront ? q[0] : out[out.length - 1];
    const ops = `enqueue ${vals.join(', enqueue ')}, then dequeue()${deqs > 1 ? ` × ${deqs}` : ''}`;
    return makeQ(rng, 'queue',
      `Queue: ${ops}. What is ${askFront ? 'the front now' : 'the last dequeued value'}?`,
      `Queue: ${ops}. Ano ang ${askFront ? 'front ngayon' : 'huling na-dequeue na value'}?`,
      String(ans), vals.filter((v) => v !== ans).map(String),
      `FIFO: queue is now ${fmt(q)} (front = ${q[0]}).`,
      `FIFO: ang queue ngayon ay ${fmt(q)} (front = ${q[0]}).`);
  },
  function hashBucket(rng) {
    const m = pick(rng, [5, 7, 10, 11, 13]);
    const k = ri(rng, 12, 240);
    const ans = k % m;
    return makeQ(rng, 'hash',
      `Hash table with h(k) = k mod ${m}: which bucket does key ${k} go to?`,
      `Hash table na h(k) = k mod ${m}: sa aling bucket mapupunta ang key ${k}?`,
      String(ans), numDistractors(rng, ans, m).filter((v) => Number(v) < m),
      `${k} = ${Math.floor(k / m)}×${m} + ${ans}, so bucket ${ans}.`,
      `${k} = ${Math.floor(k / m)}×${m} + ${ans}, kaya bucket ${ans}.`);
  },
  function bstQuestion(rng) {
    const vals = sampleNums(rng, 5, 5, 90);
    // build BST, inorder = sorted; search path for a present value
    let root = null;
    const insert = (node, v) => {
      if (!node) return { v, l: null, r: null };
      if (v < node.v) node.l = insert(node.l, v); else node.r = insert(node.r, v);
      return node;
    };
    vals.forEach((v) => { root = insert(root, v); });
    if (rng() < 0.5) {
      const sorted = [...vals].sort((a, b) => a - b);
      return makeQ(rng, 'bst-inorder',
        `Insert ${vals.join(', ')} into a BST. Inorder traversal prints…`,
        `I-insert ang ${vals.join(', ')} sa BST. Ang inorder traversal ay maglalabas ng…`,
        fmt(sorted), arrDistractors(rng, sorted),
        `Inorder (left, node, right) always prints a BST in sorted order: ${fmt(sorted)}.`,
        `Laging naka-sort ang inorder (kaliwa, node, kanan) ng BST: ${fmt(sorted)}.`);
    }
    const target = pick(rng, vals.slice(1));
    const path = [];
    let node = root;
    while (node) { path.push(node.v); if (node.v === target) break; node = target < node.v ? node.l : node.r; }
    const wrong1 = [...path].reverse();
    const wrong2 = vals.filter((v) => v !== target).slice(0, path.length);
    return makeQ(rng, 'bst-search',
      `BST built by inserting ${vals.join(', ')}. Searching for ${target} visits…`,
      `BST na ginawa sa pag-insert ng ${vals.join(', ')}. Ang paghahanap ng ${target} ay dadaan sa…`,
      path.join(' → '), [wrong1.join(' → '), wrong2.join(' → '), vals.join(' → ')],
      `Compare at each node, go left if smaller, right if bigger: ${path.join(' → ')}.`,
      `Ikumpara sa bawat node, kaliwa kung mas maliit, kanan kung mas malaki: ${path.join(' → ')}.`);
  },
  function heapQuestion(rng) {
    const vals = sampleNums(rng, 5, 2, 90);
    const heap = [];
    for (const v of vals) {
      heap.push(v);
      let i = heap.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (heap[p] >= heap[i]) break;
        [heap[p], heap[i]] = [heap[i], heap[p]]; i = p;
      }
    }
    const askRoot = rng() < 0.5;
    const ans = askRoot ? heap[0] : heap[1] !== undefined && heap[2] !== undefined
      ? Math.max(heap[1], heap[2]) : heap[0];
    return makeQ(rng, 'heap',
      askRoot
        ? `Insert ${vals.join(', ')} into a max-heap. What is at the root?`
        : `Max-heap after inserting ${vals.join(', ')}: after extract-max, what becomes the new root?`,
      askRoot
        ? `I-insert ang ${vals.join(', ')} sa max-heap. Ano ang nasa root?`
        : `Max-heap pagkatapos i-insert ang ${vals.join(', ')}: pagkatapos ng extract-max, ano ang bagong root?`,
      String(ans), vals.filter((v) => v !== ans).map(String),
      askRoot ? `A max-heap root is always the maximum: ${Math.max(...vals)}.`
        : `Removing the max promotes the larger child — the second-largest value, ${ans}.`,
      askRoot ? `Laging maximum ang root ng max-heap: ${Math.max(...vals)}.`
        : `Ang mas malaking anak ang aakyat — ang pangalawang pinakamalaki, ${ans}.`);
  },
  function graphOrder(rng) {
    const start = pick(rng, GRAPH.nodes.map((n) => n.id));
    const bfs = rng() < 0.5;
    const steps = bfs ? bfsSteps(start) : dfsSteps(start);
    const order = steps[steps.length - 1].visited;
    const other = (bfs ? dfsSteps(start) : bfsSteps(start));
    const otherOrder = other[other.length - 1].visited;
    const adj = adjacency();
    const nbrs = adj[start].join(', ');
    return makeQ(rng, bfs ? 'bfs-order' : 'dfs-order',
      `${bfs ? 'BFS' : 'DFS'} on the lab graph from ${start} (neighbors of ${start}: ${nbrs}; neighbors visited alphabetically). Visit order?`,
      `${bfs ? 'BFS' : 'DFS'} sa lab graph mula ${start} (neighbors ng ${start}: ${nbrs}; alphabetical ang pagbisita). Ano ang visit order?`,
      order.join(' → '),
      [otherOrder.join(' → '), [...order].reverse().join(' → '),
       shuffleWith(order.slice(1), rng).join(' → ') ? [order[0], ...shuffleWith(order.slice(1), rng)].join(' → ') : ''],
      `${bfs ? 'Queue = level by level' : 'Stack = dive deep first'}: ${order.join(' → ')}.`,
      `${bfs ? 'Queue = level by level' : 'Stack = lalim muna'}: ${order.join(' → ')}.`);
  },
  function dijkstraDistance(rng) {
    const ids = GRAPH.nodes.map((n) => n.id);
    const start = pick(rng, ids);
    let dest = pick(rng, ids);
    if (dest === start) dest = ids[(ids.indexOf(start) + 3) % ids.length];
    const adj = weightedAdjacency();
    const dist = Object.fromEntries(ids.map((id) => [id, Infinity]));
    dist[start] = 0;
    const done = new Set();
    while (done.size < ids.length) {
      const u = ids.filter((id) => !done.has(id)).sort((a, b) => dist[a] - dist[b])[0];
      done.add(u);
      for (const { to, w } of adj[u]) if (dist[u] + w < dist[to]) dist[to] = dist[u] + w;
    }
    const ans = dist[dest];
    return makeQ(rng, 'dijkstra',
      `Lab graph (weighted): shortest distance from ${start} to ${dest}? Edges: ${GRAPH.edges.map(([a, b, w]) => `${a}-${b}:${w}`).join(' ')}`,
      `Lab graph (weighted): pinakamaikling distansya mula ${start} hanggang ${dest}? Edges: ${GRAPH.edges.map(([a, b, w]) => `${a}-${b}:${w}`).join(' ')}`,
      String(ans), numDistractors(rng, ans, 3),
      `Dijkstra settles nodes cheapest-first; ${dest} settles at distance ${ans}.`,
      `Sine-settle ng Dijkstra ang pinakamura muna; ang ${dest} ay nasa distansyang ${ans}.`);
  },
  function linkedListOps(rng) {
    const vals = sampleNums(rng, 3, 2, 60);
    const extra = ri(rng, 2, 60);
    const list = [...vals];
    const op = pick(rng, ['prepend', 'append', 'removeHead', 'removeTail']);
    if (op === 'prepend') list.unshift(extra);
    else if (op === 'append') list.push(extra);
    else if (op === 'removeHead') list.shift();
    else list.pop();
    const opEn = { prepend: `prepend ${extra}`, append: `append ${extra}`, removeHead: 'remove the head', removeTail: 'remove the tail' }[op];
    const opTl = { prepend: `i-prepend ang ${extra}`, append: `i-append ang ${extra}`, removeHead: 'tanggalin ang head', removeTail: 'tanggalin ang tail' }[op];
    return makeQ(rng, 'linked',
      `Linked list ${vals.join(' → ')}: ${opEn}. The list becomes…`,
      `Linked list ${vals.join(' → ')}: ${opTl}. Ang list ay magiging…`,
      list.join(' → '),
      [[...list].reverse().join(' → '), vals.join(' → '),
       shuffleWith(list, rng).join(' → ')],
      `Result: ${list.join(' → ')} (head = ${list[0]}, tail = ${list[list.length - 1]}).`,
      `Resulta: ${list.join(' → ')} (head = ${list[0]}, tail = ${list[list.length - 1]}).`);
  },
  function mergeStep(rng) {
    const pool = sampleNums(rng, 6, 2, 80).sort((a, b) => a - b);
    const left = [pool[0], pool[2], pool[4]];
    const right = [pool[1], pool[3], pool[5]];
    const k = ri(rng, 2, 4);
    const merged = [...left, ...right].sort((a, b) => a - b);
    const ans = fmt(merged.slice(0, k));
    const wrong = [fmt([...left, ...right].slice(0, k)), fmt(merged.slice(0, k).reverse()),
      fmt(shuffleWith(merged.slice(0, k), rng))];
    return makeQ(rng, 'merge',
      `Merging sorted ${fmt(left)} and ${fmt(right)}: first ${k} values taken are…`,
      `Pag-merge ng naka-sort na ${fmt(left)} at ${fmt(right)}: ang unang ${k} values na kukunin ay…`,
      ans, wrong,
      `Always take the smaller front: ${merged.join(', ')} — first ${k}: ${ans}.`,
      `Laging kunin ang mas maliit na unahan: ${merged.join(', ')} — unang ${k}: ${ans}.`);
  },
  function quickPartition(rng) {
    const a = sampleNums(rng, ri(rng, 5, 7), 2, 80);
    const pivot = a[a.length - 1];
    const smaller = a.filter((v) => v < pivot).length;
    return makeQ(rng, 'quick-partition',
      `Quick Sort partitions ${fmt(a)} with pivot = last element (${pivot}). Pivot's final index?`,
      `Ipa-partition ng Quick Sort ang ${fmt(a)} na pivot = huling element (${pivot}). Final index ng pivot?`,
      String(smaller), numDistractors(rng, smaller, 2),
      `${smaller} value(s) are smaller than ${pivot}, so the pivot lands at index ${smaller}.`,
      `${smaller} value ang mas maliit sa ${pivot}, kaya sa index ${smaller} lalapag ang pivot.`);
  },
  function comparisonsCount(rng) {
    const n = ri(rng, 5, 12);
    const kind = pick(rng, ['selection', 'bubble-sorted', 'binary-worst']);
    if (kind === 'selection') {
      const ans = (n * (n - 1)) / 2;
      return makeQ(rng, 'comparisons',
        `Selection Sort on ${n} elements always makes how many comparisons?`,
        `Ilang comparisons lagi ang ginagawa ng Selection Sort sa ${n} elements?`,
        String(ans), numDistractors(rng, ans, n),
        `(n−1)+(n−2)+…+1 = n(n−1)/2 = ${ans}, sorted or not.`,
        `(n−1)+(n−2)+…+1 = n(n−1)/2 = ${ans}, naka-sort man o hindi.`);
    }
    if (kind === 'bubble-sorted') {
      const ans = n - 1;
      return makeQ(rng, 'comparisons',
        `Bubble Sort with early exit on already-sorted ${n} elements: comparisons?`,
        `Bubble Sort na may early exit sa naka-sort nang ${n} elements: ilang comparisons?`,
        String(ans), numDistractors(rng, ans, 3),
        `One clean pass = ${n - 1} comparisons, no swaps, stop. Best case O(n).`,
        `Isang malinis na pass = ${n - 1} comparisons, walang swap, tigil. Best case O(n).`);
    }
    const ans = Math.floor(Math.log2(n)) + 1;
    return makeQ(rng, 'comparisons',
      `Binary Search worst-case comparisons on ${n} sorted elements?`,
      `Worst-case comparisons ng Binary Search sa ${n} naka-sort na elements?`,
      String(ans), numDistractors(rng, ans, 2),
      `Halving ${n} elements takes at most ⌊log₂${n}⌋+1 = ${ans} checks.`,
      `Ang paghahati ng ${n} elements ay ⌊log₂${n}⌋+1 = ${ans} checks max.`);
  },
  function structureChoice(rng) {
    const cases = [
      [{ en: 'undo history in an editor', tl: 'undo history sa editor' }, 'Stack'],
      [{ en: 'print jobs waiting their turn', tl: 'print jobs na naghihintay ng turno' }, 'Queue'],
      [{ en: 'always grabbing the highest-priority task next', tl: 'laging kunin ang highest-priority task' }, 'Heap (priority queue)'],
      [{ en: 'instant lookup by username', tl: 'instant lookup gamit ang username' }, 'Hash table'],
      [{ en: 'keeping values sorted for range queries', tl: 'panatilihing naka-sort ang values para sa range queries' }, 'Balanced BST'],
      [{ en: 'browser back button', tl: 'back button ng browser' }, 'Stack'],
      [{ en: 'customers served first-come, first-served', tl: 'customers na first-come, first-served' }, 'Queue'],
    ];
    const [need, ans] = pick(rng, cases);
    const all = ['Stack', 'Queue', 'Heap (priority queue)', 'Hash table', 'Balanced BST'];
    return makeQ(rng, 'structure-choice',
      `Best structure for: ${need.en}?`,
      `Pinakamainam na structure para sa: ${need.tl}?`,
      ans, shuffleWith(all.filter((x) => x !== ans), rng),
      `${ans} fits: ${need.en}.`,
      `Bagay ang ${ans}: ${need.tl}.`);
  },
  function spaceComplexity(rng) {
    const cases = [
      ['Merge Sort', 'O(n)'], ['Bubble Sort', 'O(1)'], ['Selection Sort', 'O(1)'],
      ['Heap Sort', 'O(1)'], ['Quick Sort (recursion stack, average)', 'O(log n)'],
      ['Insertion Sort', 'O(1)'],
    ];
    const [algo, ans] = pick(rng, cases);
    return makeQ(rng, 'space',
      `Extra space complexity of ${algo}?`,
      `Extra space complexity ng ${algo}?`,
      ans, COMPLEXITIES.filter((c) => c !== ans),
      `${algo} uses ${ans} extra space.`,
      `${ans} extra space ang gamit ng ${algo}.`);
  },
];

// One run: mostly generated (distinct kinds), a few concept questions.
export function buildQuizRun(conceptBank, rng = Math.random, count = 10) {
  const kinds = shuffleWith(GENERATORS, rng);
  const conceptCount = Math.min(3, conceptBank.length);
  const generated = [];
  const seenQ = new Set();
  for (const gen of kinds) {
    if (generated.length >= count - conceptCount) break;
    for (let attempt = 0; attempt < 6; attempt++) {
      const q = gen(rng);
      if (seenQ.has(q.q.en)) continue;
      seenQ.add(q.q.en);
      generated.push(q);
      break;
    }
  }
  const concepts = shuffleWith(conceptBank, rng)
    .filter((q) => !seenQ.has(q.q.en)).slice(0, conceptCount)
    .map((q) => ({ ...q, kind: 'concept' }));
  return shuffleWith([...generated, ...concepts], rng).slice(0, count);
}

/* Arrange variants */
export const COMPLEXITY_LADDER = COMPLEXITIES;
export function makeComplexityPuzzle(rng = Math.random) {
  const idx = shuffleWith(COMPLEXITIES.map((_, i) => i), rng).slice(0, 6).sort((a, b) => a - b);
  const expected = idx.map((i) => COMPLEXITIES[i]);
  let scramble = shuffleWith(expected, rng);
  if (scramble.every((v, i) => v === expected[i])) scramble = [...scramble].reverse();
  return { expected, scramble };
}
export function makeGraphPuzzle(kind = 'bfs', rng = Math.random) {
  const start = pick(rng, GRAPH.nodes.map((n) => n.id));
  const steps = kind === 'dfs' ? dfsSteps(start) : bfsSteps(start);
  const expected = steps[steps.length - 1].visited;
  let scramble = shuffleWith(expected, rng);
  if (scramble.every((v, i) => v === expected[i])) scramble = [...scramble].reverse();
  return { expected, scramble, start };
}
