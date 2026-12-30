# Contributing to bigohno

Thanks for helping people *see* algorithms. bigohno is a small, no-build-step
static site — contributions of all sizes are welcome, from a typo fix in a
Tagalog explanation to a whole new visualizer.

Please read the [Code of Conduct](CODE_OF_CONDUCT.md) first. Be kind; many
visitors (and contributors) are learning this stuff for the first time.

## Run it locally

No build step, no dependencies to install for the site itself:

```bash
git clone https://github.com/MikeyMadeIt/bigohno.git
cd bigohno
python3 -m http.server 8000
# open http://localhost:8000
```

The only exception is the share-card / app-icon generators in `api/`
(`api/og.js`, `api/icon.js`). Those are Vercel edge functions using
`@vercel/og`; to try them locally you need the Vercel CLI:

```bash
npm install        # installs @vercel/og (the one dependency)
npx vercel dev     # serves the site + /api/og + /api/icon
```

Don't commit `node_modules/` — it's already in `.gitignore`.

## How the lab works (the one idea to know)

Each algorithm is a real implementation that **precomputes a list of steps**.
Every step is a snapshot: the data state, which elements are highlighted, the
current code line, and a bilingual (EN/TL) explanation. The player just walks
that list forwards and backwards — which is why scrubbing, stepping back, and
predict mode all work for free.

So a new visualizer mostly means: write the algorithm so it records steps,
and the existing player, controls, code panel, and counters do the rest.
Look at an existing sorter before inventing a new shape for steps.

## Ground rules

- **No build step.** Plain HTML/CSS/JS that runs from a static file server.
  If your change needs a bundler, it needs a discussion first.
- **Both languages, always.** Every user-facing string ships in English *and*
  Tagalog. If you're not confident in one of them, say so in the PR — a
  reviewer can help polish. Never ship an English-only explanation.
- **Correctness over cleverness.** The visualization must match what the
  algorithm actually does, and the highlighted code line must match the step.
  Counters (comparisons, swaps, visits) must count real operations.
- **Keep it fast and light.** No new runtime dependencies for the site.
  Prefer CSS/SVG over heavy libraries; respect `prefers-reduced-motion`.
- **Accessibility counts.** Keyboard controls (Space, ←, →, R) must keep
  working, focus must stay visible, and color must never be the only signal —
  pair it with labels, positions, or text.
- **Match the existing style.** Small focused files, plain names, comments
  that explain *why*. Run your change in both themes and both languages.

## Making a change

1. Fork the repo and branch from `main` (`fix/binary-search-range`,
   `feat/heap-visualizer`, …).
2. Make the smallest change that does the job. One topic per PR.
3. Run the test suite, then test by hand:

   ```bash
   npm test   # algorithm correctness, quiz generators, snippets, EN/TL parity
   ```
   - play, pause, step forward **and back**, scrub to both ends;
   - smallest and largest array sizes, plus custom values;
   - EN and TL, light and dark, narrow (mobile) viewport;
   - deep links still work (`?algo=quick&step=10`, `?lang=tl`, …);
   - desktop layout too — mobile and desktop have separate layout layers,
     so check the one you touched and spot-check the other.
4. Open a PR using the template. Screenshots or a short screen recording of
   the visualizer mid-run help a lot.
5. If you're adding a whole algorithm or changing how steps work, open an
   issue first so we can agree on the shape before you build it.

## Reporting bugs & ideas

Use the issue templates — they ask for the algorithm, the deep link that
reproduces the state, and your browser, which is usually everything needed
to reproduce a visualization bug.

## License

By contributing, you agree your contributions are licensed under the
[MIT License](LICENSE).
