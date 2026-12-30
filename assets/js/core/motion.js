// Optional Motion (motion.dev) enhancement, lazy-loaded from a pinned CDN.
// We use the mini WAAPI build via esm.sh's bundle endpoint: the documented
// jsDelivr `motion/mini/+esm` path re-exports the full dependency graph
// (~72KB gzip in our 2026-12-30 check), while this bundle is ~13KB gzip.
// Animation never depends on the CDN: until Motion arrives (or if it fails),
// the same entrance runs on the native Web Animations API.
const MOTION_URL = 'https://esm.sh/motion@15.0.3/mini?bundle';
const reduced = typeof matchMedia !== 'undefined'
  && matchMedia('(prefers-reduced-motion: reduce)').matches;

let motionAnimate = null;
let motionPromise = null;

export function preloadMotion() {
  if (reduced || motionAnimate || motionPromise) return motionPromise;
  motionPromise = import(/* @vite-ignore */ MOTION_URL)
    .then((mod) => {
      if (typeof mod.animate === 'function') motionAnimate = mod.animate;
      return motionAnimate;
    })
    .catch(() => null);
  return motionPromise;
}

function fallbackIn(elements, { y, stagger, duration, delay = 0, scale = 0.985 }) {
  elements.forEach((el, i) => {
    el.animate(
      [
        { opacity: 0, transform: `translateY(${y}px) scale(${scale})` },
        { opacity: 1, transform: 'translateY(0) scale(1)' },
      ],
      {
        duration: duration * 1000,
        delay: (delay + i * stagger) * 1000,
        easing: 'cubic-bezier(.22,1,.36,1)',
        fill: 'backwards',
      },
    );
  });
}

// Staggered fade/rise entrance. Safe to call before Motion has loaded:
// first paint uses WAAPI immediately, later calls use Motion mini.
export function animateIn(targets, { y = 10, stagger = 0.035, duration = 0.38, delay = 0, scale = 0.985 } = {}) {
  if (reduced) return;
  const elements = [...targets].filter((el) => el && el.isConnected).slice(0, 24);
  if (!elements.length) return;
  if (!motionAnimate) {
    preloadMotion();
    fallbackIn(elements, { y, stagger, duration, delay, scale });
    return;
  }
  try {
    const controls = motionAnimate(
      elements,
      { opacity: [0, 1], y: [y, 0], scale: [scale, 1] },
      { duration, delay: (i) => delay + i * stagger, ease: [0.22, 1, 0.36, 1] },
    );
    // A leftover identity transform on an ancestor becomes the
    // containing block for position:fixed descendants (mini transport).
    const clear = () => elements.forEach((el) => {
      el.style.removeProperty('transform');
      el.style.removeProperty('opacity');
    });
    if (controls?.finished?.then) controls.finished.then(clear).catch(clear);
    else setTimeout(clear, (duration + delay + elements.length * stagger) * 1000 + 80);
  } catch {
    fallbackIn(elements, { y, stagger, duration, delay, scale });
  }
}

// Calm count-up for score/summary numbers: ease-out, no overshoot or
// bounce (Michael's call). Parses the leading number and keeps any
// suffix ("/20", "%") exactly as rendered. Reduced motion = instant.
export function countUp(el, { duration = 650 } = {}) {
  if (!el) return;
  const m = String(el.textContent).trim().match(/^(\d+)(.*)$/);
  if (!m) return;
  const target = Number(m[1]), suffix = m[2] || '';
  if (reduced || target === 0) { el.textContent = `${target}${suffix}`; return; }
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = `${Math.round(target * eased)}${suffix}`;
    if (p < 1 && el.isConnected) requestAnimationFrame(tick);
    else el.textContent = `${target}${suffix}`;
  };
  el.textContent = `0${suffix}`;
  requestAnimationFrame(tick);
}

export function countUpAll(root, selector = '.chal-score b') {
  if (!root) return;
  root.querySelectorAll(selector).forEach((el, i) => {
    setTimeout(() => countUp(el), i * 70);
  });
}

// Page transition: gentle fade + rise on route change. Lab gets
// opacity only (its own staggered entrance runs inside, and a
// transformed ancestor would trap the fixed mini-transport).
export function pageEnter(section, page) {
  if (reduced || !section || typeof section.animate !== 'function') return;
  const frames = page === 'lab'
    ? [{ opacity: 0 }, { opacity: 1 }]
    : [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }];
  // During the splash gate, wait for the reveal so the transition is seen.
  const gateDelay = document.documentElement.classList.contains('splash-gate')
    ? Math.max(0, (window.__bigohnoSplashRevealAt || 0) - performance.now()) : 0;
  const anim = section.animate(frames, {
    duration: 300, delay: gateDelay, fill: 'backwards', easing: 'cubic-bezier(.22,1,.36,1)',
  });
  const clear = () => { section.style.removeProperty('transform'); section.style.removeProperty('opacity'); };
  if (anim.finished?.then) anim.finished.then(clear).catch(clear);
}
