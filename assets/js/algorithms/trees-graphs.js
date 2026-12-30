// BST + graph traversal step logic. Pure / DOM-free so it can be unit-tested in Node.
// BST node: {val, left, right}. Graph steps mirror the sorting step shape:
// {current, visited, frontier, seen, kind, line:{py,js}, msg:{en,tl}, cmp, swp}

/* ---------------- Race meta ---------------- */
export const RACE_META = {
  race: { name: 'Race Mode', best: '—', avg: '—', worst: '—', space: 'O(n)',
    desc: { en: 'Two sorting algorithms, the exact same input, one clock. Fewer steps to finish wins — watch O(n²) feel it.',
            tl: 'Dalawang sorting algorithm, eksaktong parehong input, isang orasan. Ang mas kaunting steps ang panalo — panoorin mong maramdaman ng O(n²).' },
    code: { py: ['# pick two algorithms above', '# same input, same clock'], js: ['// pick two algorithms above', '// same input, same clock'] } },
};

/* ---------------- Binary search tree ---------------- */
const node = (val) => ({ val, left: null, right: null });
export const cloneTree = (n) => (n ? { val: n.val, left: cloneTree(n.left), right: cloneTree(n.right) } : null);
export const treeSize = (n) => (n ? 1 + treeSize(n.left) + treeSize(n.right) : 0);
export const treeHeight = (n) => (n ? 1 + Math.max(treeHeight(n.left), treeHeight(n.right)) : 0);

export function buildBST(values) {
  let root = null;
  for (const v of values) root = bstInsert(root, v).root;
  return root;
}

// Each op returns the (cloned, updated) root plus the comparison path taken,
// so the UI can animate the path on the old tree, then swap in the new one.
export function bstInsert(root, val) {
  const path = [];
  if (!root) return { root: node(val), path, inserted: true, duplicate: false };
  const next = cloneTree(root);
  let cur = next;
  for (;;) {
    path.push(cur.val);
    if (val === cur.val) return { root: next, path, inserted: false, duplicate: true };
    const side = val < cur.val ? 'left' : 'right';
    if (!cur[side]) { cur[side] = node(val); return { root: next, path, inserted: true, duplicate: false }; }
    cur = cur[side];
  }
}

export function bstSearch(root, val) {
  const path = [];
  let cur = root;
  while (cur) {
    path.push(cur.val);
    if (val === cur.val) return { path, found: true };
    cur = val < cur.val ? cur.left : cur.right;
  }
  return { path, found: false };
}

export function bstDelete(root, val) {
  const { path, found } = bstSearch(root, val);
  if (!found) return { root: cloneTree(root), path, deleted: false, successor: null };
  let successor = null;
  const remove = (n) => {
    if (!n) return null;
    if (val < n.val) { n.left = remove(n.left); return n; }
    if (val > n.val) { n.right = remove(n.right); return n; }
    if (!n.left) return n.right;          // 0 or 1 child
    if (!n.right) return n.left;
    let s = n.right;                       // two children: inorder successor
    while (s.left) s = s.left;
    successor = s.val;
    n.val = s.val;
    n.right = removeValue(n.right, s.val);
    return n;
  };
  const removeValue = (n, v) => {
    if (!n) return null;
    if (v < n.val) { n.left = removeValue(n.left, v); return n; }
    if (v > n.val) { n.right = removeValue(n.right, v); return n; }
    return n.left || n.right;
  };
  return { root: remove(cloneTree(root)), path, deleted: true, successor };
}

export function bstTraverse(root, order) {
  const out = [];
  const walk = (n) => {
    if (!n) return;
    if (order === 'preorder') out.push(n.val);
    walk(n.left);
    if (order === 'inorder') out.push(n.val);
    walk(n.right);
    if (order === 'postorder') out.push(n.val);
  };
  walk(root);
  return out;
}

// Layout for SVG: x from inorder index (never overlaps), y from depth.
export function bstLayout(root) {
  const nodes = [], edges = [];
  let i = 0;
  const walk = (n, depth, parent) => {
    if (!n) return;
    walk(n.left, depth + 1, n.val);
    const placed = { val: n.val, x: i++, y: depth, depth, parent };
    nodes.push(placed);
    if (parent !== null) edges.push({ from: parent, to: n.val });
    walk(n.right, depth + 1, n.val);
  };
  walk(root, 0, null);
  return { nodes, edges, width: Math.max(1, i), height: treeHeight(root) };
}

export const BST_CODE = {
  py: ['class Node:', '    def __init__(self, val):', '        self.val = val',
       '        self.left = self.right = None', '',
       'def insert(root, val):', '    if not root: return Node(val)',
       '    if val < root.val:', '        root.left = insert(root.left, val)',
       '    elif val > root.val:', '        root.right = insert(root.right, val)',
       '    return root', '',
       'def search(root, val):', '    while root and root.val != val:',
       '        root = root.left if val < root.val else root.right', '    return root', '',
       'def delete(root, val):', '    if not root: return None',
       '    if val < root.val: root.left = delete(root.left, val)',
       '    elif val > root.val: root.right = delete(root.right, val)',
       '    elif not root.left: return root.right',
       '    elif not root.right: return root.left',
       '    else:', '        succ = root.right',
       '        while succ.left: succ = succ.left',
       '        root.val = succ.val',
       '        root.right = delete(root.right, succ.val)',
       '    return root', '',
       'def inorder(root, out):', '    if not root: return',
       '    inorder(root.left, out)', '    out.append(root.val)', '    inorder(root.right, out)', '',
       'def preorder(root, out):', '    if not root: return',
       '    out.append(root.val)', '    preorder(root.left, out)', '    preorder(root.right, out)', '',
       'def postorder(root, out):', '    if not root: return',
       '    postorder(root.left, out)', '    postorder(root.right, out)', '    out.append(root.val)'],
  js: ['class Node {', '  constructor(val) {', '    this.val = val;',
       '    this.left = this.right = null;', '  }', '}', '',
       'function insert(root, val) {', '  if (!root) return new Node(val);',
       '  if (val < root.val)', '    root.left = insert(root.left, val);',
       '  else if (val > root.val)', '    root.right = insert(root.right, val);',
       '  return root;', '}', '',
       'function search(root, val) {', '  while (root && root.val !== val)',
       '    root = val < root.val ? root.left : root.right;', '  return root;', '}', '',
       'function remove(root, val) { // delete is a keyword', '  if (!root) return null;',
       '  if (val < root.val) root.left = remove(root.left, val);',
       '  else if (val > root.val) root.right = remove(root.right, val);',
       '  else if (!root.left) return root.right;',
       '  else if (!root.right) return root.left;',
       '  else {', '    let succ = root.right;',
       '    while (succ.left) succ = succ.left;',
       '    root.val = succ.val;',
       '    root.right = remove(root.right, succ.val);', '  }',
       '  return root;', '}', '',
       'function inorder(root, out) {', '  if (!root) return;',
       '  inorder(root.left, out);', '  out.push(root.val);', '  inorder(root.right, out);', '}', '',
       'function preorder(root, out) {', '  if (!root) return;',
       '  out.push(root.val);', '  preorder(root.left, out);', '  preorder(root.right, out);', '}', '',
       'function postorder(root, out) {', '  if (!root) return;',
       '  postorder(root.left, out);', '  postorder(root.right, out);', '  out.push(root.val);', '}'],
};
// Code-line hints per BST action (py/js indexes into BST_CODE).
export const BST_LINES = {
  insertLeft: { py: 7, js: 9 }, insertRight: { py: 9, js: 11 }, insertEqual: { py: 11, js: 13 },
  insertDone: { py: 6, js: 8 }, insertDuplicate: { py: 11, js: 13 },
  search: { py: 14, js: 17 }, searchDone: { py: 16, js: 19 },
  deleteLeft: { py: 20, js: 24 }, deleteRight: { py: 21, js: 25 }, deleteEqual: { py: 22, js: 26 },
  deleteDone: { py: 29, js: 34 }, deleteSuccessor: { py: 27, js: 31 }, deleteChild: { py: 22, js: 26 },
  inorder: { py: 34, js: 40 }, preorder: { py: 39, js: 46 }, postorder: { py: 47, js: 55 },
};

/* ---------------- Graphs: BFS / DFS ---------------- */
// Weighted undirected graph. Edge: [a, b, weight]. BFS/DFS ignore weights.
export const GRAPH = {
  nodes: [
    { id: 'A', x: 90, y: 80 }, { id: 'B', x: 250, y: 55 }, { id: 'C', x: 420, y: 80 },
    { id: 'D', x: 560, y: 150 }, { id: 'E', x: 160, y: 215 }, { id: 'F', x: 340, y: 205 },
    { id: 'G', x: 510, y: 300 }, { id: 'H', x: 250, y: 340 },
  ],
  // Weights roughly track on-screen distance, so A*'s straight-line
  // heuristic actually prunes nodes instead of degenerating to Dijkstra.
  edges: [['A', 'B', 3], ['A', 'E', 3], ['B', 'C', 3], ['B', 'F', 4], ['C', 'D', 3], ['C', 'F', 3],
          ['D', 'G', 3], ['E', 'F', 4], ['E', 'H', 3], ['F', 'G', 4], ['F', 'H', 3], ['G', 'H', 5]],
};
export const MAX_GRAPH_NODES = 12;
export const cloneGraph = (g) => ({
  nodes: g.nodes.map(n => ({ ...n })),
  edges: g.edges.map(e => [...e]),
});
export const defaultGraph = () => cloneGraph(GRAPH);

export const adjacency = (graph = GRAPH) => {
  const sets = Object.fromEntries(graph.nodes.map(n => [n.id, new Set()]));
  for (const [a, b] of graph.edges) if (sets[a] && sets[b] && a !== b) { sets[a].add(b); sets[b].add(a); }
  return Object.fromEntries(Object.entries(sets).map(([k, v]) => [k, [...v].sort()]));
};
// id -> [{to, w}] sorted by neighbour id, for Dijkstra / A*.
export const weightedAdjacency = (graph = GRAPH) => {
  const best = Object.fromEntries(graph.nodes.map(n => [n.id, new Map()]));
  for (const [a, b, w] of graph.edges) if (best[a] && best[b] && a !== b) {
    // Duplicate edges collapse to the cheapest weight per neighbour.
    if (!best[a].has(b) || w < best[a].get(b)) best[a].set(b, w);
    if (!best[b].has(a) || w < best[b].get(a)) best[b].set(a, w);
  }
  return Object.fromEntries(Object.entries(best).map(([k, m]) => [
    k, [...m.entries()].map(([to, w]) => ({ to, w })).sort((x, y) => x.to.localeCompare(y.to)),
  ]));
};

/* ---- Graph builder helpers (pure; UI owns the live copy) ---- */
export function nextNodeId(graph) {
  const used = new Set(graph.nodes.map(n => n.id));
  for (let c = 65; c < 65 + 26; c++) {
    const id = String.fromCharCode(c);
    if (!used.has(id)) return id;
  }
  return null;
}
export function addGraphNode(graph, x, y) {
  if (graph.nodes.length >= MAX_GRAPH_NODES) return { graph, id: null, full: true };
  const id = nextNodeId(graph);
  if (!id) return { graph, id: null, full: true };
  const cx = Number.isFinite(x) ? x : 325; // NaN coords land in the middle
  const cy = Number.isFinite(y) ? y : 210;
  const next = cloneGraph(graph);
  next.nodes.push({ id, x: Math.round(Math.max(34, Math.min(616, cx))), y: Math.round(Math.max(34, Math.min(386, cy))) });
  return { graph: next, id, full: false };
}
export function addGraphEdge(graph, a, b, w) {
  const next = cloneGraph(graph);
  const weight = Math.max(1, Math.min(99, Math.round(Number(w)) || 1));
  const ids = new Set(graph.nodes.map(n => n.id));
  if (a === b || !ids.has(a) || !ids.has(b)) {
    return { graph: next, added: false, updated: false, weight };
  }
  const hit = next.edges.find(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a));
  if (hit) { hit[2] = weight; return { graph: next, added: false, updated: true, weight }; }
  next.edges.push([a, b, weight]);
  return { graph: next, added: true, updated: false, weight };
}
export function removeGraphNode(graph, id) {
  return {
    nodes: graph.nodes.filter(n => n.id !== id).map(n => ({ ...n })),
    edges: graph.edges.filter(e => e[0] !== id && e[1] !== id).map(e => [...e]),
  };
}
export function removeGraphEdge(graph, a, b) {
  const next = cloneGraph(graph);
  next.edges = next.edges.filter(e => !((e[0] === a && e[1] === b) || (e[0] === b && e[1] === a)));
  return next;
}

export const GRAPH_META = {
  bfs: { name: 'Breadth-First Search', best: 'O(V+E)', avg: 'O(V+E)', worst: 'O(V+E)', space: 'O(V)',
    desc: { en: 'Explore level by level with a queue: every neighbour of the current node before going deeper. Finds shortest paths in unweighted graphs.',
            tl: 'Mag-explore level by level gamit ang queue: lahat ng kapitbahay ng current node bago lumalim. Nakakahanap ito ng shortest path sa unweighted graph.' },
    code: { py: ['from collections import deque', 'def bfs(graph, start):', '    seen = {start}', '    q = deque([start])', '    while q:', '        node = q.popleft()', '        print(node)', '        for nb in graph[node]:', '            if nb not in seen:', '                seen.add(nb)', '                q.append(nb)'],
            js: ['function bfs(graph, start) {', '  const seen = new Set([start]);', '  const q = [start];', '  let head = 0; // dequeue by index: O(1), no shift()', '  while (head < q.length) {', '    const node = q[head++];', '    console.log(node);', '    for (const nb of graph[node])', '      if (!seen.has(nb)) {', '        seen.add(nb);', '        q.push(nb);', '      }', '  }', '}'] } },
  dfs: { name: 'Depth-First Search', best: 'O(V+E)', avg: 'O(V+E)', worst: 'O(V+E)', space: 'O(V)',
    desc: { en: 'Dive down one path as far as it goes with a stack, then backtrack. Great for mazes, cycles, and exploring everything reachable.',
            tl: 'Sumisid sa isang path hanggang dulo gamit ang stack, tapos mag-backtrack. Magaling ito sa maze, cycles, at pag-explore ng lahat ng mararating.' },
    code: { py: ['def dfs(graph, start):', '    seen = set()', '    stack = [start]', '    while stack:', '        node = stack.pop()', '        if node in seen: continue', '        seen.add(node)', '        print(node)', '        for nb in reversed(graph[node]):', '            if nb not in seen:', '                stack.append(nb)'],
            js: ['function dfs(graph, start) {', '  const seen = new Set();', '  const stack = [start];', '  while (stack.length) {', '    const node = stack.pop();', '    if (seen.has(node)) continue;', '    seen.add(node);', '    console.log(node);', '    for (const nb of [...graph[node]].reverse())', '      if (!seen.has(nb))', '        stack.push(nb);', '  }', '}'] } },
  dijkstra: { name: 'Dijkstra', best: 'O(E log V)', avg: 'O(E log V)', worst: 'O(E log V)', space: 'O(V)',
    desc: { en: 'Shortest paths on a weighted graph: always settle the closest unsettled node next, then relax its edges. A priority queue keeps the cheapest frontier node on top.',
            tl: 'Shortest path sa weighted graph: laging i-settle ang pinakamalapit na hindi pa settled na node, tapos i-relax ang mga edge niya. Priority queue ang nagpapanatili ng pinakamurang frontier node sa ibabaw.' },
    code: { py: ['import heapq', 'def dijkstra(graph, start):', '    dist = {start: 0}', '    pq = [(0, start)]', '    while pq:', '        d, node = heapq.heappop(pq)', '        if d > dist.get(node, 1e9): continue', '        for nb, w in graph[node]:', '            nd = d + w', '            if nd < dist.get(nb, 1e9):', '                dist[nb] = nd', '                heapq.heappush(pq, (nd, nb))', '    return dist'],
            js: ['function pushMin(pq, item) { // binary min-heap by item[0]', '  pq.push(item);', '  let i = pq.length - 1;', '  while (i > 0) {', '    const p = (i - 1) >> 1;', '    if (pq[p][0] <= pq[i][0]) break;', '    [pq[p], pq[i]] = [pq[i], pq[p]]; i = p;', '  }', '}', 'function popMin(pq) {', '  const top = pq[0], last = pq.pop();', '  if (pq.length) {', '    pq[0] = last;', '    let i = 0;', '    for (;;) {', '      let c = 2 * i + 1;', '      if (c + 1 < pq.length && pq[c + 1][0] < pq[c][0]) c++;', '      if (c >= pq.length || pq[c][0] >= pq[i][0]) break;', '      [pq[i], pq[c]] = [pq[c], pq[i]]; i = c;', '    }', '  }', '  return top;', '}', '', 'function dijkstra(graph, start) {', '  const dist = { [start]: 0 };', '  const pq = [[0, start]]; // priority queue', '  while (pq.length) {', '    const [d, node] = popMin(pq);', '    if (d > (dist[node] ?? Infinity)) continue;', '    for (const [nb, w] of graph[node]) {', '      const nd = d + w;', '      if (nd < (dist[nb] ?? Infinity)) {', '        dist[nb] = nd;', '        pushMin(pq, [nd, nb]);', '      }', '    }', '  }', '  return dist;', '}'] } },
  astar: { name: 'A* Search', best: 'O(E)', avg: 'O(E log V)', worst: 'O(E log V)', space: 'O(V)',
    desc: { en: 'Dijkstra with a sense of direction: rank frontier nodes by f = g + h, where g is the cost so far and h estimates the rest (straight-line distance to the goal). Same shortest path, usually far fewer nodes settled.',
            tl: 'Dijkstra na may sense of direction: i-rank ang frontier nodes gamit ang f = g + h, kung saan ang g ay gastos so far at ang h ay tantiya ng natitira (straight-line distance papunta sa goal). Parehong shortest path, kadalasang mas kaunting nodes ang kailangang i-settle.' },
    code: { py: ['import heapq', 'def astar(graph, start, goal, h):', '    g = {start: 0}', '    pq = [(h(start), start)]  # f = g + h', '    while pq:', '        f, node = heapq.heappop(pq)', '        if node == goal: return g[node]', '        for nb, w in graph[node]:', '            ng = g[node] + w', '            if ng < g.get(nb, 1e9):', '                g[nb] = ng', '                heapq.heappush(pq, (ng + h(nb), nb))', '    return -1  # unreachable'],
            js: ['function pushMin(pq, item) { // binary min-heap by item[0]', '  pq.push(item);', '  let i = pq.length - 1;', '  while (i > 0) {', '    const p = (i - 1) >> 1;', '    if (pq[p][0] <= pq[i][0]) break;', '    [pq[p], pq[i]] = [pq[i], pq[p]]; i = p;', '  }', '}', 'function popMin(pq) {', '  const top = pq[0], last = pq.pop();', '  if (pq.length) {', '    pq[0] = last;', '    let i = 0;', '    for (;;) {', '      let c = 2 * i + 1;', '      if (c + 1 < pq.length && pq[c + 1][0] < pq[c][0]) c++;', '      if (c >= pq.length || pq[c][0] >= pq[i][0]) break;', '      [pq[i], pq[c]] = [pq[c], pq[i]]; i = c;', '    }', '  }', '  return top;', '}', '', 'function astar(graph, start, goal, h) {', '  const g = { [start]: 0 };', '  const pq = [[h(start), start]]; // f = g + h', '  while (pq.length) {', '    const [f, node] = popMin(pq);', '    if (node === goal) return g[node];', '    for (const [nb, w] of graph[node]) {', '      const ng = g[node] + w;', '      if (ng < (g[nb] ?? Infinity)) {', '        g[nb] = ng;', '        pushMin(pq, [ng + h(nb), nb]);', '      }', '    }', '  }', '  return -1; // unreachable', '}'] } },
};

const gsnap = (o) => ({ current: null, from: null, visited: [], frontier: [], seen: [], kind: 'info',
  line: { py: 0, js: 0 }, msg: { en: '', tl: '' }, cmp: 0, swp: 0, ...o });

export function bfsSteps(start = 'A', graph = GRAPH) {
  const adj = adjacency(graph), steps = [];
  if (!adj[start]) start = graph.nodes[0]?.id;
  if (!start) return [gsnap({ kind: 'done', msg: { en: 'The graph is empty — add a node to start.', tl: 'Walang laman ang graph — magdagdag ng node para magsimula.' } })];
  const seen = new Set([start]), visited = [], q = [start];
  steps.push(gsnap({ frontier: [...q], seen: [...seen], line: { py: 3, js: 2 },
    msg: { en: `Start at ${start}. It goes into the queue first — first in, first out.`, tl: `Simula sa ${start}. Siya ang unang papasok sa queue — first in, first out.` } }));
  while (q.length) {
    const node = q.shift();
    visited.push(node);
    const fresh = adj[node].filter(nb => !seen.has(nb));
    for (const nb of fresh) { seen.add(nb); q.push(nb); }
    steps.push(gsnap({ current: node, visited: [...visited], frontier: [...q], seen: [...seen], kind: 'visit', cmp: visited.length,
      line: fresh.length ? { py: 10, js: 10 } : { py: 5, js: 5 },
      msg: fresh.length
        ? { en: `Visit ${node}. Enqueue its unseen neighbours: ${fresh.join(', ')}. Queue: [${q.join(', ')}].`, tl: `Bisitahin si ${node}. I-enqueue ang hindi pa nakikitang kapitbahay: ${fresh.join(', ')}. Queue: [${q.join(', ')}].` }
        : { en: `Visit ${node}. No new neighbours — the queue decides who is next.`, tl: `Bisitahin si ${node}. Walang bagong kapitbahay — ang queue ang magsasabi kung sino ang susunod.` } }));
  }
  const unvisited = graph.nodes.map(n => n.id).filter(id => !seen.has(id));
  steps.push(gsnap({ visited: [...visited], seen: [...seen], kind: 'done', cmp: visited.length, line: { py: 4, js: 4 },
    msg: { en: `Queue empty. BFS order: ${visited.join(' → ')}.${unvisited.length ? ` Not reachable from ${start}: ${unvisited.join(', ')} — BFS only visits the connected part.` : ''}`,
           tl: `Walang laman ang queue. BFS order: ${visited.join(' → ')}.${unvisited.length ? ` Hindi mararating mula ${start}: ${unvisited.join(', ')} — ang konektadong bahagi lang ang binibisita ng BFS.` : ''}` } }));
  return steps;
}

export function dfsSteps(start = 'A', graph = GRAPH) {
  const adj = adjacency(graph), steps = [];
  if (!adj[start]) start = graph.nodes[0]?.id;
  if (!start) return [gsnap({ kind: 'done', msg: { en: 'The graph is empty — add a node to start.', tl: 'Walang laman ang graph — magdagdag ng node para magsimula.' } })];
  const seen = new Set(), visited = [], stack = [start];
  steps.push(gsnap({ frontier: [...stack], line: { py: 2, js: 2 },
    msg: { en: `Start at ${start}. Push it on the stack — last in, first out, so we dive deep.`, tl: `Simula sa ${start}. I-push sa stack — last in, first out, kaya sisid tayo nang malalim.` } }));
  while (stack.length) {
    const node = stack.pop();
    if (seen.has(node)) {
      steps.push(gsnap({ current: node, visited: [...visited], frontier: [...stack], seen: [...seen], cmp: visited.length, line: { py: 5, js: 5 },
        msg: { en: `Pop ${node}, but it was already visited — skip it.`, tl: `I-pop si ${node}, pero nabisita na siya — laktawan.` } }));
      continue;
    }
    seen.add(node); visited.push(node);
    const fresh = adj[node].filter(nb => !seen.has(nb));
    for (const nb of [...fresh].reverse()) stack.push(nb);
    steps.push(gsnap({ current: node, visited: [...visited], frontier: [...stack], seen: [...seen], kind: 'visit', cmp: visited.length,
      line: fresh.length ? { py: 10, js: 10 } : { py: 4, js: 4 },
      msg: fresh.length
        ? { en: `Visit ${node}. Push unseen neighbours ${fresh.join(', ')} — ${fresh[0]} is on top, so we dive there next.`, tl: `Bisitahin si ${node}. I-push ang hindi pa nakikita: ${fresh.join(', ')} — si ${fresh[0]} ang nasa ibabaw, kaya doon tayo sisid.` }
        : { en: `Visit ${node}. Dead end — backtrack to whatever is on top of the stack.`, tl: `Bisitahin si ${node}. Dead end — mag-backtrack sa nasa ibabaw ng stack.` } }));
  }
  const unvisited = graph.nodes.map(n => n.id).filter(id => !seen.has(id));
  steps.push(gsnap({ visited: [...visited], seen: [...seen], kind: 'done', cmp: visited.length, line: { py: 3, js: 3 },
    msg: { en: `Stack empty. DFS order: ${visited.join(' → ')}.${unvisited.length ? ` Not reachable from ${start}: ${unvisited.join(', ')} — DFS only visits the connected part.` : ''}`,
           tl: `Walang laman ang stack. DFS order: ${visited.join(' → ')}.${unvisited.length ? ` Hindi mararating mula ${start}: ${unvisited.join(', ')} — ang konektadong bahagi lang ang binibisita ng DFS.` : ''}` } }));
  return steps;
}
export const GRAPHERS = { bfs: bfsSteps, dfs: dfsSteps, dijkstra: dijkstraSteps, astar: astarSteps };

/* ---------------- Graphs: Dijkstra / A* ---------------- */
// h = straight-line distance to the goal, scaled by the cheapest
// weight-per-pixel edge in the graph. That scale keeps h admissible
// (never overestimates) for ANY user-built graph, so A* stays optimal.
export function astarHeuristic(graph, dest) {
  const pos = Object.fromEntries(graph.nodes.map(n => [n.id, n]));
  const goal = pos[dest];
  const h = {};
  if (!goal) return { scale: 0, h };
  let scale = Infinity;
  for (const [a, b, w] of graph.edges) {
    if (!pos[a] || !pos[b]) continue;
    const d = Math.hypot(pos[a].x - pos[b].x, pos[a].y - pos[b].y);
    if (d > 0) scale = Math.min(scale, w / d);
  }
  if (!Number.isFinite(scale)) scale = 0;
  for (const n of graph.nodes) {
    const raw = scale * Math.hypot(n.x - goal.x, n.y - goal.y);
    h[n.id] = Math.floor(raw * 10) / 10; // floor: rounding up could overestimate
  }
  return { scale, h };
}

const fmtDist = (d) => (d === null || d === undefined || !Number.isFinite(d) ? '∞' : String(Math.round(d * 10) / 10));

function weightedSteps(start, dest, graph, useH) {
  const adj = weightedAdjacency(graph);
  const ids = graph.nodes.map(n => n.id);
  if (!ids.length) return [gsnap({ kind: 'done', dist: {}, path: [], msg: { en: 'The graph is empty — add a node to start.', tl: 'Walang laman ang graph — magdagdag ng node para magsimula.' } })];
  if (!adj[start]) start = ids[0];
  if (!adj[dest]) dest = ids[ids.length - 1];
  const { h } = useH ? astarHeuristic(graph, dest) : { h: Object.fromEntries(ids.map(id => [id, 0])) };
  const name = useH ? 'A*' : 'Dijkstra';
  const L = useH
    ? { init: { py: 3, js: 26 }, settle: { py: 5, js: 28 }, improve: { py: 10, js: 33 }, noImprove: { py: 9, js: 32 }, done: { py: 6, js: 29 }, noPath: { py: 12, js: 38 } }
    : { init: { py: 3, js: 26 }, settle: { py: 5, js: 28 }, improve: { py: 10, js: 33 }, noImprove: { py: 9, js: 32 }, done: { py: 12, js: 38 }, noPath: { py: 12, js: 38 } };
  const dist = Object.fromEntries(ids.map(id => [id, Infinity]));
  const prev = {};
  const settled = [], settledSet = new Set();
  dist[start] = 0;
  let relaxations = 0;
  const key = (id) => dist[id] + (useH ? h[id] : 0);
  const frontierIds = () => ids.filter(id => !settledSet.has(id) && Number.isFinite(dist[id]))
    .sort((a, b) => key(a) - key(b) || a.localeCompare(b));
  const snapDist = () => Object.fromEntries(ids.map(id => [id, Number.isFinite(dist[id]) ? dist[id] : null]));
  const snapScores = () => Object.fromEntries(ids.filter(id => Number.isFinite(dist[id]))
    .map(id => [id, { g: dist[id], h: h[id], f: Math.round((dist[id] + h[id]) * 10) / 10 }]));
  const base = (o) => gsnap({ dist: snapDist(), scores: useH ? snapScores() : null, path: [],
    dest, visited: [...settled], frontier: frontierIds(), cmp: relaxations, swp: settled.length, ...o });
  const steps = [];
  steps.push(base({ frontier: [start], line: L.init,
    msg: useH
      ? { en: `${name}: from ${start} to ${dest}. Rank the frontier by f = g + h — cost so far plus straight-line estimate to ${dest}. h(${start}) = ${fmtDist(h[start])}.`,
          tl: `${name}: mula ${start} papuntang ${dest}. I-rank ang frontier gamit ang f = g + h — gastos so far plus straight-line estimate papuntang ${dest}. h(${start}) = ${fmtDist(h[start])}.` }
      : { en: `${name}: from ${start} to ${dest}. ${start} starts at distance 0; everything else is ∞ until an edge reaches it.`,
          tl: `${name}: mula ${start} papuntang ${dest}. Si ${start} ay distance 0; ∞ ang iba hanggang may edge na umabot sa kanila.` } }));
  while (settledSet.size < ids.length) {
    const front = frontierIds();
    if (!front.length) break;
    const node = front[0];
    settled.push(node); settledSet.add(node);
    steps.push(base({ current: node, kind: 'visit', line: L.settle,
      msg: useH
        ? { en: `Settle ${node}: smallest f on the frontier (g = ${dist[node]}, h = ${fmtDist(h[node])}, f = ${fmtDist(key(node))}).`,
            tl: `I-settle si ${node}: pinakamaliit na f sa frontier (g = ${dist[node]}, h = ${fmtDist(h[node])}, f = ${fmtDist(key(node))}).` }
        : { en: `Settle ${node}: closest unsettled node at distance ${dist[node]} — that distance is now final.`,
            tl: `I-settle si ${node}: pinakamalapit na hindi pa settled, distance ${dist[node]} — final na ang distance na iyan.` } }));
    if (node === dest) break;
    for (const { to, w } of adj[node]) {
      if (settledSet.has(to)) continue;
      relaxations++;
      const nd = dist[node] + w;
      if (nd < dist[to]) {
        const old = dist[to];
        dist[to] = nd; prev[to] = node;
        steps.push(base({ current: node, edge: [node, to], kind: 'relax', line: L.improve,
          msg: { en: `Relax ${node}–${to} (weight ${w}): ${dist[node]} + ${w} = ${nd} beats ${fmtDist(old)} — ${to} is now ${nd} via ${node}.`,
                 tl: `I-relax ang ${node}–${to} (weight ${w}): ${dist[node]} + ${w} = ${nd}, mas mura kaysa ${fmtDist(old)} — si ${to} ay ${nd} na via ${node}.` } }));
      } else {
        steps.push(base({ current: node, edge: [node, to], line: L.noImprove,
          msg: { en: `Relax ${node}–${to} (weight ${w}): ${dist[node]} + ${w} = ${nd} does not beat ${fmtDist(dist[to])} — keep the old route to ${to}.`,
                 tl: `I-relax ang ${node}–${to} (weight ${w}): ${dist[node]} + ${w} = ${nd}, hindi mas mura kaysa ${fmtDist(dist[to])} — panatilihin ang dating ruta kay ${to}.` } }));
      }
    }
  }
  // The search stops when dest settles, but the final Distances row
  // must show true final distances — finish Dijkstra silently for it.
  const fullDist = { ...dist };
  {
    const doneSet = new Set(settled);
    for (;;) {
      let node = null;
      for (const id of ids) {
        if (!doneSet.has(id) && Number.isFinite(fullDist[id])
            && (node === null || fullDist[id] < fullDist[node])) node = id;
      }
      if (node === null) break;
      doneSet.add(node);
      for (const { to, w } of adj[node]) {
        if (fullDist[node] + w < fullDist[to]) fullDist[to] = fullDist[node] + w;
      }
    }
  }
  const reachable = Number.isFinite(dist[dest]);
  const path = [];
  if (reachable) {
    let cur = dest;
    while (cur !== undefined) { path.unshift(cur); if (cur === start) break; cur = prev[cur]; }
  }
  steps.push(base({ current: reachable ? dest : null, kind: 'done', path,
    line: reachable ? L.done : L.noPath, frontier: [],
    dist: Object.fromEntries(ids.map(id => [id, Number.isFinite(fullDist[id]) ? fullDist[id] : null])),
    scores: useH ? Object.fromEntries(ids.filter(id => Number.isFinite(fullDist[id]))
      .map(id => [id, { g: fullDist[id], h: h[id], f: Math.round((fullDist[id] + h[id]) * 10) / 10 }])) : null,
    msg: reachable
      ? { en: `Shortest path ${start} → ${dest}: ${path.join(' → ')} with total cost ${dist[dest]}. Settled ${settled.length} of ${ids.length} nodes; the Distances row now shows final distances to every reachable node.`,
          tl: `Shortest path ${start} → ${dest}: ${path.join(' → ')} na may kabuuang cost ${dist[dest]}. Na-settle ang ${settled.length} sa ${ids.length} nodes; final distances na sa bawat mararating na node ang nasa Distances row.` }
      : { en: `No path from ${start} to ${dest} — the frontier ran dry. Connect the graph and try again.`,
          tl: `Walang path mula ${start} papuntang ${dest} — naubos ang frontier. Ikonekta ang graph at subukan ulit.` } }));
  return steps;
}

export function dijkstraSteps(start = 'A', dest = 'G', graph = GRAPH) {
  return weightedSteps(start, dest, graph, false);
}
export function astarSteps(start = 'A', dest = 'G', graph = GRAPH) {
  return weightedSteps(start, dest, graph, true);
}
// Convenience for tests / callers that only need the answer.
export function shortestPath(start, dest, graph = GRAPH, useH = false) {
  const ids = new Set(graph.nodes.map(n => n.id));
  if (!ids.has(start) || !ids.has(dest)) return { path: [], cost: null, settled: [] };
  const steps = weightedSteps(start, dest, graph, useH);
  const last = steps[steps.length - 1];
  return { path: last.path, cost: last.path.length ? last.dist[dest] : null, settled: last.visited };
}
