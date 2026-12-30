# bigohno

**See algorithms move. Big oh no, it's O(n²).** A visual laboratory for computer science — watch sorting, searching, trees, graphs, and data structures actually work, step by step, in English or Tagalog.

**Live:** [bigohno.vercel.app](https://bigohno.vercel.app) · Free, no account, no build step.

Built by [MikeyMadeIt](https://github.com/MikeyMadeIt), with AI as pair programmer and design partner.

## What's inside

- **Sorting** — Bubble, Selection, Insertion, Merge, Quick, Heap. Animated bars, comparisons/swaps counters, complexity pills.
- **Race mode** — pick two sorters and run them side by side on the *same* input, with synchronized counters, so the complexity difference is something you watch happen — first to finish takes the crown.
- **Searching** — Linear and Binary search on array cells, with the shrinking search range made visible.
- **Structures** — Array (insert/delete/access/search with shifting made visible), Stack, Queue, Linked List, Hash Table (h(k) = k mod 7, chaining collisions), Binary Heap / Priority Queue (tree + array views, bubble-up and sift-down), each with an operations log.
- **Binary search tree** — insert, search, and delete values and watch the tree rebalance its shape around them; then run inorder, preorder, and postorder traversals and see the visit order light up node by node.
- **Graphs** — BFS and DFS with the queue/stack shown live, plus Dijkstra and A* on a weighted graph (edge weights, distances table, f = g + h chips, shortest path highlighted). A **graph builder** lets you add/connect/delete nodes and edges (up to 12 nodes) and run any of the four on your own graph.
- **Player controls** — play/pause, step forward/back, scrub timeline, speed, array size, shuffle, custom values.
- **Predict mode** — the lab pauses before a comparison and asks: will they swap? Score included.
- **Code panel** — Python, JavaScript, Java, and C++ tabs, current line highlighted as the algorithm runs.
- **EN/TL toggle** — every explanation in English or Tagalog. Light/dark themes. Keyboard: Space, ←, →, R.
- **Pages** — Home (featured + categories), Lab (all visualizers), Playground (write your own JS sort/search in a CodeMirror editor, run 8 test cases in a sandboxed worker, plus a custom-input tester), Challenges (complexity quiz, arrange puzzles, predict mode), Learn (19 reference cards: what/how/complexity/use cases/code), Progress (visited/completed, best scores, achievements — all in `localStorage`).
- **Installable (PWA)** — web app manifest + generated icons, so it can live on a home screen like a real app. Share links unfurl with a generated 1200×630 card (bars caught mid-swap, naturally).

## How it works

Each algorithm is a real implementation that precomputes a list of steps (state snapshot + highlighted code line + bilingual explanation). The player just walks that list, which is why scrubbing backwards works perfectly — and why race mode can keep two algorithms' counters in lockstep on identical input.

The share card and app icons are generated at the edge by two small Vercel functions (`api/og.js`, `api/icon.js`, powered by `@vercel/og`): `/api/og` renders the 1200×630 social card, `/api/icon?size=192|512` (plus `&maskable=1`) renders the bars mark as PNG. They're the only server-side code in the project; everything else is static.

## Stack

HTML/CSS/JS + Bootstrap 5 + Lucide + Google Fonts (Poppins, JetBrains Mono). Picker/page entrances optionally use the Motion mini build (motion.dev, MIT) lazy-loaded from a pinned CDN, with a native Web Animations fallback if the CDN is unavailable; canvas bar FLIP stays CSS so step scrubbing remains exact. No build step, no backend, no account. Preferences (theme/language) live in `localStorage`. Vercel-ready static site, with `@vercel/og` as the sole dependency for the edge functions above.

Deep links work: `?algo=quick&step=10`, `?algo=binary`, `?algo=stack`, `?algo=dijkstra&start=A&dest=G`, `?group=sorting&algo=heap` (Heap Sort vs the Binary Heap structure), `?lang=tl`, `?theme=dark`.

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

## Roadmap

- Pathfinding grid — walls, weighted terrain, frontier made visible
- More challenge types (predict the pivot, predict the visit order)
- Shareable race results and step links with generated cards per algorithm

## Contributing

Issues and PRs welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) for how the step engine works and the house rules (no build step; every string in EN **and** TL), and the [Code of Conduct](CODE_OF_CONDUCT.md) for how we treat each other.

## License

[MIT](LICENSE) © 2026 Michael Angelo Ricamata
