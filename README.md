# bigohno

**See algorithms move. Big oh no, it's O(n²).**

A visual laboratory for computer science: watch sorting, searching, data
structures, trees, and graph algorithms actually work, step by step, in
English or Tagalog. Free, no account, no build step.

[![Live site](https://img.shields.io/badge/live-bigohno.vercel.app-b01e28)](https://bigohno.vercel.app)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

![bigohno share card](https://bigohno.vercel.app/api/og?v=7)

**Live:** [bigohno.vercel.app](https://bigohno.vercel.app)

Built by [MikeyMadeIt](https://github.com/MikeyMadeIt), a student, for CS
learners — with AI as pair programmer and design partner.

## What's inside

- **Sorting** — Bubble, Selection, Insertion, Merge, Quick, Heap. Animated
  bars with value + index labels, comparisons/swaps counters, step history,
  and a legend inside the canvas.
- **Race mode** — two sorters on the *same* input, synchronized counters.
  First to finish takes the crown.
- **Searching** — Linear and Binary search with the shrinking range visible.
- **Structures** — Array, Stack, Queue, Linked List, Hash Table
  (h(k) = k mod 7, chaining), Binary Heap / Priority Queue (tree + array),
  and a Binary Search Tree with insert/search/delete and inorder, preorder,
  and postorder traversals.
- **Graphs** — BFS and DFS with the queue/stack shown live, Dijkstra and A*
  on a weighted graph (distances table, f = g + h, shortest path
  highlighted), plus a **graph builder**: add/connect/delete nodes and edges
  (up to 12 nodes) and run any of the four on your own graph.
- **Player** — play/pause, step forward/back, scrub, speed, size (default
  10), shuffle, custom or random values. Scrubbing backwards is exact.
- **Predict mode** — the lab pauses before a comparison and asks: will they
  swap? Correct calls are scored.
- **Code panel** — Python, JavaScript, Java, and C++ tabs; the current line
  highlights as the algorithm runs and auto-follows during playback.
- **Playground** — write your own `sort(a)` / `search(a, target)` in
  JavaScript or Python (Pyodide, lazy-loaded only when you pick Python) and
  run 8 test cases in a sandboxed worker. Examples, share links, download,
  and a custom-input tester that can send its exact values into the Lab.
- **Challenges** — a complexity quiz whose questions are generated from real
  algorithm traces (fresh every run, answers computed by simulation),
  arrange puzzles (complexity ladder, BFS order, DFS order), and Predict
  entries. Scores save to Progress.
- **Learn** — 19 algorithms as searchable reference rows: what it is, how it
  works, complexity, when to use it, and code in all four languages.
- **Progress** — visited/completed, best scores, achievements, and a
  "next up" suggestion. Everything stays in `localStorage` on your device:
  no account, no cookies, no tracking.
- **EN/TL toggle, light/dark themes** (pure white / pure black), keyboard
  controls (Space, ←, →, R), reduced-motion support, and an installable
  PWA manifest with generated icons.

## How it works

Each algorithm is a real implementation that precomputes a list of steps.
Every step is a snapshot: the data state, what is highlighted, the current
code line in each language, and a bilingual (EN/TL) explanation. The player
just walks that list forwards and backwards — which is why scrubbing,
stepping back, predict mode, and race mode all stay exact.

The share card and app icons are generated at the edge by two small Vercel
functions (`api/og.js`, `api/icon.js`, powered by `@vercel/og`):
`/api/og` renders the 1200×630 social card and `/api/icon?size=192|512`
(plus `&maskable=1`) renders the bars mark as PNG. They are the only
server-side code; everything else is static.

Deep links work, for example:
`?algo=quick&step=10`, `?algo=binary`, `?group=sorting&algo=heap`,
`?algo=dijkstra&start=A&dest=G`, `?lang=tl`, `?theme=dark`, and Lab links
carrying exact values (`?group=sorting&algo=insertion&values=83,66,82#lab`).

## Stack

HTML/CSS/JS + Bootstrap 5 + Lucide + Google Fonts (Poppins, JetBrains
Mono). Page/picker entrances optionally use the Motion mini build
(motion.dev, MIT) lazy-loaded from a pinned CDN, with a native Web
Animations fallback; canvas bar movement stays CSS so step scrubbing
remains exact. CodeMirror powers the Playground editor (with a plain
textarea fallback), and Pyodide runs Python in the browser. No build step,
no backend, no account. `@vercel/og` is the sole npm dependency, and only
for the edge functions above.

## Project structure

```
index.html                  shell: sidebar, pages, splash gate
assets/css/                 base / layout / components / pages (lab, pages)
assets/js/algorithms/       step generators + Java/C++ snippets
assets/js/core/             i18n (EN/TL), progress, motion, code highlight
assets/js/components/       custom dropdown (no native selects)
assets/js/pages/            router, home, lab, playground, challenges,
                            quiz-bank, learn, progress
assets/js/utils/            input validation helpers
api/                        Vercel edge functions (og card, icons)
tests/                      node:test suites (algorithms, pages, audit)
```

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

To also run the `/api/og` and `/api/icon` edge functions locally:

```bash
npm install     # installs @vercel/og, the only dependency
npx vercel dev
```

## Tests

```bash
npm test        # node --test tests/*.test.mjs
```

The suites check algorithm correctness (including Dijkstra/A* against a
reference implementation), generated quiz questions and their answers,
code snippets in all four languages, EN/TL string parity, and page wiring.

## Roadmap

- Pathfinding grid — walls, weighted terrain, frontier made visible
- More challenge types (predict the pivot, predict the visit order)
- Shareable race results and per-algorithm share cards

## Contributing

Issues and PRs welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) for how the
step engine works and the house rules (no build step; every string in EN
**and** TL), the [Code of Conduct](CODE_OF_CONDUCT.md) for how we treat
each other, and [SECURITY.md](SECURITY.md) for private reports. You can
also star the repo, report a bug, or discuss ideas from the home page's
"Built in the open" section.

## License

[MIT](LICENSE) © 2026 Michael Angelo Ricamata
