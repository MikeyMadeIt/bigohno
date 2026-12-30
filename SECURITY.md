# Security

bigohno is a static site: no accounts, no backend database, no tracking.
Progress and preferences stay in your browser's `localStorage`. The only
server-side code is the two Vercel edge functions in `api/` that render
the share card and app icons.

Playground code runs in a sandboxed Web Worker with a timeout, never on a
server. Python runs locally in your browser via Pyodide, loaded only when
you pick Python and press Run.

Found something that looks like a security issue (for example, a way for a
shared link to run code outside the sandbox)? Please report it privately
to the maintainer via [GitHub](https://github.com/MikeyMadeIt) instead of
opening a public issue. We'll respond as quickly as we reasonably can.
