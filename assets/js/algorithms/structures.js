// Array / hash table / binary heap logic. Pure / DOM-free so it can be
// unit-tested in Node. Ops return the new state plus the highlight path
// the UI animates (frames), mirroring the BST pattern in trees-graphs.js.

/* ---------------- Array ---------------- */
// Insert/delete report which indices shift, so the UI can walk them.
export function arrayInsert(arr, index, val) {
  const i = Math.max(0, Math.min(index, arr.length));
  const shifted = [];
  for (let k = arr.length - 1; k >= i; k--) shifted.push(k);
  const next = [...arr];
  next.splice(i, 0, val);
  return { arr: next, index: i, shifted };
}
export function arrayDelete(arr, index) {
  if (index < 0 || index >= arr.length) return { arr: [...arr], deleted: null, shifted: [] };
  const next = [...arr];
  const [deleted] = next.splice(index, 1);
  const shifted = [];
  for (let k = index + 1; k < arr.length; k++) shifted.push(k);
  return { arr: next, deleted, shifted };
}
export function arraySearch(arr, val) {
  const path = [];
  for (let i = 0; i < arr.length; i++) {
    path.push(i);
    if (arr[i] === val) return { path, index: i };
  }
  return { path, index: -1 };
}

export const ARRAY_CODE = {
  py: ['a = [7, 19, 42]', 'x = a[1]          # access: O(1)', 'a.append(99)      # append: O(1) amortized', 'a.insert(1, 99)   # insert: shift right, O(n)', 'a.pop(1)          # delete: shift left, O(n)', 'i = a.index(42) if 42 in a else -1  # search: walk, O(n)'],
  js: ['const a = [7, 19, 42];', 'const x = a[1];        // access: O(1)', 'a.push(99);            // append: O(1) amortized', 'a.splice(1, 0, 99);    // insert: shift right, O(n)', 'a.splice(1, 1);        // delete: shift left, O(n)', 'const i = a.indexOf(42); // search: walk, O(n), -1 if absent'],
};
export const ARRAY_LINES = {
  access: { py: 1, js: 1 }, append: { py: 2, js: 2 }, insert: { py: 3, js: 3 },
  delete: { py: 4, js: 4 }, search: { py: 5, js: 5 },
};

/* ---------------- Hash table (separate chaining) ---------------- */
export const HASH_SIZE = 7;
export const hashKey = (key, size = HASH_SIZE) => ((key % size) + size) % size;
export const emptyBuckets = (size = HASH_SIZE) => Array.from({ length: size }, () => []);
const cloneBuckets = (b) => b.map(chain => [...chain]);

export function hashInsert(buckets, key) {
  const bucket = hashKey(key, buckets.length);
  const chain = buckets[bucket];
  const at = chain.indexOf(key);
  const next = cloneBuckets(buckets);
  if (at === -1) next[bucket].push(key);
  return { buckets: next, bucket, at, inserted: at === -1, probes: at === -1 ? chain.length : at + 1 };
}
export function hashSearch(buckets, key) {
  const bucket = hashKey(key, buckets.length);
  const chain = buckets[bucket];
  const at = chain.indexOf(key);
  return { bucket, at, found: at !== -1, probes: at === -1 ? chain.length : at + 1 };
}
export function hashDelete(buckets, key) {
  const bucket = hashKey(key, buckets.length);
  const at = buckets[bucket].indexOf(key);
  const next = cloneBuckets(buckets);
  if (at !== -1) next[bucket].splice(at, 1);
  return { buckets: next, bucket, at, deleted: at !== -1 };
}
export function buildHash(keys, size = HASH_SIZE) {
  let buckets = emptyBuckets(size);
  for (const k of keys) buckets = hashInsert(buckets, k).buckets;
  return buckets;
}

export const HASH_CODE = {
  py: ['table = [[] for _ in range(7)]  # 7 empty buckets', 'def h(key): return ((key % 7) + 7) % 7', '',
       'def insert(table, key):', '    bucket = table[h(key)]', '    if key not in bucket:',
       '        bucket.append(key)  # chain it', '',
       'def search(table, key):', '    return key in table[h(key)]', '',
       'def delete(table, key):', '    bucket = table[h(key)]',
       '    if key in bucket: bucket.remove(key)'],
  js: ['const table = Array.from({ length: 7 }, () => []);', 'const h = (key) => ((key % 7) + 7) % 7;', '',
       'function insert(table, key) {', '  const bucket = table[h(key)];',
       '  if (!bucket.includes(key))', '    bucket.push(key); // chain it', '}',
       'function search(table, key) {', '  return table[h(key)].includes(key);', '}',
       'function remove(table, key) {', '  const bucket = table[h(key)];',
       '  const i = bucket.indexOf(key);', '  if (i !== -1) bucket.splice(i, 1);', '}'],
};
export const HASH_LINES = {
  hash: { py: 1, js: 1 }, insert: { py: 6, js: 6 }, search: { py: 9, js: 9 }, delete: { py: 13, js: 14 },
  // Chain-walk frames highlight the membership check of the running op.
  walk: { hashInsert: { py: 5, js: 5 }, hashSearch: { py: 9, js: 9 }, hashDelete: { py: 13, js: 13 } },
};

/* ---------------- Binary heap / priority queue (max-heap) ---------------- */
// Array-backed: children of i live at 2i+1 and 2i+2, parent at (i-1)//2.
// Ops return swap pairs in order so the UI can animate each exchange.
export const heapParent = (i) => (i - 1) >> 1;
export function isMaxHeap(a) {
  for (let i = 1; i < a.length; i++) if (a[heapParent(i)] < a[i]) return false;
  return true;
}
export function heapInsert(heap, val) {
  const next = [...heap, val];
  const swaps = [];
  let i = next.length - 1;
  while (i > 0 && next[heapParent(i)] < next[i]) {
    const p = heapParent(i);
    [next[p], next[i]] = [next[i], next[p]];
    swaps.push([p, i]);
    i = p;
  }
  return { heap: next, swaps, index: i };
}
export function heapPeek(heap) { return heap.length ? heap[0] : null; }
export function heapExtractMax(heap) {
  if (!heap.length) return { heap: [], max: null, swaps: [], moved: null };
  const max = heap[0];
  const next = [...heap];
  const moved = next.pop();
  const swaps = [];
  if (next.length) {
    next[0] = moved;
    let i = 0;
    for (;;) {
      let child = 2 * i + 1;
      if (child >= next.length) break;
      if (child + 1 < next.length && next[child + 1] > next[child]) child++;
      if (next[child] <= next[i]) break;
      [next[i], next[child]] = [next[child], next[i]];
      swaps.push([i, child]);
      i = child;
    }
  }
  return { heap: next, max, swaps, moved: next.length || heap.length > 1 ? moved : null };
}
// Replay helper for animation: apply the first k swaps to a starting array.
export function applySwaps(arr, swaps, k) {
  const next = [...arr];
  for (let s = 0; s < Math.min(k, swaps.length); s++) {
    const [i, j] = swaps[s];
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export const HEAP_CODE = {
  py: ['def insert(heap, val):', '    heap.append(val)', '    i = len(heap) - 1',
       '    while i > 0 and heap[(i-1)//2] < heap[i]:', '        p = (i - 1) // 2',
       '        heap[p], heap[i] = heap[i], heap[p]', '        i = p', '',
       'def peek(heap):', '    return heap[0] if heap else None', '',
       'def sift_down(heap, i):', '    while True:', '        child = 2 * i + 1',
       '        if child + 1 < len(heap) and heap[child + 1] > heap[child]: child += 1',
       '        if child >= len(heap) or heap[child] <= heap[i]: break',
       '        heap[i], heap[child] = heap[child], heap[i]', '        i = child', '',
       'def extract_max(heap):', '    if not heap: return None',
       '    top, last = heap[0], heap.pop()',
       '    if heap: heap[0] = last; sift_down(heap, 0)', '    return top'],
  js: ['function insert(heap, val) {', '  heap.push(val);', '  let i = heap.length - 1;',
       '  while (i > 0 && heap[(i - 1) >> 1] < heap[i]) {', '    const p = (i - 1) >> 1;',
       '    [heap[p], heap[i]] = [heap[i], heap[p]];', '    i = p;', '  }', '}',
       'function peek(heap) {', '  return heap.length ? heap[0] : null;', '}',
       'function siftDown(heap, i) {', '  for (;;) {', '    let child = 2 * i + 1;',
       '    if (child + 1 < heap.length && heap[child + 1] > heap[child]) child++;',
       '    if (child >= heap.length || heap[child] <= heap[i]) break;',
       '    [heap[i], heap[child]] = [heap[child], heap[i]];', '    i = child;', '  }', '}',
       'function extractMax(heap) {', '  if (!heap.length) return null;',
       '  const top = heap[0], last = heap.pop();',
       '  if (heap.length) { heap[0] = last; siftDown(heap, 0); }', '  return top;', '}'],
};
export const HEAP_LINES = {
  insert: { py: 5, js: 5 }, insertDone: { py: 1, js: 1 },
  extract: { py: 21, js: 23 }, sift: { py: 22, js: 24 }, peek: { py: 9, js: 10 },
};
