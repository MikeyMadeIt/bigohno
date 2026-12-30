# bigohno

**See algorithms move. Big oh no, it's O(n²).** A visual laboratory for computer science — watch sorting, searching, and data structures actually work, step by step, in English or Tagalog.

Built by [MikeyMadeIt](https://github.com/MikeyMadeIt), with AI as pair programmer and design partner.

## What's inside

- **Sorting** — Bubble, Selection, Insertion, Merge, Quick. Animated bars, comparisons/swaps counters, complexity pills.
- **Searching** — Linear and Binary search on array cells, with the shrinking search range made visible.
- **Structures** — Stack (push/pop/peek), Queue (enqueue/dequeue), Linked List (insert head/tail, delete, search) with an operations log.
- **Player controls** — play/pause, step forward/back, scrub timeline, speed, array size, shuffle, custom values.
- **Predict mode** — the lab pauses before a comparison and asks: will they swap? Score included.
- **Code panel** — Python and JavaScript tabs, current line highlighted as the algorithm runs.
- **EN/TL toggle** — every explanation in English or Tagalog. Light/dark themes. Keyboard: Space, ←, →, R.

## How it works

Each algorithm is a real implementation that precomputes a list of steps (state snapshot + highlighted code line + bilingual explanation). The player just walks that list, which is why scrubbing backwards works perfectly.

## Stack

HTML/CSS/JS + Bootstrap 5 + Lucide + Google Fonts (Poppins, JetBrains Mono). No build step, no backend, no account. Preferences (theme/language) live in `localStorage`. Vercel-ready static site.

Deep links work: `?algo=quick&step=10`, `?algo=binary`, `?algo=stack`, `?lang=tl`, `?theme=dark`.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Roadmap

- Trees (BST insert/traverse) and graph traversal (BFS/DFS)
- Pathfinding grid (Dijkstra / A*)
- More quiz types and a complexity race mode
