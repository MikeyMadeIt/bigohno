// Learn page + shared algorithm catalog (also used by Home / Progress).
import { SORT_META } from '../algorithms/sorting.js';
import { SEARCH_META } from '../algorithms/searching.js';
import { GRAPH_META } from '../algorithms/trees-graphs.js';
import { STRUCT_META } from '../core/i18n.js';
import { CODE_EXTRA } from '../algorithms/code-extra.js';
import { highlightCode } from '../core/code-highlight.js';

export const CATEGORIES = [
  { id: 'sorting', meta: SORT_META },
  { id: 'searching', meta: SEARCH_META },
  { id: 'structures', meta: STRUCT_META },
  { id: 'graphs', meta: GRAPH_META },
];

// "How it works" + "use it when" per algorithm, EN/TL. The "what" text and
// complexity/code come from the existing meta objects.
export const LEARN_EXTRA = {
  'sorting:bubble': { how: { en: 'Sweep left to right comparing neighbours; swap any pair that is out of order. Each sweep parks the largest remaining value at the end, and a sweep with no swaps stops early — O(n) on sorted data.', tl: 'Mag-sweep kaliwa-pakanan habang kinukumpara ang magkatabi; pagpalitin ang maling ayos. Bawat sweep, napupunta sa dulo ang pinakamalaking natitira, at ang sweep na walang swap ay humihinto nang maaga — O(n) sa naka-sort nang data.' },
    use: { en: 'Teaching, tiny inputs, or nearly-sorted data where few swaps happen.', tl: 'Pagtuturo, maliliit na input, o halos naka-sort nang data na kaunti lang ang swap.' } },
  'sorting:selection': { how: { en: 'Scan the unsorted part for the minimum, swap it into the next slot, repeat. At most one swap per position.', tl: 'Hanapin ang pinakamaliit sa hindi pa ayos, ilagay sa susunod na pwesto, ulitin. Pinakamarami nang isang swap bawat pwesto.' },
    use: { en: 'When writes are expensive — it swaps far less than bubble sort.', tl: 'Kapag mahal ang writes — mas kaunti ang swap nito kaysa bubble sort.' } },
  'sorting:insertion': { how: { en: 'Grow a sorted prefix: take the next value and slide larger values right until its slot opens.', tl: 'Palakihin ang naka-sort na unahan: kunin ang susunod na value at i-slide pakanan ang mas malalaki hanggang bumukas ang pwesto niya.' },
    use: { en: 'Small or nearly-sorted arrays; it is the finisher inside many hybrid sorts.', tl: 'Maliliit o halos naka-sort na array; ito ang finisher sa maraming hybrid sort.' } },
  'sorting:merge': { how: { en: 'Split in half until pieces have one element, then merge pairs back together in order. Guaranteed O(n log n).', tl: 'Hatiin nang hatiin hanggang tig-iisa, tapos pagsamahin ang mga pares nang nakaayos. Garantiyang O(n log n).' },
    use: { en: 'Linked lists, external (disk) sorting, and when you need a stable sort.', tl: 'Linked list, external (disk) sorting, at kapag kailangan ng stable sort.' } },
  'sorting:quick': { how: { en: 'Pick a pivot, partition smaller values left and bigger right, then recurse on both sides. Fast in practice, O(n²) if pivots are unlucky.', tl: 'Pumili ng pivot, ilagay ang mas maliliit sa kaliwa at mas malalaki sa kanan, tapos i-recurse ang dalawang panig. Mabilis sa praktika, O(n²) kung malas ang pivot.' },
    use: { en: 'General-purpose in-memory sorting — the default in many standard libraries.', tl: 'Pangkalahatang in-memory sorting — default sa maraming standard library.' } },
  'sorting:heap': { how: { en: 'Heapify the array into a max-heap, then repeatedly move the root (the max) to the end and sift the new root down.', tl: 'Gawing max-heap ang array, tapos paulit-ulit na ilipat ang root (pinakamalaki) sa dulo at i-sift down ang bagong root.' },
    use: { en: 'When you need guaranteed O(n log n) with O(1) extra space.', tl: 'Kapag kailangan ng garantiyang O(n log n) na O(1) lang ang extra space.' } },
  'searching:linear': { how: { en: 'Check index 0, 1, 2, … until the target matches or the array ends.', tl: 'Suriin ang index 0, 1, 2, … hanggang tumama ang target o maubos ang array.' },
    use: { en: 'Unsorted data, small arrays, or one-off lookups.', tl: 'Hindi naka-sort na data, maliliit na array, o minsang lookup.' } },
  'searching:binary': { how: { en: 'Compare with the middle element; discard the half that cannot contain the target. Halves the space every step.', tl: 'Ikumpara sa gitnang element; itapon ang kalahating hindi maaaring naglalaman ng target. Hinahati nito ang space bawat step.' },
    use: { en: 'Sorted arrays you search often — dictionaries, indexes, "guess the number".', tl: 'Naka-sort na array na madalas hanapan — dictionary, index, "hulaan ang numero".' } },
  'structures:array': { how: { en: 'One contiguous block; element i lives at base + i × size, so access is arithmetic. Insert/delete shifts the tail.', tl: 'Isang tuluy-tuloy na block; ang element i ay nasa base + i × size, kaya arithmetic lang ang access. Ang insert/delete ay nagshi-shift ng buntot.' },
    use: { en: 'Random access, iteration, and as the base of almost everything else.', tl: 'Random access, iteration, at pundasyon ng halos lahat ng iba pa.' } },
  'structures:stack': { how: { en: 'Push and pop at one end only (the top). Last in, first out.', tl: 'Push at pop sa isang dulo lang (ang ibabaw). Last in, first out.' },
    use: { en: 'Undo history, call stacks, DFS, matching brackets, backtracking.', tl: 'Undo history, call stack, DFS, pagtutugma ng brackets, backtracking.' } },
  'structures:queue': { how: { en: 'Enqueue at the back, dequeue from the front. First in, first out.', tl: 'Enqueue sa likod, dequeue sa harap. First in, first out.' },
    use: { en: 'BFS, job scheduling, print queues, buffering streams.', tl: 'BFS, job scheduling, print queue, pag-buffer ng streams.' } },
  'structures:linked': { how: { en: 'Each node holds a value and a pointer to the next. No indexes — you walk from the head.', tl: 'Bawat node ay may value at pointer sa kasunod. Walang index — maglalakad ka mula sa head.' },
    use: { en: 'Frequent inserts/deletes at known positions; building stacks and queues.', tl: 'Madalas na insert/delete sa kilalang pwesto; paggawa ng stack at queue.' } },
  'structures:hash': { how: { en: 'hash(key) picks a bucket; collisions chain in that bucket. With a good hash, chains stay tiny.', tl: 'Pinipili ng hash(key) ang bucket; ang collisions ay nagkakadena roon. Sa magandang hash, nananatiling maikli ang chains.' },
    use: { en: 'Dictionaries, caches, sets, counting frequencies — O(1) average lookup.', tl: 'Dictionary, cache, set, pagbilang ng frequency — O(1) average na lookup.' } },
  'structures:heap': { how: { en: 'A complete tree in an array; every parent ≥ its children, so the max sits at index 0. Insert/extract sift along one path.', tl: 'Complete tree sa loob ng array; bawat magulang ≥ mga anak, kaya ang max ay nasa index 0. Ang insert/extract ay nag-sift sa isang path lang.' },
    use: { en: 'Priority queues: Dijkstra, scheduling, top-k problems.', tl: 'Priority queue: Dijkstra, scheduling, top-k problems.' } },
  'structures:bst': { how: { en: 'Left subtree smaller, right subtree bigger. Search/insert/delete follow one root-to-leaf path; inorder traversal prints sorted order.', tl: 'Mas maliliit sa kaliwang subtree, mas malalaki sa kanan. Isang root-to-leaf path lang ang sinusundan ng search/insert/delete; ang inorder traversal ay naglalabas ng naka-sort na order.' },
    use: { en: 'Ordered sets/maps, range queries — with balancing (AVL/red-black) in real libraries.', tl: 'Ordered set/map, range query — may balancing (AVL/red-black) sa totoong libraries.' } },
  'graphs:bfs': { how: { en: 'Queue the start, then repeatedly visit the front node and enqueue its unseen neighbours — level by level.', tl: 'I-queue ang start, tapos paulit-ulit na bisitahin ang nasa harap at i-enqueue ang hindi pa nakikitang kapitbahay — level by level.' },
    use: { en: 'Shortest path in unweighted graphs, flood fill, social-network distance.', tl: 'Shortest path sa unweighted graph, flood fill, distansya sa social network.' } },
  'graphs:dfs': { how: { en: 'Stack (or recursion): dive along one path to the end, then backtrack and try the next branch.', tl: 'Stack (o recursion): sumisid sa isang path hanggang dulo, tapos mag-backtrack at subukan ang susunod na sanga.' },
    use: { en: 'Mazes, cycle detection, topological sort, exploring all possibilities.', tl: 'Maze, cycle detection, topological sort, pag-explore ng lahat ng posibilidad.' } },
  'graphs:dijkstra': { how: { en: 'Keep tentative distances; always settle the closest unsettled node (priority queue), then relax its edges.', tl: 'Magtago ng tentative distances; laging i-settle ang pinakamalapit na hindi pa settled (priority queue), tapos i-relax ang edges niya.' },
    use: { en: 'Maps and routing with non-negative weights, network shortest paths.', tl: 'Mapa at routing na non-negative ang weights, network shortest path.' } },
  'graphs:astar': { how: { en: 'Dijkstra plus a heuristic h estimating distance to the goal; expand by f = g + h so the search leans toward the target.', tl: 'Dijkstra na may heuristic h na tantiya ng distansya sa goal; mag-expand ayon sa f = g + h kaya humihilig ang search papunta sa target.' },
    use: { en: 'Game pathfinding and maps where a good distance estimate exists.', tl: 'Game pathfinding at mapa kung saan may magandang tantiya ng distansya.' } },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function catalogEntry(group, id, lang) {
  const meta = CATEGORIES.find((c) => c.id === group)?.meta[id];
  if (!meta) return null;
  const extra = LEARN_EXTRA[`${group}:${id}`] || { how: { en: '', tl: '' }, use: { en: '', tl: '' } };
  return {
    key: `${group}:${id}`, group, id,
    name: typeof meta.name === 'object' ? meta.name[lang] : meta.name,
    desc: meta.desc[lang], how: extra.how[lang], use: extra.use[lang],
    best: meta.best, avg: meta.avg, worst: meta.worst, space: meta.space,
    codeJs: meta.code.js.join('\n'),
    // Same 4-language snippets as the Lab code panel (all 19 entries).
    codes: {
      py: meta.code.py, js: meta.code.js,
      java: CODE_EXTRA[`${group}:${id}`]?.java || meta.code.py,
      cpp: CODE_EXTRA[`${group}:${id}`]?.cpp || meta.code.py,
    },
  };
}

export function buildCatalog(lang) {
  return CATEGORIES.flatMap(({ id: group, meta }) =>
    Object.keys(meta).map((id) => catalogEntry(group, id, lang)));
}

export function filterCatalog(catalog, category) {
  return !category || category === 'all' ? catalog : catalog.filter((e) => e.group === category);
}

let filter = 'all';
let query = '';
let openKey = null;
export const CODE_LANGS = [
  { id: 'py', label: 'Python', ext: 'py' },
  { id: 'js', label: 'JavaScript', ext: 'js' },
  { id: 'java', label: 'Java', ext: 'java' },
  { id: 'cpp', label: 'C++', ext: 'cpp' },
];
let codeLang = 'py';
try {
  const saved = localStorage.getItem('bigohno_learn_code_lang');
  if (CODE_LANGS.some((l) => l.id === saved)) codeLang = saved;
} catch { /* storage unavailable (tests) */ }

export function searchCatalog(catalog, q) {
  const needle = String(q || '').trim().toLowerCase();
  if (!needle) return catalog;
  const hits = catalog.filter((e) =>
    [e.name, e.desc, e.how, e.use, e.group, e.best, e.avg, e.worst]
      .join(' ').toLowerCase().includes(needle));
  // Name matches first, then the rest in catalog order.
  return hits.sort((a, b) =>
    (b.name.toLowerCase().includes(needle) ? 1 : 0)
    - (a.name.toLowerCase().includes(needle) ? 1 : 0));
}

export function renderLearn(ctx) {
  const t = ctx.t(), lang = ctx.lang();
  const chips = ['all', ...CATEGORIES.map((c) => c.id)];
  const chipLabel = (c) => (c === 'all' ? t.filterAll
    : t[{ sorting: 'navSorting', searching: 'navSearching', structures: 'navStructures', graphs: 'navGraphs' }[c]]);
  document.querySelector('#learnFilters').innerHTML = chips.map((c) =>
    `<button type="button" class="filter-chip" data-filter="${c}" aria-pressed="${filter === c}">${esc(chipLabel(c))}</button>`).join('');
  document.querySelectorAll('#learnFilters [data-filter]').forEach((b) =>
    b.addEventListener('click', () => { filter = b.dataset.filter; renderLearn(ctx); }));

  const input = document.querySelector('#learnSearch');
  const clear = document.querySelector('#learnSearchClear');
  input.placeholder = t.learnSearchPh;
  if (input.value !== query) input.value = query;
  clear.hidden = !query;
  clear.setAttribute('aria-label', t.learnClear);
  if (!input.dataset.bound) {
    input.dataset.bound = '1';
    input.addEventListener('input', () => { query = input.value; renderLearn(ctx); });
    clear.addEventListener('click', () => { query = ''; renderLearn(ctx); input.focus(); });
  }

  const catalog = buildCatalog(lang);
  const rows = searchCatalog(filterCatalog(catalog, filter), query);
  document.querySelector('#learnCount').textContent =
    t.learnCount.replace('{n}', rows.length).replace('{total}', catalog.length);

  document.querySelector('#learnGrid').innerHTML = rows.length ? rows.map((e) => `
    <details class="learn-row" data-key="${e.key}" ${openKey === e.key ? 'open' : ''}>
      <summary>
        <span class="learn-row-main">
          <span class="learn-row-name">${esc(e.name)}</span>
          <span class="learn-row-desc">${esc(e.desc)}</span>
        </span>
        <span class="learn-row-meta">
          <span class="learn-row-o mono">${esc(e.avg)}</span>
          <span class="learn-row-cat">${esc(chipLabel(e.group))}</span>
        </span>
        <svg class="learn-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      <div class="learn-detail">
        <p><strong>${esc(t.whatLabel)}.</strong> ${esc(e.desc)}</p>
        <p><strong>${esc(t.howLabel)}.</strong> ${esc(e.how)}</p>
        <div class="complexity learn-complexity">
          <span>${esc(t.best)} <b>${esc(e.best)}</b></span><span>${esc(t.avg)} <b>${esc(e.avg)}</b></span>
          <span>${esc(t.worst)} <b>${esc(e.worst)}</b></span><span>${esc(t.space)} <b>${esc(e.space)}</b></span>
        </div>
        <p><strong>${esc(t.useLabel)}:</strong> ${esc(e.use)}</p>
        <div class="code-card learn-code-card">
          <div class="code-head learn-code-head">
            <span class="code-file mono">${esc(e.id.replace(/-/g, '_'))}.${CODE_LANGS.find((l) => l.id === codeLang).ext}</span>
            <div class="code-tabs" role="tablist" aria-label="${esc(t.snippetLabel)}">
              ${CODE_LANGS.map((l) => `<button type="button" data-learn-lang="${l.id}" role="tab" aria-selected="${codeLang === l.id}">${l.label}</button>`).join('')}
            </div>
            <button type="button" class="code-copy" data-learn-copy="${e.key}" aria-label="${esc(t.pgCopy)}"><i data-lucide="copy"></i></button>
          </div>
          <pre class="code mono" aria-label="${esc(t.snippetLabel)}">${e.codes[codeLang].map((l, i) => `<span class="line"><span class="ln">${i + 1}</span><span class="src">${highlightCode(l, codeLang) || ' '}</span></span>`).join('')}</pre>
        </div>
        <div class="learn-actions">
          <button type="button" class="chip-btn primary" data-open-lab="${e.group}:${e.id}">${esc(t.openInLab)}</button>
        </div>
      </div>
    </details>`).join('')
    : `<div class="learn-empty"><p>${esc(t.learnNoResults)}</p>
       <button type="button" class="chip-btn" id="learnReset">${esc(t.learnClear)}</button></div>`;

  document.querySelectorAll('#learnGrid .learn-row').forEach((row) =>
    row.addEventListener('toggle', () => {
      if (row.open) {
        openKey = row.dataset.key;
        document.querySelectorAll('#learnGrid .learn-row[open]').forEach((other) => {
          if (other !== row) other.open = false;
        });
      } else if (openKey === row.dataset.key) openKey = null;
    }));
  document.querySelector('#learnReset')?.addEventListener('click', () => {
    query = ''; filter = 'all'; renderLearn(ctx);
  });
  document.querySelectorAll('#learnGrid [data-learn-lang]').forEach((b) =>
    b.addEventListener('click', () => {
      codeLang = b.dataset.learnLang;
      try { localStorage.setItem('bigohno_learn_code_lang', codeLang); } catch { /* ignore */ }
      renderLearn(ctx);
    }));
  document.querySelectorAll('#learnGrid [data-learn-copy]').forEach((b) =>
    b.addEventListener('click', async () => {
      const entry = rows.find((e) => e.key === b.dataset.learnCopy);
      if (!entry) return;
      try {
        await navigator.clipboard.writeText(entry.codes[codeLang].join('\n'));
        ctx.toast(t.copied);
      } catch { /* clipboard denied */ }
    }));
  ctx.bindOpenLab(document.querySelector('#learnGrid'));
  ctx.icons();
}
