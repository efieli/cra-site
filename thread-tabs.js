// The side menu works as the sidebar of Cra does: every page is a tab with its icon, the C is the pinned tab of this one. A tab can be
// dragged up and down (the others make room, as SidebarDragGap has it), among the pinned ones and back. A right click has the rest:
// pinning, Split View, the colour of the sidebar.
(() => {
  const root = document.documentElement;
  if (root.classList.contains('in-pane')) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wide = matchMedia('(min-width:1000px)'), KEY = 'cra-tabs';
  const el = (tag, name, html = '') => { const e = document.createElement(tag); if (name) e.className = name; e.innerHTML = html; return e; };
  const svg = inner => `<svg viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;
  // Drawn as the ones on the features page: 24 points, a soft fill, one part that moves under the pointer
  const ICONS = {
    'whats-new': '<path class="soft" data-move="tilt" d="M10.2 4.300c.5-1.300 2.100-1.300 2.600 0l1.300 3.600c.3.800.9 1.400 1.700 1.700l3.100 1.200c1.300.5 1.300 2.200 0 2.700l-3.100 1.200c-.8.3-1.400.9-1.700 1.700l-1.300 3.500c-.5 1.300-2.100 1.300-2.600 0l-1.300-3.500c-.3-.8-.9-1.400-1.700-1.700l-3.100-1.200c-1.300-.5-1.300-2.200 0-2.700l3.100-1.200c.8-.3 1.400-.9 1.700-1.700z"/><path data-move="blink" d="M19.600 2.400v3.600M17.800 4.200h3.600"/>',
    features: '<rect class="soft" x="2.800" y="2.800" width="7.800" height="7.800" rx="3"/><rect class="soft" x="13.400" y="13.400" width="7.800" height="7.800" rx="3"/><rect class="soft" x="2.800" y="13.400" width="7.800" height="7.800" rx="3"/><circle class="fill" data-move="pop" cx="17.300" cy="6.700" r="4.700"/>',
    iphone: '<g data-move="tilt"><rect class="soft" x="5.600" y="1.800" width="12.800" height="20.400" rx="4.400"/><path d="M9.900 9.500v.01M14.100 9.500v.01"/><path class="fine" d="M10.300 12.900c1 .9 2.400.9 3.400 0"/></g>',
    'move-from-arc': '<g data-move="go"><path class="soft" d="M1.900 8.200a2.800 2.800 0 0 1 2.800-2.800h6.700a2.800 2.800 0 0 1 2.800 2.800v8.300H4.700a2.800 2.800 0 0 1-2.800-2.800z"/><path class="soft" d="M14.200 9.300h2.700c.9 0 1.700.4 2.200 1.100l2.300 3c.4.500.6 1.100.6 1.700a1.400 1.400 0 0 1-1.400 1.400h-6.400z"/><circle class="fill" cx="6.700" cy="17.600" r="2.500"/><circle class="fill" cx="17.300" cy="17.600" r="2.500"/></g>',
    privacy: '<path class="soft" data-move="pop" d="M10.900 2.500c.7-.3 1.500-.3 2.200 0l5.300 2.100c1.100.5 1.900 1.500 1.900 2.700v4.200c0 4.600-3 8.200-7 9.900-.8.400-1.800.4-2.600 0-4-1.700-7-5.300-7-9.900V7.300c0-1.200.8-2.200 1.900-2.700z"/><path data-move="draw" pathLength="1" d="M8.400 12l2.500 2.500 4.700-5"/>',
    blog: '<g data-move="tilt"><path class="soft" d="M14.700 4a2.900 2.900 0 0 1 4.100 0l.6.600a2.900 2.900 0 0 1 0 4.100L9.900 18.200l-5.500 1.500 1.500-5.500z"/><path d="M12.700 6.200l4.600 4.600"/></g><path data-move="draw" pathLength="1" d="M14 20.800h6.800"/>',
  };
  const CROSS = '<path d="M5 5l14 14M19 5L5 19"/>';

  // The tabs, in the order they were left
  const head = $('.head'), home = $('.home'), nav = $('.links>div'), tiles = el('div', 'tiles'), list = el('div', 'list'), tabs = new Map();
  for (const a of $$('a', nav)) {
    const id = new URL(a.href).pathname.split('/').pop().replace('.html', ''), name = a.textContent, tab = el('div', 'tab');
    a.innerHTML = svg(ICONS[id] || '') + '<span></span>'; $('span', a).textContent = name; a.draggable = false;
    tab.append(a); Object.assign(tab, { id_: id, name_: name, link: a, own: a.origin === location.origin }); tabs.set(id, tab);
  }
  nav.replaceChildren(tiles, list); home.draggable = false;
  const first = [...tabs.keys()], others = (box, but) => $$(':scope>.tab', box).filter(t => t !== but);
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const arrange = ({ pins = [], tabs: order = [] }) => {
    const known = l => [...new Set(l)].filter(id => tabs.has(id)), p = known(pins), o = known(order).filter(id => !p.includes(id));
    tiles.append(...p.map(id => tabs.get(id))); list.append(...[...o, ...first.filter(id => !p.includes(id) && !o.includes(id))].map(id => tabs.get(id))); settle();
  };
  const now_ = () => ({ pins: others(tiles).map(t => t.id_), tabs: others(list).map(t => t.id_) });
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(now_())); } catch {} };
  // FavoritesLayout.columns: as many as fit, shared out evenly when they take more than one row
  const settle = () => {
    const n = tiles.children.length, width = tiles.clientWidth || innerWidth - 52, most = Math.max(1, Math.min(wide.matches ? 4 : 6, Math.floor((width + 8) / 55)));
    tiles.style.setProperty('--cols', n ? Math.ceil(n / Math.ceil(n / most)) : 1);
    $$('.tab', tiles).forEach(t => { t.link.dataset.tip = t.name_; }); $$('.tab', list).forEach(t => delete t.link.dataset.tip);
    dispatchEvent(new Event('tabs'));
  };
  const seat = () => { if (wide.matches) { if (home.parentNode !== tiles) tiles.prepend(home); } else if (home.parentNode !== head) head.prepend(home); if (!wide.matches) { shut(); leaveSplit(); } settle(); };

  // What moves, goes there in the 160 ms of Design.Motion.pinReorder
  const shift = change => {
    const all = [...$$('.tab:not(.gone)', nav), ...$$('.rule')], was = new Map(all.map(t => [t, t.getBoundingClientRect()]));
    change(); settle(); if (calm) return;
    for (const t of all) {
      t.getAnimations().forEach(a => a.id === 'shift' && a.cancel());
      const a = was.get(t), b = t.getBoundingClientRect(); if (!b.width || (Math.abs(a.left - b.left) < .5 && Math.abs(a.top - b.top) < .5)) continue;
      t.animate([{ translate: `${a.left - b.left}px ${a.top - b.top}px` }, { translate: '0 0' }], { duration: 160, easing: 'cubic-bezier(.3,.7,.4,1)', id: 'shift' });
    }
  };
  const put = (tab, box, index) => { const at = others(box, tab)[index] || null; if (tab.parentNode === box && tab.nextElementSibling === at) return; shift(() => box.insertBefore(tab, at)); };
  const pin = (tab, on) => { put(tab, on ? tiles : list, on ? Infinity : 0); save(); };

  // Dragging
  let d = null;
  const lift = () => {
    const r = d.tab.getBoundingClientRect(), g = el('div', 'ghost links', '<div class="list"><div class="tab"></div></div>'); g.firstChild.firstChild.append(d.tab.link.cloneNode(true)); g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
    document.body.append(g); Object.assign(d, { on: true, ghost: g, grab: Math.min(1, (d.x - r.left) / r.width), from: [d.tab.parentNode, d.tab.nextElementSibling] });
    d.tab.classList.add('gone'); root.classList.add('lifting'); d.tab.setPointerCapture(d.id); shut(); place(d.x, d.y);
  };
  const place = (x, y) => {
    d.x = x; d.y = y; const { tab, ghost } = d;
    {
      const T = tiles.getBoundingClientRect(), L = list.getBoundingClientRect(), pinned = T.height ? y < T.bottom + 7 : y < L.top - 2;
      if (pinned) {
        const n = tiles.children.length, cols = +tiles.style.getPropertyValue('--cols') || 1, off = home.parentNode === tiles ? 1 : 0, h = tiles.firstElementChild?.offsetHeight || 47, w = (T.width + 8) / cols;
        const row = Math.max(0, Math.floor((y - T.top) / (h + 8))), col = Math.max(0, Math.min(cols - 1, Math.floor((x - T.left) / w)));
        put(tab, tiles, Math.max(0, Math.min(n, row * cols + col) - off));
      } else {
        const h = $('.tab', list)?.offsetHeight || 40, gap = parseFloat(getComputedStyle(list).rowGap) || 0;
        put(tab, list, Math.max(0, Math.min(others(list, tab).length, Math.floor((y - L.top) / (h + gap)))));
      }
      const r = tab.getBoundingClientRect(); ghost.style.width = tab.offsetWidth + 'px'; ghost.style.height = tab.offsetHeight + 'px'; ghost.firstChild.className = pinned ? 'tiles' : 'list'; if (!r.width) return;
    }
    const w = parseFloat(ghost.style.width), h = parseFloat(ghost.style.height); ghost.style.translate = `${x - w * d.grab}px ${y - h / 2 - 9}px`;
  };
  const drop = (keep, e) => {
    const was = d; if (!was) return; clearTimeout(was.wait); d = null; if (!was.on) return;
    const { tab, ghost } = was; root.classList.remove('lifting');
    const back = () => was.from[0].insertBefore(tab, was.from[1]);
    if (keep) save(); else shift(back);
    const stop = e => { e.preventDefault(); e.stopPropagation(); }; tab.addEventListener('click', stop, true); setTimeout(() => tab.removeEventListener('click', stop, true), 60);
    const done = () => { ghost.remove(); tab.classList.remove('gone'); };
    if (calm) done(); else { const r = tab.getBoundingClientRect(); Object.assign(ghost.style, { transition: 'translate .16s cubic-bezier(.3,.7,.4,1),width .16s,height .16s', translate: `${r.left}px ${r.top}px`, width: r.width + 'px', height: r.height + 'px' }); setTimeout(done, 170); }
    if (was.touch && !was.moved && e) menu(tab, was.x, was.y); // a long press let go where it was
  };
  nav.addEventListener('pointerdown', e => {
    const tab = e.target.closest('.tab'); if (!tab || d || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    d = { tab, id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, touch: e.pointerType !== 'mouse' };
    if (d.touch) d.wait = setTimeout(() => d && lift(), 380);
  });
  addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return; const far = Math.hypot(e.clientX - d.sx, e.clientY - d.sy);
    if (!d.on) { if (d.touch) { if (far > 9) drop(false); return; } if (!e.buttons) return drop(false); if (far < 4) return; lift(); }
    if (far > 6) d.moved = true; if (d.moved || !d.touch) place(e.clientX, e.clientY);
  });
  addEventListener('pointerup', e => { if (d?.id === e.pointerId) drop(true, e); }); addEventListener('pointercancel', e => { if (d?.id === e.pointerId) drop(false); });
  nav.addEventListener('touchmove', e => { if (d?.on && e.cancelable) e.preventDefault(); }, { passive: false });
  nav.addEventListener('dragstart', e => e.preventDefault());
  nav.addEventListener('keydown', e => {
    const tab = e.target.closest('.tab'), by = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!tab || !by) return; e.preventDefault();
    const all = [...others(tiles), ...others(list)], i = all.indexOf(tab);
    if (!e.altKey) return all[i + by]?.link.focus();
    const box = tab.parentNode, j = others(box).indexOf(tab) + by; if (j < 0 && box === list) put(tab, tiles, Infinity); else if (j >= others(box).length && box === tiles) put(tab, list, 0); else if (j >= 0) put(tab, box, j);
    save(); tab.link.focus();
  });

  // The menus
  let cm = null, over = null;
  const shut = () => { cm?.remove(); cm = null; if (over) over.hidden = true; };
  const show = (items, x, y) => {
    shut(); cm = el('div', 'cm'); cm.setAttribute('role', 'menu');
    for (const it of items.filter(Boolean)) { if (it === '-') { cm.append(el('hr')); continue; } const b = el('button'); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.textContent = it[0]; b.addEventListener('click', () => { shut(); it[1](); }); cm.append(b); }
    document.body.append(cm); const w = cm.offsetWidth, h = cm.offsetHeight; cm.style.left = Math.max(8, Math.min(x, innerWidth - w - 8)) + 'px'; cm.style.top = Math.max(8, Math.min(y, innerHeight - h - 8)) + 'px';
    cm.addEventListener('keydown', e => { const b = $$('button', cm), i = b.indexOf(document.activeElement), to = { ArrowDown: i + 1, ArrowUp: i < 0 ? b.length - 1 : i - 1 }[e.key]; if (to !== undefined) { e.preventDefault(); b[(to + b.length) % b.length].focus(); } });
    cm.tabIndex = -1; cm.focus({ preventScroll: true });
  };
  const tint = (x, y) => [['Edit Theme Color…', () => colour(x, y)], root.classList.contains('skinned') && ['Reset Theme Color', () => window.craReset?.()]];
  const menu = (tab, x, y) => {
    const id = tab?.id_, pane = tab && S.find(p => p.id === id);
    show(tab ? [['Open in New Tab', () => window.open(tab.link.href, '_blank', 'noopener')], tab.own && wide.matches && (pane ? ['Close Split', () => close(pane)] : ['Open in Split View', () => beside(id)]), ['Copy Link', () => navigator.clipboard?.writeText(tab.link.href).catch(() => {})], '-',
      tab.parentNode === tiles ? ['Unpin', () => pin(tab, false)] : ['Pin Tab', () => pin(tab, true)], '-', ...tint(x, y)]
      : [...tint(x, y), localStorage.getItem(KEY) && '-', localStorage.getItem(KEY) && ['Put the Tabs Back', () => { shift(() => arrange({})); try { localStorage.removeItem(KEY); } catch {} }]], x, y);
  };
  head.addEventListener('contextmenu', e => { e.preventDefault(); if (d?.touch) return; drop(false); menu(e.target.closest('.tab'), e.clientX, e.clientY); });
  addEventListener('pointerdown', e => { if ((cm || (over && !over.hidden)) && !e.target.closest('.cm,.pick')) shut(); }, true);
  addEventListener('blur', () => shut()); addEventListener('resize', () => shut());
  addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (d) return drop(false); if (cm || (over && !over.hidden)) { e.stopImmediatePropagation(); shut(); } }, true);

  // The colour of the sidebar, in Cra's own editor: the one further down the page, once more
  const hex = c => { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return '#' + [...x.getImageData(0, 0, 1, 1).data].slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase(); };
  const colour = (x, y) => {
    const big = .9, w = 355 * big, h = 503 * big;
    if (!over) { over = el('div', 'pick', '<div class="win" hidden><div class="paint"><i></i></div></div>'); over.dataset.quiet = ''; over.style.width = w + 'px'; over.style.height = h + 'px'; document.body.append(over); window.themeEditor(over); over.wheel.site = t => window.craSkin?.(t, true); }
    over.hidden = false;
    over.style.left = Math.max(8, Math.min(wide.matches ? head.getBoundingClientRect().right + 6 : (innerWidth - w) / 2, innerWidth - w - 8)) + 'px'; over.style.top = Math.max(8, Math.min(y - 60, innerHeight - h - 10)) + 'px';
    const kept = window.craSkin?.pad; over.wheel.wear(kept || { key: [hex(getComputedStyle(home).getPropertyValue('--band').trim() ? getComputedStyle($('.frame'), '::before').backgroundColor : getComputedStyle(root).getPropertyValue('--blue'))], wheel: 'across', held: null, intensity: 1, noise: .3, texture: 'grain', mode: 'light' }, true);
    const card = over.wheel.card; card.classList.remove('pop'); card.classList.add('wait'); void card.offsetWidth; card.classList.add('pop'); card.classList.remove('wait'); setTimeout(() => card.classList.remove('pop'), 600);
  };

  // Split View
  const S = [], MOST = 4; let sv = null; // the panes, each with its share `f`
  // The mark of the open tab slides to the next one as Cra's does (CraCore, SelectionGlide): 165 ms on a quick ease-out, and a slide
  // under way turns from where it has got to. With more than one tab open, as in Split View, it jumps
  const open_ = () => [home, ...tabs.values()].filter(t => t.classList.contains('on')), fill = t => t === home ? home : t.link; let from_ = null, slide = null;
  const seen = t => { const c = getComputedStyle(fill(t), '::before'), b = t.getBoundingClientRect(), m = new DOMMatrix(c.transform === 'none' ? '' : c.transform); return { x: b.left + parseFloat(c.left) + m.e, y: b.top + parseFloat(c.top) + m.f, w: parseFloat(c.width) * m.a, h: parseFloat(c.height) * m.d }; };
  const glide = () => {
    const was = from_, now = open_(); from_ = null; if (now.length === 1 && now[0] === was.tab) { if (!slide) nav.classList.remove('glides'); return; }
    slide?.cancel(); slide = null; $$('.slides', nav).forEach(t => t.classList.remove('slides')); if (now.length !== 1) return nav.classList.remove('glides');
    const t = now[0], a = was.at, b = seen(t); if (!(a.w > 0 && a.h > 0 && b.w > 0 && b.h > 0)) return nav.classList.remove('glides');
    t.classList.add('slides'); const s = slide = fill(t).animate([{ transformOrigin: '0 0', transform: `translate(${a.x - b.x}px,${a.y - b.y}px) scale(${a.w / b.w},${a.h / b.h})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 165, easing: 'cubic-bezier(.23,1,.32,1)', pseudoElement: '::before' });
    s.onfinish = () => { if (slide !== s) return; slide = null; t.classList.remove('slides'); nav.classList.remove('glides'); };
  };
  const marks = () => {
    const on = S.length ? S.map(p => p.id) : ['home'], was = open_(); // going from page to page marks the C in between: only where it ends counts
    if (!from_ && !calm && wide.matches && was.length === 1) { from_ = { tab: was[0], at: seen(was[0]) }; nav.classList.add('glides'); queueMicrotask(glide); }
    home.classList.toggle('on', on.includes('home')); for (const [id, t] of tabs) t.classList.toggle('on', on.includes(id));
  };
  const pane = (id, f, href = tabs.get(id)?.link.href, title = tabs.get(id)?.name_ || 'Download') => {
    const e = el('div', 'svp', id === 'home' ? '' : svg(ICONS[id] || '')), frame = el('iframe'), bar = el('div', 'svc'), p = { id, f, el: e, frame }, name = id === 'home' ? 'Home' : title;
    frame.title = name; frame.src = id === 'home' ? location.pathname + '?pane' : href;
    for (const [what, icon, go] of [[`Close ${name}`, CROSS, () => close(p)], [`Show only ${name}`, '<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>', () => only(p)]]) { const b = el('button', '', svg(icon)); b.type = 'button'; b.dataset.tip = what; b.setAttribute('aria-label', what); b.addEventListener('click', go); bar.append(b); }
    frame.addEventListener('load', () => { // whoever goes to another page inside it takes the mark along
      try { const at = frame.contentWindow.location.pathname.split('/').pop().replace('.html', ''); p.id = tabs.has(at) ? at : /^(thread|index|)$/.test(at) ? 'home' : at; if (id === 'home' && !p.ready) { const w = frame.contentWindow, top = scrollY / Math.max(1, root.scrollHeight - innerHeight); if (top > .002) w.requestAnimationFrame(() => w.scrollTo(0, top * (w.document.documentElement.scrollHeight - w.innerHeight))); } } catch {}
      if (p.id === 'home' && id !== 'home' && sv?.classList.contains('one')) return goHome();
      if (id !== 'home') dress(frame); p.ready = true; e.classList.add('here'); marks(); if (sv?.classList.contains('one')) { try { document.title = frame.contentDocument.title; } catch {} }
    });
    e.style.setProperty('--f', f); e.append(frame, bar); return p;
  };
  const bars = () => { // the spaces between them; the panes stay where they are, or their pages would load again
    $$(':scope>.svb', sv).forEach(b => b.remove());
    S.slice(1).forEach((p, i) => {
      const b = el('div', 'svb'), a = S[i], share = v => { const all = a.f + p.f; a.f = Math.max(.16 * all, Math.min(.84 * all, v)); p.f = all - a.f; [a, p].forEach(s => s.el.style.setProperty('--f', s.f)); };
      b.tabIndex = 0; b.setAttribute('role', 'separator'); b.setAttribute('aria-label', 'Resize the split'); b.setAttribute('aria-orientation', 'vertical');
      b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); b.classList.add('held'); root.classList.add('sizing'); e.preventDefault(); });
      b.addEventListener('pointermove', e => { if (!b.classList.contains('held')) return; const r = a.el.getBoundingClientRect(), q = p.el.getBoundingClientRect(), s = r.left; share((e.clientX - s) / (q.right - s) * (a.f + p.f)); });
      b.addEventListener('lostpointercapture', () => { b.classList.remove('held'); root.classList.remove('sizing'); }); b.addEventListener('dblclick', () => share((a.f + p.f) / 2));
      b.addEventListener('keydown', e => { const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (by) { e.preventDefault(); share(a.f + by * .05 * (a.f + p.f)); } });
      sv.insertBefore(b, p.el);
    });
  };
  const beside = id => {
    if (!wide.matches || S.some(p => p.id === id)) return;
    if (!S.length) { sv = el('div', 'sv'); document.body.append(sv); const h = pane('home', 1); S.push(h); sv.append(h.el); root.classList.add('split-on'); }
    if (S.length >= MOST) S.pop().el.remove(); // the last one gives its place
    const p = pane(id, S.reduce((n, s) => n + s.f, 0) / S.length); S.push(p); sv.append(p.el);
    sv.classList.remove('one'); bars(); marks();
  };
  const leaveSplit = () => {
    if (!S.length) return; const h = S.find(p => p.id === 'home'); let top = null; document.title = named; try { const w = h.frame.contentWindow; top = w.scrollY / Math.max(1, w.document.documentElement.scrollHeight - w.innerHeight); } catch {}
    sv.remove(); sv = null; S.length = 0; root.classList.remove('split-on'); marks(); if (top !== null) scrollTo({ top: top * (root.scrollHeight - innerHeight), behavior: 'instant' });
  };
  const only = p => { if (p.id === 'home') return leaveSplit(); let to = tabs.get(p.id)?.link.href; try { to = p.frame.contentWindow.location.href; } catch {} location.href = to; };
  const close = p => { const i = S.indexOf(p); if (i < 0) return; if (S.length === 2) return only(S[1 - i]); S.splice(i, 1); p.el.remove(); bars(); marks(); };
  // Until they are made over like this page, the others open inside the card, beside the same menu, which then is the only one
  const named = document.title, PAGES = /^(whats-new|features|iphone|move-from-arc|privacy|download)$/, pageOf = url => url.pathname.split('/').pop().replace('.html', '');
  const dress = frame => { try {
    const doc = frame.contentDocument, style = doc.createElement('style'); style.textContent = '.top.grain{display:none!important}'; doc.head.append(style);
    doc.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (a && !a.target && /^http/.test(a.protocol) && a.origin !== location.origin) a.target = '_top'; }, true); // other sites do not let themselves be put in a frame
    frame.contentWindow.addEventListener('pagehide', () => frame.parentNode?.classList.remove('here'));
  } catch {} };
  const enter = (id, href, title) => {
    if (S.length) leaveSplit(); sv = el('div', 'sv one'); document.body.append(sv); const p = pane(id, 1, href, title); S.push(p); sv.append(p.el); root.classList.add('split-on'); marks();
  };
  const goHome = push => { leaveSplit(); if (location.hash.startsWith('#/')) history[push ? 'pushState' : 'replaceState'](null, '', location.pathname + location.search); };
  const byHash = () => { const id = location.hash.match(/^#\/([\w-]+)$/)?.[1]; if (id && PAGES.test(id) && wide.matches) { if (!(S.length === 1 && S[0].id === id)) enter(id, id + '.html', tabs.get(id)?.name_); } else if (sv?.classList.contains('one')) leaveSplit(); };
  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || !wide.matches || a.origin !== location.origin) return;
    const id = pageOf(a); if (!PAGES.test(id) || a.hash) return; e.preventDefault(); if (S.length === 1 && S[0].id === id) return; enter(id, a.href, tabs.get(id)?.name_); history.pushState(null, '', '#/' + id);
  });
  addEventListener('popstate', byHash);
  home.addEventListener('click', e => { if (S.length) { e.preventDefault(); goHome(true); } });

  // The C is Cra's own, and a right click (or a long press) puts on the next of its icons, as the app's settings do, with a sidebar
  // in the colours of that one. The pieces are those of the official logo: below, on the left below, on the left above, on top
  const ARCS = ['M23 47.59A18 18 0 0 0 43.08 46.18', 'M14.04 30.74A18 18 0 0 0 24.68 48.44', 'M25.26 15.31A18 18 0 0 0 14.01 32.63', 'M43.08 17.82A18 18 0 0 0 23.55 16.11'];
  const LOGOS = [['Original'], ['Candy', , , ['#F3B6CF', '#B9A2EE', '#FFC9AE'], 'light'], ['Canary', '#fff', ['#3a22c0', '#1650cf', '#3a7bff', '#3f2bd0'], ['#FF6F7C', '#FFA67E', '#F58BC0'], 'light'], ['Colorful', '#2f0c86', ['#ffb37c', '#f4687a', '#e637a4', '#8a3ae6'], ['#1B0F6B', '#5A1A9A', '#A02A86'], 'dark'],
    ['Schoolbook', '#fff', ['#cc4aa2', '#ff9a2e', '#3f74f0', '#16c98a'], ['#F8DC8C', '#F7B58E', '#B5DFC0'], 'light'], ['Midnight', '#fff', ['#f6c34a', '#4fbe7e', '#f0574f', '#3f6df5'], ['#23262D', '#33406B', '#1F4A4A'], 'dark'], ['Violet', '#2b1280', ['#e6ab80', '#dd3068', '#bd2aa8', '#6b4df0'], ['#2A0A78', '#5B1FB0', '#9A2590'], 'dark']];
  const LOOK = 'cra-icon', drawn = ([, rim, inks]) => inks ? `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke-linecap="round">${rim ? `<g stroke="${rim}" stroke-width="19">${ARCS.map(a => `<path d="${a}"/>`).join('')}</g>` : ''}<g stroke-width="${rim ? 12 : 17}">${inks.map((c, i) => `<path d="${ARCS[i]}" stroke="${c}"/>`).join('')}</g></g></svg>` : '';
  let worn = 0;
  // The new colours run along the C from its lower end to the upper one, over the old ones, which go as they come
  const turn = (old, next) => {
    const a = old.getBoundingClientRect(), b = home.getBoundingClientRect(); old.classList.add('was'); old.style.cssText = `left:${a.left - b.left}px;top:${a.top - b.top}px`; old.before(next); next.classList.add('comes');
    setTimeout(() => { old.remove(); next.classList.remove('comes'); }, 900);
  };
  // Its theme goes out from the logo over the rest: what was there lies on top, and opens in a soft ring that grows from it
  const frame = $('.frame'); let washes = 0;
  const when = far => { // at what part of its time the ring (cubic-bezier(.45,.05,.45,1) in thread.css) is so far
    let lo = 0, hi = 1, m = .5; const on = (a, b) => 3 * m * (1 - m) ** 2 * a + 3 * m * m * (1 - m) * b + m ** 3;
    for (let n = 0; n < 16; n++) { if (on(.05, 1) < far) lo = m; else hi = m; m = (lo + hi) / 2; } return on(.45, .45);
  };
  // What the theme leaves over the page goes from one colour into the next: the old one fades out from as strong as it is just now,
  // while the new one comes up. `lit` is how it was last seen, for when its theme has gone already
  const glow = $('.spill'); let lit = null, rise = null, fading = 0;
  const glowing = () => { const s = glow && getComputedStyle(glow); return s && s.display !== 'none' ? { image: s.backgroundImage, filter: s.filter, opacity: +s.opacity } : null; };
  const fadeGlow = (was = glowing()) => {
    if (!glow || calm) return; fading = performance.now(); const how = { duration: 1250, delay: 120, easing: 'cubic-bezier(.45,.05,.45,1)', fill: 'both' };
    if (was && was.opacity > .01) { const old = el('div', 'spill was'); old.style.cssText = `display:block;background-image:${was.image};filter:${was.filter}`; glow.before(old); old.animate([{ opacity: was.opacity }, { opacity: 0 }], how).finished.catch(() => {}).then(() => old.remove()); }
    rise?.cancel(); const mine = rise = glow.animate([{ opacity: 0 }, {}], how); mine.finished.then(() => mine.cancel(), () => {});
  };
  addEventListener('skinned', () => { const now = glowing(); if (performance.now() - fading > 100 && !!now !== !!lit) fadeGlow(now ? null : lit); requestAnimationFrame(() => { lit = glowing(); if (lit) lit.opacity = parseFloat(getComputedStyle(root).getPropertyValue('--glow')) || .5; }); });
  const wash = () => {
    const at = getComputedStyle(frame, '::before'), c = $('svg', home).getBoundingClientRect(), x = c.left + c.width / 2, y = c.top + c.height / 2, over = el('i', 'wash'), was = el('b');
    for (const k of ['backgroundImage', 'backgroundColor', 'backgroundSize', 'backgroundPosition', 'backgroundRepeat']) was.style[k] = at[k];
    was.style.setProperty('--x', x + 'px'); was.style.setProperty('--y', y + 'px'); was.style.setProperty('--far', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 360 + 'px');
    fadeGlow();
    // Letters and icons change each as the ring goes past it, not all of them at the end
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 360;
    for (const part of $$('.tab a,.tab a svg,.tab a span,.rule,.stars svg,.stars>span,.look span,.look i,.systems .sys,.get', head)) { const b = part.getBoundingClientRect(); part.style.setProperty('--d', Math.round(180 + 1350 * when((Math.hypot(b.left + Math.min(b.width, 90) / 2 - x, b.top + b.height / 2 - y) + 150) / far) - 190) + 'ms'); }
    over.append(was); frame.prepend(over); root.classList.add('washing'); washes++;
    setTimeout(() => { over.remove(); if (!--washes) root.classList.remove('washing'); }, 1700);
  };
  const wearLogo = (n, paint) => {
    worn = n; home.querySelectorAll('.was').forEach(e => e.remove()); const logo = LOGOS[n], old = $('svg', home), next = el('span', '', drawn(logo) || `<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#${n ? 'mark' : 'mark-original'}"/></svg>`).firstChild; home.dataset.icon = logo[0]; if (!paint || calm) old.replaceWith(next);
    if (!paint) return; try { sessionStorage.setItem(LOOK, n); } catch {}
    if (!calm) { wash(); turn(old, next); }
    window.craWear?.(logo[3] && { key: [...logo[3]], wheel: 'across', held: null, intensity: 1, noise: .3, texture: 'grain', mode: logo[4] });
  };
  const another = () => { shut(); wearLogo((worn + 1) % LOGOS.length, true); };
  let first_ = null; try { first_ = sessionStorage.getItem(LOOK); } catch {} // the one the site opens with, until another is put on
  wearLogo(first_ !== null && LOGOS[+first_] ? +first_ : Math.max(0, LOGOS.findIndex(l => l[0] === window.Theme?.start?.icon)));
  let press = 0, pressed = false; const unpress = () => clearTimeout(press);
  home.addEventListener('pointerdown', e => { pressed = false; if (e.pointerType !== 'mouse') press = setTimeout(() => { pressed = true; another(); }, 480); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => home.addEventListener(t, unpress));
  home.addEventListener('click', e => { if (pressed) { e.preventDefault(); e.stopImmediatePropagation(); pressed = false; } }, true);
  home.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); unpress(); if (!pressed) another(); }); // a long press already did it

  // Light or dark words, whichever the sidebar has now
  const swab = document.body.appendChild(el('i')); swab.hidden = true; // the letters' colour as it is going to be, whatever is on its way there
  const tone = () => { swab.style.color = root.classList.contains('skinned') ? 'var(--skin-on)' : 'var(--on)'; const c = getComputedStyle(swab).color.match(/[\d.]+/g).map(Number); root.classList.toggle('pale', .3 * c[0] + .59 * c[1] + .11 * c[2] < 128); };
  ['dressed', 'skinned', 'themechange'].forEach(type => addEventListener(type, () => requestAnimationFrame(tone)));


  arrange(read()); seat(); marks(); tone(); byHash(); wide.addEventListener('change', seat); addEventListener('resize', settle);
})();
