// Searching step generators.
// step: {a, hi, range:[lo,hi], found, kind, line:{py,js}, msg:{en,tl}, cmp, swp:0}
const snap = (a, o = {}) => ({ a: [...a], hi: [], range: null, found: -1, kind: 'info', line: { py: 0, js: 0 }, msg: { en: '', tl: '' }, cmp: 0, swp: 0, ...o });

export const SEARCH_META = {
  linear: { name: 'Linear Search', best: 'O(1)', avg: 'O(n)', worst: 'O(n)', space: 'O(1)',
    desc: { en: 'Check every element one by one until the target is found. Works on any array, sorted or not.', tl: 'Suriin ang bawat element isa-isa hanggang mahanap ang target. Gumagana kahit hindi naka-sort.' },
    code: { py: ['def linear_search(a, target):', '    for i, x in enumerate(a):', '        if x == target:', '            return i', '    return -1'],
            js: ['function linearSearch(a, target) {', '  for (let i = 0; i < a.length; i++)', '    if (a[i] === target)', '      return i;', '  return -1;', '}'] } },
  binary: { name: 'Binary Search', best: 'O(1)', avg: 'O(log n)', worst: 'O(log n)', space: 'O(1)',
    desc: { en: 'On a sorted array, check the middle and throw away half the search space each step.', tl: 'Sa naka-sort na array, suriin ang gitna at itapon ang kalahati ng hinahanapan bawat step.' },
    code: { py: ['def binary_search(a, target):', '    lo, hi = 0, len(a) - 1', '    while lo <= hi:', '        mid = (lo + hi) // 2', '        if a[mid] == target: return mid', '        elif a[mid] < target: lo = mid + 1', '        else: hi = mid - 1', '    return -1'],
            js: ['function binarySearch(a, target) {', '  let lo = 0, hi = a.length - 1;', '  while (lo <= hi) {', '    const mid = (lo + hi) >> 1;', '    if (a[mid] === target) return mid;', '    else if (a[mid] < target) lo = mid + 1;', '    else hi = mid - 1;', '  }', '  return -1;', '}'] } },
};

function linear(input, target) {
  const a = [...input], steps = []; let cmp = 0;
  steps.push(snap(a, { msg: { en: `Search for ${target}, checking from the left.`, tl: `Hanapin ang ${target}, nagsisimula sa kaliwa.` } }));
  for (let i = 0; i < a.length; i++) {
    cmp++;
    if (a[i] === target) {
      steps.push(snap(a, { hi: [i], found: i, kind: 'done', cmp, line: { py: 3, js: 3 }, msg: { en: `Found ${target} at index ${i} after ${cmp} checks.`, tl: `Nahanap ang ${target} sa index ${i} pagkatapos ng ${cmp} checks.` } }));
      return steps;
    }
    steps.push(snap(a, { hi: [i], range: i + 1 <= a.length - 1 ? [i + 1, a.length - 1] : [], kind: 'compare', cmp, line: { py: 2, js: 2 }, msg: { en: `a[${i}] = ${a[i]} — not ${target}. Keep going.`, tl: `a[${i}] = ${a[i]} — hindi ${target}. Tuloy lang.` } }));
  }
  steps.push(snap(a, { kind: 'done', cmp, line: { py: 4, js: 4 }, msg: { en: `${target} is not in the array (${cmp} checks).`, tl: `Wala ang ${target} sa array (${cmp} checks).` } }));
  return steps;
}

function binary(input, target) {
  const a = [...input].sort((x, y) => x - y), steps = []; let cmp = 0;
  steps.push(snap(a, { range: a.length ? [0, a.length - 1] : [], msg: { en: `Binary search needs a sorted array, so we sorted it first. Target: ${target}.`, tl: `Kailangan ng binary search ng naka-sort na array, kaya sinort muna natin. Target: ${target}.` } }));
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1; cmp++;
    steps.push(snap(a, { hi: [mid], range: [lo, hi], kind: 'compare', cmp, line: { py: 4, js: 4 }, msg: { en: `Middle of [${lo}..${hi}] is index ${mid}: a[${mid}] = ${a[mid]}.`, tl: `Gitna ng [${lo}..${hi}] ay index ${mid}: a[${mid}] = ${a[mid]}.` } }));
    if (a[mid] === target) {
      steps.push(snap(a, { hi: [mid], range: [lo, hi], found: mid, kind: 'done', cmp, line: { py: 4, js: 4 }, msg: { en: `Found ${target} at index ${mid} in only ${cmp} checks.`, tl: `Nahanap ang ${target} sa index ${mid} sa ${cmp} checks lang.` } }));
      return steps;
    }
    if (a[mid] < target) { steps.push(snap(a, { hi: [mid], range: mid + 1 <= hi ? [mid + 1, hi] : [], cmp, line: { py: 5, js: 5 }, msg: { en: `${a[mid]} < ${target} — throw away the left half.`, tl: `${a[mid]} < ${target} — itapon ang kaliwang kalahati.` } })); lo = mid + 1; }
    else { steps.push(snap(a, { hi: [mid], range: lo <= mid - 1 ? [lo, mid - 1] : [], cmp, line: { py: 6, js: 6 }, msg: { en: `${a[mid]} > ${target} — throw away the right half.`, tl: `${a[mid]} > ${target} — itapon ang kanang kalahati.` } })); hi = mid - 1; }
  }
  steps.push(snap(a, { kind: 'done', cmp, line: { py: 7, js: 8 }, msg: { en: `${target} is not in the array (${cmp} checks).`, tl: `Wala ang ${target} sa array (${cmp} checks).` } }));
  return steps;
}

export const SEARCHERS = { linear, binary };
