// Sorting step generators. Each step is a full snapshot so scrubbing is trivial.
// step: {a, hi, sorted, kind, line:{py,js}, msg:{en,tl}, cmp, swp}
const snap = (a, o = {}) => ({ a: [...a], hi: [], sorted: [], kind: 'info', line: { py: 0, js: 0 }, msg: { en: '', tl: '' }, cmp: 0, swp: 0, ...o });

export const SORT_META = {
  bubble: { name: 'Bubble Sort', best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)',
    desc: { en: 'Adjacent pairs are compared and swapped. The largest value bubbles to the end each pass.', tl: 'Pinagkukumpara ang magkatabing pares at nagpapalit kung mali ang ayos. Ang pinakamalaki ay umaakyat sa dulo bawat ikot.' },
    code: { py: ['def bubble_sort(a):', '    n = len(a)', '    for i in range(n):', '        swapped = False', '        for j in range(n - i - 1):', '            if a[j] > a[j + 1]:', '                a[j], a[j+1] = a[j+1], a[j]; swapped = True', '        if not swapped: break  # already sorted', '    return a'],
            js: ['function bubbleSort(a) {', '  const n = a.length;', '  for (let i = 0; i < n; i++) {', '    let swapped = false;', '    for (let j = 0; j < n - i - 1; j++)', '      if (a[j] > a[j + 1]) {', '        [a[j], a[j+1]] = [a[j+1], a[j]]; swapped = true;', '      }', '    if (!swapped) break; // already sorted', '  }', '  return a;', '}'] } },
  selection: { name: 'Selection Sort', best: 'O(n²)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)',
    desc: { en: 'Find the smallest value in the unsorted part and swap it into place, one position at a time.', tl: 'Hanapin ang pinakamaliit sa hindi pa ayos na bahagi at ilagay sa tamang pwesto, isa-isa.' },
    code: { py: ['def selection_sort(a):', '    n = len(a)', '    for i in range(n):', '        m = i', '        for j in range(i + 1, n):', '            if a[j] < a[m]: m = j', '        a[i], a[m] = a[m], a[i]', '    return a'],
            js: ['function selectionSort(a) {', '  const n = a.length;', '  for (let i = 0; i < n; i++) {', '    let m = i;', '    for (let j = i + 1; j < n; j++)', '      if (a[j] < a[m]) m = j;', '    [a[i], a[m]] = [a[m], a[i]];', '  }', '  return a;', '}'] } },
  insertion: { name: 'Insertion Sort', best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)',
    desc: { en: 'Take each value and slide it left into its correct spot, like sorting cards in your hand.', tl: 'Kunin ang bawat value at i-slide pakaliwa sa tamang pwesto, parang nag-aayos ng baraha sa kamay.' },
    code: { py: ['def insertion_sort(a):', '    for i in range(1, len(a)):', '        key = a[i]', '        j = i - 1', '        while j >= 0 and a[j] > key:', '            a[j + 1] = a[j]', '            j -= 1', '        a[j + 1] = key', '    return a'],
            js: ['function insertionSort(a) {', '  for (let i = 1; i < a.length; i++) {', '    const key = a[i];', '    let j = i - 1;', '    while (j >= 0 && a[j] > key) {', '      a[j + 1] = a[j];', '      j--;', '    }', '    a[j + 1] = key;', '  }', '  return a;', '}'] } },
  merge: { name: 'Merge Sort', best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)',
    desc: { en: 'Split the array in half again and again, then merge the pieces back in order.', tl: 'Hatiin ang array nang paulit-ulit, tapos pagsamahin ang mga piraso nang nakaayos.' },
    code: { py: ['def merge_sort(a):', '    if len(a) <= 1: return a', '    mid = len(a) // 2', '    L = merge_sort(a[:mid])', '    R = merge_sort(a[mid:])', '    return merge(L, R)', '', 'def merge(L, R):', '    out, i, j = [], 0, 0', '    while i < len(L) and j < len(R):', '        if L[i] <= R[j]:', '            out.append(L[i]); i += 1', '        else:', '            out.append(R[j]); j += 1', '    return out + L[i:] + R[j:]'],
            js: ['function mergeSort(a) {', '  if (a.length <= 1) return a;', '  const mid = a.length >> 1;', '  const L = mergeSort(a.slice(0, mid));', '  const R = mergeSort(a.slice(mid));', '  return merge(L, R);', '}', 'function merge(L, R) {', '  const out = []; let i = 0, j = 0;', '  while (i < L.length && j < R.length)', '    if (L[i] <= R[j])', '      out.push(L[i++]);', '    else', '      out.push(R[j++]);', '  return [...out, ...L.slice(i), ...R.slice(j)];', '}'] } },
  quick: { name: 'Quick Sort', best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)',
    desc: { en: 'Pick a pivot, move smaller values left and bigger values right, then repeat on each side.', tl: 'Pumili ng pivot, ilipat ang mas maliliit sa kaliwa at mas malalaki sa kanan, tapos ulitin sa bawat panig.' },
    code: { py: ['def quick_sort(a, lo=0, hi=None):', '    if hi is None: hi = len(a) - 1', '    if lo >= hi: return a', '    p = partition(a, lo, hi)', '    quick_sort(a, lo, p - 1)', '    quick_sort(a, p + 1, hi)', '    return a', '', 'def partition(a, lo, hi):', '    pivot = a[hi]', '    i = lo', '    for j in range(lo, hi):', '        if a[j] < pivot:', '            a[i], a[j] = a[j], a[i]; i += 1', '    a[i], a[hi] = a[hi], a[i]', '    return i'],
            js: ['function quickSort(a, lo = 0, hi = a.length - 1) {', '  if (lo >= hi) return a;', '  const p = partition(a, lo, hi);', '  quickSort(a, lo, p - 1);', '  quickSort(a, p + 1, hi);', '  return a;', '}', '', 'function partition(a, lo, hi) {', '  const pivot = a[hi];', '  let i = lo;', '  for (let j = lo; j < hi; j++)', '    if (a[j] < pivot)', '      [a[i], a[j]] = [a[j], a[i]], i++;', '  [a[i], a[hi]] = [a[hi], a[i]];', '  return i;', '}'] } },
  heap: { name: 'Heap Sort', best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)',
    desc: { en: 'Build a max-heap (every parent bigger than its children), then repeatedly move the root — the maximum — to the end and re-heapify what is left.', tl: 'Bumuo ng max-heap (bawat magulang ay mas malaki sa mga anak), tapos paulit-ulit na ilipat ang root — ang pinakamalaki — sa dulo at ayusin ulit ang heap.' },
    code: { py: ['def heap_sort(a):', '    n = len(a)', '    for i in range(n // 2 - 1, -1, -1):', '        sift_down(a, n, i)   # build max-heap', '    for end in range(n - 1, 0, -1):', '        a[0], a[end] = a[end], a[0]', '        sift_down(a, end, 0)', '    return a', '', 'def sift_down(a, n, i):', '    while True:', '        child = 2 * i + 1', '        if child + 1 < n and a[child + 1] > a[child]:', '            child += 1', '        if child >= n or a[child] <= a[i]: break', '        a[i], a[child] = a[child], a[i]', '        i = child'],
            js: ['function heapSort(a) {', '  const n = a.length;', '  for (let i = (n >> 1) - 1; i >= 0; i--)', '    siftDown(a, n, i);   // build max-heap', '  for (let end = n - 1; end > 0; end--) {', '    [a[0], a[end]] = [a[end], a[0]];', '    siftDown(a, end, 0);', '  }', '  return a;', '}', 'function siftDown(a, n, i) {', '  for (;;) {', '    let child = 2 * i + 1;', '    if (child + 1 < n && a[child + 1] > a[child])', '      child++;', '    if (child >= n || a[child] <= a[i]) break;', '    [a[i], a[child]] = [a[child], a[i]];', '    i = child;', '  }', '}'] } },
};

const start = (a, name) => snap(a, { msg: { en: `Start: ${name} on [${a.join(', ')}]. Press play or step.`, tl: `Simula: ${name} sa [${a.join(', ')}]. Pindutin ang play o step.` } });
const done = (a, cmp, swp, line = { py: 0, js: 0 }) => snap(a, { kind: 'done', sorted: a.map((_, i) => i), cmp, swp, line, msg: { en: `Sorted. ${cmp} comparisons, ${swp} swaps/moves.`, tl: `Ayos na. ${cmp} comparisons, ${swp} swaps/moves.` } });

function bubble(input) {
  const a = [...input], steps = [start(a, 'Bubble Sort')]; let cmp = 0, swp = 0; const sorted = [];
  for (let i = 0; i < a.length; i++) {
    let swapped = false;
    for (let j = 0; j < a.length - i - 1; j++) {
      cmp++;
      steps.push(snap(a, { hi: [j, j + 1], sorted: [...sorted], kind: 'compare', cmp, swp, line: { py: 5, js: 5 }, msg: { en: `Compare ${a[j]} and ${a[j + 1]}.`, tl: `Ikumpara ang ${a[j]} at ${a[j + 1]}.` } }));
      if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; swp++; swapped = true;
        steps.push(snap(a, { hi: [j, j + 1], sorted: [...sorted], kind: 'swap', cmp, swp, line: { py: 6, js: 6 }, msg: { en: `${a[j + 1]} > ${a[j]}, so swap them.`, tl: `${a[j + 1]} > ${a[j]}, kaya pagpalitin.` } }));
      }
    }
    if (!swapped) {
      // Early exit: a full pass with no swaps means sorted — this is
      // what makes the best case O(n) instead of O(n²).
      if (a.length > 1 && i < a.length - 1) {
        steps.push(snap(a, { sorted: a.map((_, k) => k), cmp, swp, line: { py: 7, js: 8 }, msg: { en: 'No swaps in a full pass — already sorted, so we stop early. That is the O(n) best case.', tl: 'Walang swap sa isang buong pass — naka-sort na, kaya huminto nang maaga. Iyan ang O(n) best case.' } }));
      }
      break;
    }
    sorted.push(a.length - 1 - i);
  }
  steps.push(done(a, cmp, swp, { py: 8, js: 10 })); return steps;
}

function selection(input) {
  const a = [...input], steps = [start(a, 'Selection Sort')]; let cmp = 0, swp = 0; const sorted = [];
  for (let i = 0; i < a.length; i++) {
    let m = i;
    steps.push(snap(a, { hi: [i], sorted: [...sorted], cmp, swp, line: { py: 3, js: 3 }, msg: { en: `Position ${i}: assume ${a[i]} is the smallest so far.`, tl: `Pwesto ${i}: ipagpalagay na ${a[i]} ang pinakamaliit sa ngayon.` } }));
    for (let j = i + 1; j < a.length; j++) {
      cmp++;
      steps.push(snap(a, { hi: [m, j], sorted: [...sorted], kind: 'compare', cmp, swp, line: { py: 5, js: 5 }, msg: { en: `Compare ${a[j]} with current smallest ${a[m]}.`, tl: `Ikumpara ang ${a[j]} sa pinakamaliit ngayon na ${a[m]}.` } }));
      if (a[j] < a[m]) { m = j; steps.push(snap(a, { hi: [m], sorted: [...sorted], cmp, swp, line: { py: 5, js: 5 }, msg: { en: `New smallest: ${a[m]}.`, tl: `Bagong pinakamaliit: ${a[m]}.` } })); }
    }
    if (m !== i) { [a[i], a[m]] = [a[m], a[i]]; swp++;
      steps.push(snap(a, { hi: [i, m], sorted: [...sorted], kind: 'swap', cmp, swp, line: { py: 6, js: 6 }, msg: { en: `Swap ${a[i]} into position ${i}.`, tl: `Ilagay ang ${a[i]} sa pwesto ${i}.` } }));
    }
    sorted.push(i);
  }
  steps.push(done(a, cmp, swp, { py: 7, js: 8 })); return steps;
}

function insertion(input) {
  const a = [...input], steps = [start(a, 'Insertion Sort')]; let cmp = 0, swp = 0;
  for (let i = 1; i < a.length; i++) {
    const key = a[i]; let j = i - 1;
    // The key occupies the "hole" at j+1 in every snapshot, so each
    // frame is a true permutation (never [2, 2] with the key missing).
    const display = () => { const d = [...a]; d[j + 1] = key; return d; };
    const sortedPrefix = [...Array(i).keys()];
    steps.push(snap(display(), { hi: [i], sorted: sortedPrefix, cmp, swp, line: { py: 2, js: 2 }, msg: { en: `Take key = ${key}. Slide it left into the sorted part.`, tl: `Kunin ang key = ${key}. I-slide pakaliwa sa ayos na bahagi.` } }));
    while (j >= 0) {
      cmp++;
      steps.push(snap(display(), { hi: [j, j + 1], sorted: sortedPrefix, cmp, swp, kind: 'compare', line: { py: 4, js: 4 }, msg: { en: `Is ${a[j]} > ${key}?`, tl: `Mas malaki ba ang ${a[j]} sa ${key}?` } }));
      if (a[j] > key) { const shifted = a[j]; a[j + 1] = a[j]; swp++; j--;
        steps.push(snap(display(), { hi: [j + 1, j + 2], sorted: sortedPrefix, cmp, swp, kind: 'swap', line: { py: 5, js: 5 }, msg: { en: `Yes — shift ${shifted} one step right; ${key} slides into the gap.`, tl: `Oo — i-shift ang ${shifted} ng isang pwesto pakanan; dumudulas ang ${key} sa puwang.` } }));
      } else break;
    }
    a[j + 1] = key;
    steps.push(snap(a, { hi: [j + 1], sorted: [...Array(i + 1).keys()], cmp, swp, line: { py: 7, js: 8 }, msg: { en: `Insert ${key} at position ${j + 1}.`, tl: `Ipasok ang ${key} sa pwesto ${j + 1}.` } }));
  }
  steps.push(done(a, cmp, swp, { py: 8, js: 10 })); return steps;
}

function merge(input) {
  const a = [...input], steps = [start(a, 'Merge Sort')]; let cmp = 0, swp = 0;
  // `display` is what snapshots show: merged prefix + remaining L/R +
  // untouched outside segment — always a permutation of the input.
  const display = [...input];
  const sortedSet = new Set();
  const sortedList = () => [...sortedSet].sort((x, y) => x - y);
  function ms(lo, hi) { // inclusive-exclusive
    if (hi - lo <= 1) { if (hi - lo === 1) sortedSet.add(lo); return; }
    const mid = (lo + hi) >> 1;
    steps.push(snap(display, { hi: [...Array(hi - lo).keys()].map(k => lo + k), sorted: sortedList(), cmp, swp, line: { py: 2, js: 2 }, msg: { en: `Split [${display.slice(lo, hi).join(', ')}] into [${display.slice(lo, mid).join(', ')}] and [${display.slice(mid, hi).join(', ')}].`, tl: `Hatiin ang [${display.slice(lo, hi).join(', ')}] sa [${display.slice(lo, mid).join(', ')}] at [${display.slice(mid, hi).join(', ')}].` } }));
    ms(lo, mid); ms(mid, hi);
    const L = a.slice(lo, mid), R = a.slice(mid, hi); let i = 0, j = 0, k = lo;
    for (let x = lo; x < hi; x++) sortedSet.delete(x); // re-earned as the prefix merges
    const showMerge = () => {
      const seg = [...a.slice(lo, k), ...L.slice(i), ...R.slice(j)];
      for (let x = 0; x < seg.length; x++) display[lo + x] = seg[x];
      return [...sortedList(), ...Array.from({ length: k - lo }, (_, x) => lo + x)];
    };
    while (i < L.length && j < R.length) {
      cmp++;
      steps.push(snap(display, { hi: [k], sorted: showMerge(), cmp, swp, kind: 'compare', line: { py: 10, js: 10 }, msg: { en: `Merge: compare ${L[i]} and ${R[j]} — take the smaller.`, tl: `Merge: ikumpara ang ${L[i]} at ${R[j]} — kunin ang mas maliit.` } }));
      const fromL = L[i] <= R[j];
      a[k++] = fromL ? L[i++] : R[j++]; swp++;
      steps.push(snap(display, { hi: [k - 1], sorted: showMerge(), cmp, swp, kind: 'swap', line: fromL ? { py: 11, js: 11 } : { py: 13, js: 13 }, msg: { en: `Placed ${a[k - 1]}.`, tl: `Nailagay ang ${a[k - 1]}.` } }));
      // snap() copied display before showMerge ran for this frame's
      // sorted flags; refresh the frame's array to the post-place state.
      steps[steps.length - 1].a = [...display];
    }
    while (i < L.length) { a[k++] = L[i++]; swp++; }
    while (j < R.length) { a[k++] = R[j++]; swp++; }
    for (let x = lo; x < hi; x++) { display[x] = a[x]; sortedSet.add(x); }
    steps.push(snap(display, { hi: [...Array(hi - lo).keys()].map(x => lo + x), sorted: sortedList(), cmp, swp, line: { py: 14, js: 14 }, msg: { en: `Merged piece is sorted: [${a.slice(lo, hi).join(', ')}].`, tl: `Ayos na ang pinagsamang piraso: [${a.slice(lo, hi).join(', ')}].` } }));
  }
  ms(0, a.length);
  steps.push(done(a, cmp, swp, { py: 5, js: 5 })); return steps;
}

function quick(input) {
  const a = [...input], steps = [start(a, 'Quick Sort')]; let cmp = 0, swp = 0; const sorted = new Set();
  function qs(lo, hi) {
    if (lo > hi) return;
    if (lo === hi) { sorted.add(lo); return; }
    const pivot = a[hi]; let i = lo;
    steps.push(snap(a, { hi: [hi], pivot: hi, sorted: [...sorted], cmp, swp, line: { py: 9, js: 9 }, msg: { en: `Pivot = ${pivot}. Smaller values go left, bigger go right.`, tl: `Pivot = ${pivot}. Mas maliliit sa kaliwa, mas malalaki sa kanan.` } }));
    for (let j = lo; j < hi; j++) {
      cmp++;
      steps.push(snap(a, { hi: [j, hi], pivot: hi, sorted: [...sorted], kind: 'compare', cmp, swp, line: { py: 12, js: 12 }, msg: { en: `Is ${a[j]} < pivot ${pivot}?`, tl: `Mas maliit ba ang ${a[j]} sa pivot ${pivot}?` } }));
      if (a[j] < pivot) {
        if (i !== j) { [a[i], a[j]] = [a[j], a[i]]; swp++;
          steps.push(snap(a, { hi: [i, j], pivot: hi, sorted: [...sorted], kind: 'swap', cmp, swp, line: { py: 13, js: 13 }, msg: { en: `Yes — swap ${a[i]} to the left side.`, tl: `Oo — ilipat ang ${a[i]} sa kaliwang panig.` } }));
        }
        i++;
      }
    }
    [a[i], a[hi]] = [a[hi], a[i]]; if (i !== hi) swp++;
    sorted.add(i);
    steps.push(snap(a, { hi: [i], sorted: [...sorted], kind: 'swap', cmp, swp, line: { py: 14, js: 14 }, msg: { en: `Pivot ${pivot} lands at position ${i} — its final spot.`, tl: `Ang pivot ${pivot} ay nasa pwesto ${i} na — final na pwesto niya.` } }));
    qs(lo, i - 1); qs(i + 1, hi);
  }
  qs(0, a.length - 1);
  steps.push(done(a, cmp, swp, { py: 6, js: 5 })); return steps;
}

function heap(input) {
  const a = [...input], steps = [start(a, 'Heap Sort')]; let cmp = 0, swp = 0; const sorted = [];
  if (a.length <= 1) {
    steps.push(done(a, cmp, swp, { py: 7, js: 8 })); return steps;
  }
  // Compare-then-maybe-swap pairs keep Predict mode honest: a swap step
  // always immediately follows its compare step with the same hi pair.
  function siftDown(n, i) {
    for (;;) {
      let child = 2 * i + 1;
      if (child >= n) return;
      if (child + 1 < n) {
        cmp++;
        steps.push(snap(a, { hi: [child, child + 1], sorted: [...sorted], kind: 'compare', cmp, swp, line: { py: 12, js: 13 }, msg: { en: `Children of ${a[i]}: ${a[child]} and ${a[child + 1]} — the bigger one challenges the parent.`, tl: `Mga anak ni ${a[i]}: ${a[child]} at ${a[child + 1]} — ang mas malaki ang hahamon sa magulang.` } }));
        if (a[child + 1] > a[child]) child++;
      }
      cmp++;
      steps.push(snap(a, { hi: [i, child], sorted: [...sorted], kind: 'compare', cmp, swp, line: { py: 14, js: 15 }, msg: { en: `Is child ${a[child]} bigger than parent ${a[i]}?`, tl: `Mas malaki ba ang anak na ${a[child]} kaysa magulang na ${a[i]}?` } }));
      if (a[child] <= a[i]) return;
      [a[i], a[child]] = [a[child], a[i]]; swp++;
      steps.push(snap(a, { hi: [i, child], sorted: [...sorted], kind: 'swap', cmp, swp, line: { py: 15, js: 16 }, msg: { en: `Yes — swap them so the parent is the biggest of the three.`, tl: `Oo — pagpalitin sila para ang magulang ang pinakamalaki sa tatlo.` } }));
      i = child;
    }
  }
  steps.push(snap(a, { cmp, swp, line: { py: 2, js: 2 }, msg: { en: 'Phase 1: build a max-heap. Sift every parent down until each parent beats its children — then the root is the maximum.', tl: 'Phase 1: bumuo ng max-heap. I-sift down ang bawat magulang hanggang talunin niya ang mga anak — ang root ang magiging pinakamalaki.' } }));
  for (let i = (a.length >> 1) - 1; i >= 0; i--) siftDown(a.length, i);
  steps.push(snap(a, { hi: [0], cmp, swp, line: { py: 4, js: 4 }, msg: { en: `Heap built: root ${a[0]} is the maximum. Phase 2: move it to the end, re-heapify, repeat.`, tl: `Buo na ang heap: ang root na ${a[0]} ang pinakamalaki. Phase 2: ilipat siya sa dulo, ayusin ang heap, ulitin.` } }));
  for (let end = a.length - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]]; swp++; sorted.push(end);
    steps.push(snap(a, { hi: [0, end], sorted: [...sorted], kind: 'swap', cmp, swp, line: { py: 5, js: 5 }, msg: { en: `Maximum ${a[end]} moves to position ${end} — final spot. Now sift the new root down.`, tl: `Ang pinakamalaking ${a[end]} ay lilipat sa pwesto ${end} — final na. I-sift down ang bagong root.` } }));
    siftDown(end, 0);
  }
  steps.push(done(a, cmp, swp, { py: 7, js: 8 })); return steps;
}

export const SORTERS = { bubble, selection, insertion, merge, quick, heap };
