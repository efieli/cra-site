// The spaces of the page, set on the page itself, as in the fichário: the cursor over an empty place shows it and its measure. A
// click on its − half or its + half changes it (held down it goes on, with Shift it goes further); pulling the space or its label,
// and the arrow keys, do too. What is kept is how much each one differs from the site's own (theme.js), apart for a computer and for
// a phone, so that the page still adapts to every width.
const $ = (s, o = document) => o.querySelector(s), $$ = (s, o = document) => [...o.querySelectorAll(s)];
const R = e => { const r = e?.getBoundingClientRect(); return r && (r.width || r.height) ? r : null; };
// A picture without what is cut off it
const seen = e => { const r = R(e); if (!r) return r; const c = getComputedStyle(e), p = e.clientLeft * (parseFloat(c.scale) || 1), n = k => parseFloat(c.getPropertyValue('--cut-' + k)) || 0, w = r.width - 2 * p, h = r.height - 2 * p, left = r.left + p + w * n('l'), right = r.right - p - w * n('r'), top = r.top + p + h * n('t'), bottom = r.bottom - p - h * n('b'); return { left, right, top, bottom, width: right - left, height: bottom - top }; };
const v = (k, x0, x1, y0, y1) => ({ k, axis: 'y', x: Math.min(x0, x1), y: y0, w: Math.abs(x1 - x0), h: y1 - y0 }), l = (k, x0, x1, y0, y1, side = 1) => ({ k, axis: 'x', side, x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
const pads = (r, e) => { const c = getComputedStyle(e); return { top: r.top + parseFloat(c.paddingTop), bottom: r.bottom - parseFloat(c.paddingBottom), left: r.left + parseFloat(c.paddingLeft), right: r.right - parseFloat(c.paddingRight) }; };

export function gaps(slim) {
  const out = [], add = g => { if (g && g.w >= 0 && g.h >= 0) out.push(g); }, page = R($('main')), X0 = page.left, X1 = page.right;
  const sides = (r, y0, y1) => { add(l('side', X0, r.left, y0, y1)); add(l('side', r.right, X1, y0, y1, -1)); };
  const hero = $('.hero'), H = R(hero), h1 = R($('h1')), p = R($('.hero p')), go = R($('.hero .go')), win = seen($('.look-at .pic')), box = pads(H, hero);
  add(v('heroT', box.left, box.right, H.top, h1.top)); add(v('heroP', box.left, h1.right, R($('.byline')).bottom, p.top)); add(v('heroB', box.left, h1.right, p.bottom, go.top)); add(v('heroW', box.left, box.right, go.bottom, win.top)); sides(box, H.top, H.bottom);
  $$('.bit').forEach((bit, i) => {
    const r = R(bit), b = pads(r, bit), words = R($('.words', bit)), pane = seen($('.pane', bit)), t = R($('h2', bit)), s = R($('.words p', bit)), a = words.left <= pane.left ? words : pane, z = a === words ? pane : words;
    add(v('bit' + (i + 1), b.left, b.right, r.top, Math.min(words.top, pane.top))); add(v('under', words.left, words.right, t.bottom, s.top)); sides(b, r.top, r.bottom);
    if (slim) add(v('apart', b.left, b.right, words.bottom, pane.top)); else add(l('apart', a.right, z.left, Math.min(a.top, z.top), Math.max(a.bottom, z.bottom)));
  });
  const plain = $('.plain'), P = R(plain), pb = pads(P, plain), ph = R($('h2', plain)), facts = $$('.facts li').map(R), last = R($$('.bit').at(-1));
  add(v('plainO', X0, X1, last.bottom, P.top)); add(v('plainT', pb.left, pb.right, P.top, ph.top)); add(v('plainM', pb.left, pb.right, ph.bottom, facts[0].top)); add(v('plainB', pb.left, pb.right, Math.max(...facts.map(f => f.bottom)), P.bottom)); sides(pb, P.top, P.bottom);
  facts.slice(1).forEach((f, i) => add(slim ? v('facts', f.left, f.right, facts[i].bottom, f.top) : l('facts', facts[i].right, f.left, f.top, Math.max(f.bottom, facts[i].bottom))));
  const voices = $('.voices'), V = R(voices), vb = pads(V, voices), st = $$('.stick').map(e => e.style.getPropertyValue('--dy') ? null : R(e)).filter(Boolean), q = $$('.quotes blockquote'), Q = q.map(R), top = V.top + parseFloat(getComputedStyle($('.stick')).top);
  if (st.length) { add(v('voicesT', vb.left, vb.right, V.top, top)); add(v('voicesM', vb.left, vb.right, Math.max(...st.map(r => r.bottom)), Q[0].top)); } sides(vb, V.top, V.bottom);
  const cols = slim ? 1 : 2; Q.forEach((r, i) => { if (Q[i + cols]) add(v('quotesR', r.left, r.right, r.bottom, Q[i + cols].top)); if (!slim && i % 2 === 0 && Q[i + 1]) add(l('quotesC', r.right, Q[i + 1].left, r.top, Q[i + 1].bottom)); add(v('quotesA', r.left, r.right, R($('p', q[i])).bottom, R($('a', q[i])).top)); });
  const end = $('.end'), E = R(end), eb = pads(E, end), c = R($('cra-juggle', end)), eh = R($('h2', end)), btn = R($('.get-box', end));
  add(v('endT', eb.left, eb.right, E.top, c.top)); add(v('endC', eb.left, eb.right, c.bottom, eh.top)); add(v('endM', eb.left, eb.right, eh.bottom, btn.top)); { const t = R($('.end .fits')), m = R($('.end .backers')); add(v('fits', eb.left, eb.right, btn.bottom, t.top)); add(v('backers', eb.left, eb.right, t.bottom, m.top)); add(v('whoT', eb.left, eb.right, m.top, R($('.end .who')).top)); add(v('endB', eb.left, eb.right, R($('.end .sea')).bottom, E.bottom)); }
  const foot = $('footer'), F = R(foot), fb = pads(F, foot); add(v('footT', fb.left, fb.right, F.top, fb.top)); add(v('footB', fb.left, fb.right, fb.bottom, F.bottom));
  if (matchMedia('(min-width:1000px)').matches) {
    const from = out.length, head = $('.head'), h = pads(R(head), head), home = R($('.tiles')) || R($('.home')), a = $$('.list .tab').map(R).filter(Boolean), rule = R($('.rule')), look = R($('.stars')), x = [R(head).left, R(head).right];
    add(v('menuT', ...x, R(head).top, home.top)); if (a[0]) add(v('menuL', ...x, home.bottom, a[0].top)); a.slice(1).forEach((r, i) => add(v('menuI', h.left, h.right, a[i].bottom, r.top)));
    add(v('menuR', ...x, (a.at(-1) || home).bottom, rule.top)); add(v('menuS', ...x, rule.bottom, look.top)); out.slice(from).forEach(g => { g.menu = true; });
  }
  return out;
}

const MIN = 9, grown = g => { const a = g.axis === 'y' ? Math.max(0, MIN - g.h) / 2 : 0, c = g.axis === 'x' ? Math.max(0, MIN - g.w) / 2 : 0; return { x: g.x - c, y: g.y - a, w: g.w + c * 2, h: g.h + a * 2 }; };
const SKIP = '.pf,.ticker,#ed,#edback,#cel,.toast,.head :is(.home,.look,.stars,.tab,.get-box),.cm,.pick,.sv,main :is(a,button,.stick),footer a,.pic,.ed,cra-juggle,input,[contenteditable]';
const inside = (g, x, y) => { const q = grown(g); return x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h; };
export const size = g => g.axis === 'y' ? g.h : g.w;

// o = { h, names, slim(): on a phone, get(k), set(k, how much more or less | null), done(), free(): may it act now }
export function spacing(o) {
  const { h } = o; let on = false, now = null, idx = 0, box = null, at = null, raf = 0, drag = null, rest = 0;
  const same = () => { const L = gaps(o.slim()).filter(g => g.k === now); return L[idx] || L[0]; };
  const put = n => o.set(now, n == null ? null : Math.round(n));
  const step = d => { const g = now && same(); if (!g) return; d = Math.max(-size(g), d); if (Math.round(d)) put(o.get(now) + d); };
  const pull = (g, e, d) => put(d.v + Math.max(-d.s, g.axis === 'y' ? e.clientY - d.y : (e.clientX - d.x) * g.side));
  function build() {
    const b = (t, label, fn) => h('button', { type: 'button', title: label, 'aria-label': label, onclick: e => { e.stopPropagation(); fn(); o.done(); } }, t);
    const name = h('b'), px = h('output'), tag = h('div', { class: 'vt' }, name, px, b('−', 'Diminuir', () => step(-1)), b('+', 'Aumentar', () => step(1)), b('↺', 'Voltar à medida original', () => put(null)));
    tag.addEventListener('pointerdown', e => {
      e.stopPropagation(); if (e.button || e.target.closest('button')) return; e.preventDefault(); const g = same(); if (!g) return; tag.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, v: o.get(now), s: size(g) }; box.classList.add('pulled');
      tag.onpointermove = m => pull(g, m, drag);
      tag.onpointerup = tag.onpointercancel = () => { tag.onpointermove = tag.onpointerup = tag.onpointercancel = null; drag = null; box?.classList.remove('pulled'); o.done(); };
    });
    const half = t => h('s', { 'aria-hidden': 'true' }, h('u', {}, t)), less = half('−'), more = half('+');
    box = h('div', { class: 'vao', lang: 'pt-BR' }, h('i'), less, more, tag); box.parts = { name, px, tag, less, more }; document.body.append(box);
  }
  // In a wide space the left half takes away and the right one adds; in a tall one, the lower and the upper. Of what is seen of it
  const halves = g => { const q = grown(g), p = R(g.menu ? $('.head') : $('main')), x0 = Math.max(q.x, p.left), x1 = Math.min(q.x + q.w, p.right), y0 = Math.max(q.y, 0), y1 = Math.min(q.y + q.h, innerHeight); return { q, x0, x1, y0, y1, xm: (x0 + x1) / 2, ym: (y0 + y1) / 2 }; };
  const way = (g, x, y) => { const c = halves(g); return g.axis === 'y' ? (x < c.xm ? -1 : 1) : y > c.ym ? -1 : 1; };
  function follow() {
    raf = 0; if (!now) return; const g = same(); if (!g || (!drag && (g.y + g.h < 0 || g.y > innerHeight))) return leave(); if (!box?.isConnected) build(); document.documentElement.classList.add('ongap');
    const c = halves(g), { q } = c, { name, px, tag, less, more } = box.parts, lit = way(g, at.x, at.y); Object.assign(box.style, { transform: `translate(${q.x}px,${q.y}px)`, width: q.w + 'px', height: q.h + 'px' }); box.dataset.axis = g.axis;
    const area = (e, x0, x1, y0, y1, d) => { Object.assign(e.style, { left: x0 - q.x + 'px', top: y0 - q.y + 'px', width: Math.max(0, x1 - x0) + 'px', height: Math.max(0, y1 - y0) + 'px' }); e.classList.toggle('on', lit === d); };
    if (g.axis === 'y') { area(less, c.x0, c.xm, c.y0, c.y1, -1); area(more, c.xm, c.x1, c.y0, c.y1, 1); } else { area(more, c.x0, c.x1, c.y0, c.ym, 1); area(less, c.x0, c.x1, c.ym, c.y1, -1); }
    name.textContent = o.names[now]; px.textContent = Math.round(size(g)) + ' px';
    // The label is just outside the space, so that it does not lie over the − and the +, and never off the screen
    const w = tag.offsetWidth, k = tag.offsetHeight, page = R(g.menu ? $('.head') : $('main')), X0 = page.left + 6, X1 = (g.menu ? innerWidth : page.right) - 6, mid = (a, lo, hi) => Math.max(lo, Math.min(hi, a)); let cx, cy;
    if (g.axis === 'x') { cy = mid(at.y - k / 2, c.y0 + 4, c.y1 - k - 4); cx = g.side < 0 ? q.x - w - 6 : q.x + q.w + 6; }
    else if (g.menu) { cx = q.x + q.w + 8; cy = (c.y0 + c.y1 - k) / 2; }
    else { cx = (c.x0 + c.x1 - w) / 2; cy = c.y0 - k - 5 >= 4 ? c.y0 - k - 5 : c.y1 + k + 5 <= innerHeight - 4 ? c.y1 + 5 : c.y0 + 4; }
    tag.style.transform = `translate(${mid(cx, X0, X1 - w) - q.x}px,${mid(cy, 4, innerHeight - k - 4) - q.y}px)`; raf = requestAnimationFrame(follow);
  }
  function leave() { now = null; document.documentElement.classList.remove('ongap'); cancelAnimationFrame(raf); raf = 0; box?.remove(); box = null; }
  function hit(x, y, t) {
    if (t?.closest?.('.vao')) return true; if (!t?.closest || t.closest(SKIP) || !o.free()) return false;
    const all = gaps(o.slim()), menu = !!t.closest('.head'), L = all.filter(g => !!g.menu === menu && inside(g, x, y)).sort((a, b) => a.w * a.h - b.w * b.h)[0]; if (!L) return false;
    const i = all.filter(g => g.k === L.k).indexOf(L); if (now !== L.k || idx !== i) { now = L.k; idx = i; } at = { x, y }; if (!raf) follow(); return true;
  }
  // On the space itself: a click is one step, held down it goes on, and pulled it follows the cursor
  let press = null, acted = -1e9; // `acted`: when it was last clicked. Clicks in a row all count, also once the space has become too small to be under the cursor
  const over = e => { const g = now && same(); if (!g || !o.free() || e.target.closest?.('.vao,#ed,#edback,#cel')) return null; return performance.now() - acted < 1200 && Math.hypot(e.clientX - at.x, e.clientY - at.y) < 6 || !e.target.closest?.(SKIP) && inside(g, e.clientX, e.clientY) ? g : null; };
  const down = e => {
    if (!on || drag || e.button || e.pointerType === 'touch') return; const g = over(e); if (!g) return; e.preventDefault(); e.stopPropagation();
    const k = now, d = way(g, e.clientX, e.clientY) * (e.shiftKey ? 10 : 1), p = press = { x: e.clientX, y: e.clientY, v: o.get(k), s: size(g), n: 0 }; at = { x: p.x, y: p.y };
    const more = () => { if (press !== p || p.pulled) return; step(d); p.n++; p.t = setTimeout(more, p.n < 12 ? 80 : 25); }; p.t = setTimeout(more, 380);
    const mv = m => { if (!p.pulled) { if (p.n || Math.hypot(m.clientX - p.x, m.clientY - p.y) < 5) return; p.pulled = true; clearTimeout(p.t); drag = p; box?.classList.add('pulled'); } pull(g, m, p); };
    const up = u => { clearTimeout(p.t); removeEventListener('pointermove', mv, true); for (const t of ['pointerup', 'pointercancel']) removeEventListener(t, up, true); if (!p.pulled && !p.n && u.type === 'pointerup') step(d); drag = null; box?.classList.remove('pulled'); at = { x: u.clientX, y: u.clientY }; acted = performance.now(); o.done(); o.picked(k); setTimeout(() => { if (press === p) press = null; }); };
    addEventListener('pointermove', mv, true); for (const t of ['pointerup', 'pointercancel']) addEventListener(t, up, true);
  };
  addEventListener('pointerdown', down, true); for (const t of ['mousedown', 'dblclick']) addEventListener(t, e => { if (press && !e.target.closest?.('.vao')) { e.preventDefault(); e.stopPropagation(); } }, true);
  const move = e => { if (!on || drag || e.pointerType === 'touch' || e.buttons) return; if (now && at && Math.hypot(e.clientX - at.x, e.clientY - at.y) < 5) return; clearTimeout(rest); const { clientX: x, clientY: y, target: t } = e; if (now) { if (!hit(x, y, t)) leave(); } else rest = setTimeout(() => on && hit(x, y, t), 70); };
  const keys = e => {
    if (!on || !now || e.metaKey || e.ctrlKey || e.altKey || !o.free()) return; const d = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key], t = e.target;
    if (e.key === 'Escape') { e.stopPropagation(); return leave(); } if (!d || t.isContentEditable || t.matches?.('textarea,select,input:not([type=range],[type=checkbox])')) return;
    e.preventDefault(); e.stopImmediatePropagation(); step(d * (e.shiftKey ? 10 : 1)); o.done();
  };
  addEventListener('pointermove', move, { passive: true }); addEventListener('keydown', keys, true);
  document.documentElement.addEventListener('pointerleave', e => { if (e.pointerType === 'touch') return; clearTimeout(rest); if (!drag) leave(); });
  addEventListener('pointerover', e => { if (now && !drag && e.target.closest?.('#cel,#ed')) leave(); });
  function flash() { $$('.vaoz').forEach(n => n.remove()); const z = h('div', { class: 'vaoz', 'aria-hidden': 'true' }, gaps(o.slim()).filter(g => size(g) > 3).map(g => h('i', { style: { left: g.x + 'px', top: g.y + 'px', width: g.w + 'px', height: g.h + 'px' } }))); document.body.append(z); z.animate({ opacity: [0, 1, 1, 0] }, { duration: 1500, easing: 'ease' }).finished.then(() => z.remove(), () => z.remove()); }
  return {
    get on() { return on; }, leave, just: () => !!press || performance.now() - acted < 120, // the click that comes after one on a space is not for what is around it
    tap(e) { if (!on || e.target.closest('.vao')) return !!e.target.closest('.vao'); const was = hit(e.clientX, e.clientY, e.target); if (!was) leave(); return was; }, // on the page, for the editor: was it on a space?
    toggle(to = !on, show = true) { on = to; if (!on) return leave(); if (show) flash(); },
  };
}

// With a finger there is no passing over: every space is marked, faintly, with a grip that is dragged up and down or sideways. A tap
// picks one: then all of it can be dragged, and its name, its measure and the buttons are in a bar at the bottom. The page scrolls
// from anywhere else. Same `o` as above
export function marking(o) {
  const { h } = o; let on = false, layer = null, bar = null, marks = [], now = null, drag = null, queued = 0;
  const ICON = { y: 'M10 3v14M6.5 6.5 10 3l3.5 3.5M6.5 13.5 10 17l3.5-3.5', x: 'M3 10h14M6.500 6.500 3 10l3.500 3.500M13.500 6.500 17 10l-3.500 3.500' };
  const icon = d => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`; return t.content.firstChild; };
  const of = k => marks.find(m => m.g.k === k)?.g;
  const put = (k, n) => { o.set(k, n == null ? null : Math.round(n)); later(); };
  const step = d => { const g = now && of(now); if (!g) return; d = Math.max(-size(g), d); if (Math.round(d)) put(now, o.get(now) + d); o.done(); };
  const pick = k => { now = k; draw(); };
  function start(e, m) {
    if (e.button || drag) return; const g = m.g, grip = !!e.target.closest('.vg'); if (!grip && now !== g.k) return; // elsewhere on it a finger scrolls, and a tap picks it
    e.preventDefault(); if (now !== g.k) pick(g.k); m.el.setPointerCapture(e.pointerId); layer.classList.add('pulls');
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, v: o.get(g.k), s: size(g), g, last: null };
  }
  const pull = e => { if (e.pointerId !== drag?.id) return; const { g } = drag, d = Math.max(-drag.s, g.axis === 'y' ? e.clientY - drag.y : (e.clientX - drag.x) * g.side), n = Math.round(drag.v + d); if (n !== drag.last) { drag.last = n; put(g.k, n); } };
  const stop = e => { if (e.pointerId !== drag?.id) return; drag = null; layer?.classList.remove('pulls'); o.done(); later(); };
  const make = () => { const px = h('output'), grip = h('span', { class: 'vg' }), el = h('div', { class: 'vm' }, h('i'), grip), m = { el, px, grip }; el.addEventListener('pointerdown', e => start(e, m)); el.addEventListener('pointermove', pull); el.addEventListener('pointerup', stop); el.addEventListener('pointercancel', stop); el.addEventListener('contextmenu', e => e.preventDefault()); layer.append(el); return m; };
  function draw() {
    queued = 0; if (!on) return; const all = gaps(o.slim()).filter(g => g.w > 0 || g.h > 0), at = layer.getBoundingClientRect(), told = new Set();
    while (marks.length < all.length) marks.push(make()); marks.splice(all.length).forEach(m => m.el.remove());
    all.forEach((g, i) => {
      const m = marks[i], q = grown(g), css = m.el.style; if (m.g?.axis !== g.axis) m.grip.replaceChildren(icon(ICON[g.axis]), m.px); m.g = g; m.el.dataset.axis = g.axis;
      css.left = q.x - at.left + 'px'; css.top = q.y - at.top + 'px'; css.width = q.w + 'px'; css.height = q.h + 'px'; m.px.textContent = Math.round(size(g));
      const twin = g.k === 'side' && g.side < 0; m.grip.hidden = twin; m.el.classList.toggle('now', g.k === now); m.el.setAttribute('aria-label', o.names[g.k]); told.add(g.k);
    });
    if (now && !told.has(now)) now = null; bar.hidden = !now; if (now) { bar.name.textContent = o.names[now]; bar.px.textContent = Math.round(size(of(now))) + ' px'; }
  }
  const later = () => { queued ||= requestAnimationFrame(draw); };
  addEventListener('dressed', later); addEventListener('resize', later); new ResizeObserver(later).observe(document.body);
  function toggle(to = !on) {
    on = to; layer?.remove(); bar?.remove(); layer = bar = null; marks = []; now = null; drag = null; if (!on) return;
    layer = h('div', { class: 'vaom', lang: 'pt-BR' }); const b = (t, label, fn) => h('button', { type: 'button', 'aria-label': label, onclick: e => { e.stopPropagation(); fn(); } }, t);
    const name = h('b'), px = h('output'); bar = h('div', { class: 'vbar', lang: 'pt-BR', hidden: true }, name, b('−', 'Diminuir', () => step(-1)), px, b('+', 'Aumentar', () => step(1)), b('↺', 'Voltar à medida original', () => { put(now, null); o.done(); })); Object.assign(bar, { name, px });
    document.body.append(layer, bar); draw();
  }
  return { get on() { return on; }, toggle, leave() { if (on) { now = null; draw(); } }, tap(e) { if (!on) return false; const m = marks.find(m => m.el.contains(e.target)); if (!e.target.closest('.vbar')) pick(m ? m.g.k : null); return true; } };
}

// From the panel: the place on the page that a slider is about. The page goes to it, a frame closes in on it and it beats twice; it
// stays marked while the slider is being moved and a little after. `find` gives the rectangles now, `say` what the label reads
export function pointing(h) {
  let box = null, find = null, say = null, raf = 0, end = 0, held = false, parts = [], lead = 0; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const view = () => { const ed = R($('#ed')), head = R($('.head')), low = ed && ed.top > 80; return { top: innerWidth < 1000 && head ? head.bottom : 0, bottom: low ? ed.top : innerHeight, right: ed && !low ? ed.left : innerWidth }; };
  const seen = (g, c) => Math.min(g.y + g.h, c.bottom) - Math.max(g.y, c.top);
  const away = () => { cancelAnimationFrame(raf); raf = 0; const b = box; box = null; find = null; parts = []; b?.animate({ opacity: [1, 0] }, { duration: 260, fill: 'forwards' }).finished.then(() => b.remove(), () => b.remove()); };
  function follow(now) {
    raf = 0; if (!box) return; if (!held && now > end) return away(); const L = find(), c = view();
    while (parts.length < L.length) { const e = h('div', { class: 'vp' }, h('i')); parts.push(e); box.prepend(e); } parts.splice(Math.max(L.length, 0)).forEach(e => e.remove());
    L.forEach((g, i) => { const q = grown(g); parts[i].classList.toggle('lead', i === lead); Object.assign(parts[i].style, { left: q.x + 'px', top: q.y + 'px', width: q.w + 'px', height: q.h + 'px' }); });
    const g = L[lead], tag = box.tag; if (g) { tag.textContent = say(g); const w = tag.offsetWidth, k = tag.offsetHeight, y0 = Math.max(g.y, c.top), y1 = Math.min(g.y + g.h, c.bottom), mid = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
      const x = g.axis === 'x' ? (g.side < 0 ? g.x - w - 8 : g.x + g.w + 8) : g.menu ? g.x + g.w + 8 : g.x + (g.w - w) / 2, y = g.axis === 'x' || g.menu || y1 - y0 > k + 16 ? (y0 + y1 - k) / 2 : y1 + k + 8 < c.bottom ? y1 + 7 : y0 - k - 7;
      tag.style.translate = `${mid(x, 6, c.right - w - 6)}px ${mid(y, c.top + 6, c.bottom - k - 6)}px`; }
    raf = requestAnimationFrame(follow);
  }
  function show(f, text, bare = false) {
    cancelAnimationFrame(raf); box?.remove(); parts = []; find = f; say = text; const L = f(); if (!L.length) { box = null; return; }
    const c = view(), cy = (c.top + c.bottom) / 2, far = g => Math.max(0, g.y - cy, cy - g.y - g.h); lead = L.indexOf([...L].sort((a, b) => far(a) - far(b))[0]); const g = L[lead];
    if (!g.still && !g.menu && seen(g, c) < Math.min(g.h, (c.bottom - c.top) * .5)) scrollBy({ top: (g.h > (c.bottom - c.top) ? g.y - c.top - 40 : g.y + g.h / 2 - cy), behavior: calm ? 'instant' : 'smooth' });
    box = h('div', { class: bare ? 'vps bare' : 'vps', lang: 'pt-BR', 'aria-hidden': 'true' }); box.tag = h('b', { class: 'vpt' }); box.append(box.tag); document.body.append(box); end = performance.now() + 2600; follow(performance.now());
    if (calm) return; const e = parts[lead], far2 = Math.max(0, g.y - c.bottom, c.top - g.y - g.h) ? 320 : 0, t = { duration: 620, delay: far2, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' };
    e.append(h('s')); e.lastChild.animate({ inset: ['-90px', '0px'], opacity: [0, 1], borderRadius: ['60px', '2px'] }, t); e.lastChild.animate({ inset: ['0px', '-9px', '0px'] }, { duration: 420, delay: far2 + 620, iterations: 2, easing: 'ease-in-out' });
    parts.forEach(p => p.firstChild.animate({ opacity: [.35, 1, .35] }, { duration: 420, delay: far2 + 620, iterations: 2, easing: 'ease-in-out' })); box.tag.animate({ scale: [.6, 1.08, 1], opacity: [0, 1, 1] }, { duration: 420, delay: far2 + 300, easing: 'ease-out', fill: 'backwards' });
  }
  return {
    show, hold(v) { held = v; end = performance.now() + 1700; },
    // What is above the place may grow with it: it stays where it is on the screen all the same
    keep(change) { const was = box && find()[lead]; change(); end = performance.now() + 1700; const g = was && find()[lead]; if (g && !g.menu && !g.still && Math.abs(g.y - was.y) > .5) scrollBy({ top: g.y - was.y, behavior: 'instant' }); },
    away,
  };
}
