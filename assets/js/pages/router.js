// Hash router: #home #lab #playground #challenges #learn #progress
// #privacy #terms (legal pages, linked from the footer).
// Sections are shown/hidden; ?algo= deep links are handled by lab.js and
// always land in the lab (they win over the hash on first load).
import { pageEnter } from '../core/motion.js?v=49';

export const PAGES = ['home', 'lab', 'playground', 'challenges', 'learn', 'progress', 'privacy', 'terms'];

export function parseHash(hash) {
  const name = String(hash || '').replace(/^#\/?/, '').split(/[?&]/)[0].toLowerCase();
  return PAGES.includes(name) ? name : null;
}

export function createRouter({ onShow }) {
  let current = null;
  function show(page, { scroll = true } = {}) {
    if (!PAGES.includes(page)) page = 'home';
    current = page;
    document.body.dataset.page = page;
    document.querySelectorAll('section[data-page]').forEach((el) => {
      el.hidden = el.dataset.page !== page;
    });
    const footer = document.querySelector('#siteFooter');
    if (footer) footer.hidden = page !== 'home';
    document.querySelectorAll('[data-route]').forEach((el) => {
      const active = el.dataset.route === page;
      el.classList.toggle('active', active);
      if (active) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
    });
    if (scroll) window.scrollTo({ top: 0, behavior: 'auto' });
    // section[...] matters: <body data-page> matches [data-page] first,
    // and animating body's transform makes it the containing block for
    // the fixed splash (bars centered on the whole document = white
    // flash mid-rise, then snap back). Never animate body/html.
    pageEnter(document.querySelector(`section[data-page="${page}"]`), page);
    if (onShow) onShow(page);
  }
  function go(page) {
    if (parseHash(location.hash) === page) show(page);
    else location.hash = page; // hashchange -> show
  }
  window.addEventListener('hashchange', () => show(parseHash(location.hash) || 'home'));
  document.querySelectorAll('[data-route]').forEach((el) => {
    el.addEventListener('click', () => go(el.dataset.route));
  });
  return { show, go, current: () => current };
}
