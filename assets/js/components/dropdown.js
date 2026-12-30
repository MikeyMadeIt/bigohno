// Custom dropdown that replaces the native <select> UI everywhere.
// The native select stays in the DOM (hidden) as the state store, so
// existing `.value` reads and `change` listeners keep working; the
// visible button + menu are fully custom, keyboard accessible
// (arrows / Home / End / Enter / Esc / typeahead), support grouped
// options, and track dynamic option changes via MutationObserver.
// The menu is position:fixed on <body> so accordion overflow clipping
// and transformed ancestors can never trap it, and it flips up when
// there is not enough room below (e.g. above the mobile bottom nav).

let openDropdown = null;
let uid = 0;

export function enhanceSelect(select) {
  if (!select || select.dataset.ddEnhanced) return select?._dd || null;
  select.dataset.ddEnhanced = '1';

  const wrap = document.createElement('span');
  wrap.className = 'dd';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'dd-btn';
  btn.setAttribute('aria-haspopup', 'listbox');
  btn.setAttribute('aria-expanded', 'false');
  const menuId = `dd-menu-${++uid}`;
  btn.setAttribute('aria-controls', menuId);
  btn.innerHTML = '<span class="dd-label"></span>'
    + '<svg class="dd-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  wrap.appendChild(btn);
  select.parentNode.insertBefore(wrap, select);
  select.classList.add('dd-native');
  select.setAttribute('aria-hidden', 'true');
  select.tabIndex = -1;

  const menu = document.createElement('div');
  menu.className = 'dd-menu';
  menu.id = menuId;
  menu.setAttribute('role', 'listbox');
  menu.hidden = true;
  document.body.appendChild(menu);

  const labelEl = btn.querySelector('.dd-label');
  let optionEls = [];
  let typeBuffer = '';
  let typeTimer = null;

  const entries = () => {
    const out = [];
    for (const child of select.children) {
      if (child.tagName === 'OPTGROUP') {
        out.push({ group: child.label });
        for (const opt of child.children) out.push({ value: opt.value, label: opt.textContent, disabled: opt.disabled });
      } else if (child.tagName === 'OPTION') {
        out.push({ value: child.value, label: child.textContent, disabled: child.disabled });
      }
    }
    return out;
  };

  function refresh() {
    const selected = select.options[select.selectedIndex];
    labelEl.textContent = selected ? selected.textContent : '';
    const aria = select.getAttribute('aria-label');
    btn.setAttribute('aria-label', aria ? `${aria}: ${labelEl.textContent}` : labelEl.textContent);
    btn.disabled = select.disabled;
    if (!menu.hidden) buildMenu();
  }

  function buildMenu() {
    menu.replaceChildren();
    optionEls = [];
    for (const e of entries()) {
      if (e.group !== undefined) {
        const g = document.createElement('div');
        g.className = 'dd-group';
        g.setAttribute('role', 'presentation');
        g.textContent = e.group;
        menu.appendChild(g);
        continue;
      }
      const el = document.createElement('div');
      el.className = 'dd-option' + (e.value === select.value ? ' selected' : '');
      el.setAttribute('role', 'option');
      el.setAttribute('aria-selected', String(e.value === select.value));
      el.setAttribute('aria-disabled', String(Boolean(e.disabled)));
      el.tabIndex = -1;
      el.dataset.value = e.value;
      el.innerHTML = '<span class="dd-option-label"></span><span class="dd-check" aria-hidden="true">✓</span>';
      el.querySelector('.dd-option-label').textContent = e.label;
      el.addEventListener('click', () => { if (!e.disabled) choose(e.value); });
      el.addEventListener('mousemove', () => { if (document.activeElement !== el) el.focus({ preventScroll: true }); });
      menu.appendChild(el);
      optionEls.push(el);
    }
  }

  function position() {
    const r = btn.getBoundingClientRect();
    const bottomReserve = window.innerWidth <= 991 ? 84 : 12; // mobile bottom nav
    const spaceBelow = window.innerHeight - r.bottom - bottomReserve;
    const spaceAbove = r.top - 12;
    menu.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - r.width - 8))}px`;
    menu.style.width = `${r.width}px`;
    const wanted = Math.min(menu.scrollHeight || 280, 300);
    if (spaceBelow < wanted && spaceAbove > spaceBelow) {
      menu.classList.add('dd-up');
      menu.style.maxHeight = `${Math.max(120, Math.min(300, spaceAbove - 6))}px`;
      menu.style.top = '';
      menu.style.bottom = `${window.innerHeight - r.top + 6}px`;
    } else {
      menu.classList.remove('dd-up');
      menu.style.maxHeight = `${Math.max(120, Math.min(300, spaceBelow - 6))}px`;
      menu.style.bottom = '';
      menu.style.top = `${r.bottom + 6}px`;
    }
  }

  function open(focusMode = 'selected') {
    if (btn.disabled) return;
    if (openDropdown && openDropdown !== api) openDropdown.close();
    refresh();
    buildMenu();
    menu.hidden = false;
    menu.style.visibility = 'hidden';
    position();
    menu.style.visibility = '';
    btn.setAttribute('aria-expanded', 'true');
    wrap.classList.add('dd-open');
    openDropdown = api;
    const enabled = optionEls.filter((el) => el.getAttribute('aria-disabled') !== 'true');
    const target = focusMode === 'first' ? enabled[0]
      : focusMode === 'last' ? enabled[enabled.length - 1]
      : enabled.find((el) => el.dataset.value === select.value) || enabled[0];
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'nearest' });
  }

  function close(returnFocus = false) {
    if (menu.hidden) return;
    menu.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    wrap.classList.remove('dd-open');
    if (openDropdown === api) openDropdown = null;
    if (returnFocus) btn.focus();
  }

  function choose(value) {
    const changed = select.value !== value;
    setNativeValue(value);
    refresh();
    close(true);
    if (changed) {
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  // Intercept programmatic `.value =` so the custom UI stays in sync.
  const proto = Object.getPrototypeOf(select);
  const desc = Object.getOwnPropertyDescriptor(proto, 'value')
    || Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value');
  const setNativeValue = (v) => desc.set.call(select, v);
  Object.defineProperty(select, 'value', {
    configurable: true,
    get() { return desc.get.call(select); },
    set(v) { desc.set.call(select, v); refresh(); },
  });

  btn.addEventListener('click', () => { menu.hidden ? open() : close(true); });
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault(); open('selected');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault(); open('last');
    } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      typeahead(e.key, true);
    }
  });

  function moveFocus(from, delta) {
    const enabled = optionEls.filter((el) => el.getAttribute('aria-disabled') !== 'true');
    if (!enabled.length) return;
    const i = enabled.indexOf(from);
    const next = enabled[(i + delta + enabled.length) % enabled.length];
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest' });
  }

  function typeahead(char, fromButton = false) {
    clearTimeout(typeTimer);
    typeBuffer += char.toLowerCase();
    typeTimer = setTimeout(() => { typeBuffer = ''; }, 600);
    const opts = entries().filter((e) => e.value !== undefined && !e.disabled);
    const hit = opts.find((e) => e.label.toLowerCase().startsWith(typeBuffer))
      || opts.find((e) => e.label.toLowerCase().startsWith(char.toLowerCase()));
    if (!hit) return;
    if (fromButton && menu.hidden) { choose(hit.value); return; }
    const el = optionEls.find((o) => o.dataset.value === hit.value);
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: 'nearest' });
  }

  menu.addEventListener('keydown', (e) => {
    const cur = document.activeElement;
    if (e.key === 'ArrowDown') { e.preventDefault(); moveFocus(cur, 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveFocus(cur, -1); }
    else if (e.key === 'Home') { e.preventDefault(); moveFocus(optionEls[optionEls.length - 1], 1); }
    else if (e.key === 'End') { e.preventDefault(); moveFocus(optionEls[0], -1); }
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (cur?.dataset?.value !== undefined) choose(cur.dataset.value);
    } else if (e.key === 'Escape') { e.preventDefault(); close(true); }
    else if (e.key === 'Tab') { close(); }
    else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) typeahead(e.key);
  });

  // Clicking the surrounding <label> text forwards to the hidden select;
  // open the custom menu instead of the native one.
  select.addEventListener('click', (e) => { e.preventDefault(); open(); });
  select.addEventListener('change', refresh);

  document.addEventListener('pointerdown', (e) => {
    if (!menu.hidden && !menu.contains(e.target) && !wrap.contains(e.target)) close();
  }, true);
  window.addEventListener('resize', () => { if (!menu.hidden) position(); });
  window.addEventListener('scroll', (e) => {
    if (!menu.hidden && !menu.contains(e.target)) position();
  }, { passive: true, capture: true });

  // Dynamic options / labels (graph nodes, language switch, optgroups).
  new MutationObserver(() => refresh()).observe(select, {
    childList: true, subtree: true, characterData: true, attributes: true,
    attributeFilter: ['label', 'disabled', 'aria-label'],
  });

  const api = { refresh, open, close, button: btn, menu };
  select._dd = api;
  refresh();
  return api;
}

export function enhanceAllSelects(root = document) {
  return [...root.querySelectorAll('select')].map((s) => enhanceSelect(s));
}
