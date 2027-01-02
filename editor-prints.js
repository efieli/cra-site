// The pictures of the page, set on the page itself: a click on one puts a frame around it. Its corners make it bigger or smaller, the
// bars on its sides cut it, and pulling the picture moves it. What was cut can always be pulled out again. The rest of the page (titles,
// texts, buttons, icons, stickers) is moved and sized the same way, without the bars.
const $ = (s, o = document) => o.querySelector(s), $$ = (s, o = document) => [...o.querySelectorAll(s)];
const lim = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const WAYS = ['nw', 'ne', 'sw', 'se', 'n', 's', 'w', 'e'], KEY = { n: 't', s: 'b', w: 'l', e: 'r' };
const SAYS = { l: 'Corte à esquerda', r: 'Corte à direita', t: 'Corte no topo', b: 'Corte na base' };

export function framing({ h, names, moves, free, edit, choose, get, set, gap, setGap, clear, done }) {
  const full = h('u', {}), said = h('output', {}), name = h('b', {}), grips = WAYS.map(w => h('i', { 'data-w': w })), bar = h('div', { class: 'pfb' }, name, said, h('button', { type: 'button', onclick: () => clear(now) }, 'Original'), h('button', { type: 'button', 'aria-label': 'Fechar', onclick: () => leave() }, '✕'));
  const box = h('div', { class: 'pf', lang: 'pt-BR' }, full, h('div', { class: 'pfm' }), grips, bar); const lines = h('div', { class: 'pfg' }); let now = '', drag = null, frame = 0, clicked = -1e9;
  const hero = () => now === 'hero', loose = () => now in moves, el = () => loose() ? $(moves[now][1]) : hero() ? $('.look-at .pic') : $$('.pane')[Object.keys(names).indexOf(now) - 1];
  // All of it, and what is seen of it, on the screen
  const whole = part => { const e = (part && $('.win', el())) || el(), r = e.getBoundingClientRect(), p = e.clientLeft * (parseFloat(getComputedStyle(e).scale) || 1); return { l: r.left + p, r: r.right - p, t: r.top + p, b: r.bottom - p, w: r.width - 2 * p, h: r.height - 2 * p }; };
  const seen = (f = get(now), a = whole(now === 'theme')) => { const s = { l: a.l + a.w * f.l / 100, r: a.r - a.w * f.r / 100, t: a.t + a.h * f.t / 100, b: a.b - a.h * f.b / 100 }; if (hero()) { const d = $('.look-at>div').getBoundingClientRect(); s.b = Math.min(s.b, d.bottom - 9); s.r = Math.min(s.r, d.right); } return s; };
  const words = f => drag?.what === 'size' ? `Tamanho ${Math.round(f.size)}%` : drag?.what === 'move' ? (hero() ? `↔ ${Math.round(f.x)}%  ↕ ${gap('heroW')}px` : loose() ? `↔ ${Math.round(f.x / 100 * own(el()).w)}px  ↕ ${Math.round(f.y / 100 * own(el()).h)}px` : `↔ ${Math.round(f.x)}%  ↕ ${Math.round(f.y)}%`) : drag?.what === 'tall' ? `Altura à mostra ${Math.round(f.tall)}%` : drag ? `${SAYS[drag.what]} ${Math.round(f[drag.what])}%` : `${Math.round(f.size)}%`;
  const place = () => {
    const f = get(now), a = whole(now === 'theme'), s = seen(f, a), put = (e, r) => Object.assign(e.style, { left: r.l + 'px', top: r.t + 'px', width: r.r - r.l + 'px', height: r.b - r.t + 'px' });
    put(box, s); Object.assign(full.style, { left: a.l - s.l + 'px', top: a.t - s.t + 'px', width: a.w + 'px', height: (hero() ? s.b : a.b) - a.t + 'px' });
    box.classList.toggle('small', loose() && Math.min(s.r - s.l, s.b - s.t) < (matchMedia('(pointer:coarse)').matches ? 110 : 46)); box.classList.toggle('tight', s.r + 34 > document.documentElement.clientWidth); full.hidden = !drag || !(drag.what in SAYS); said.textContent = words(f);
    const over = s.t > 62 ? -46 : Math.max(10, 62 - s.t); bar.style.top = over + 'px'; bar.style.left = Math.max(8 - s.l, Math.min(0, edge() - bar.offsetWidth - 8 - s.l)) + 'px';
  };
  const edge = () => { const p = $('#ed')?.getBoundingClientRect(); return p && p.left > 1 ? p.left : innerWidth; }; // the panel, where it is at the side
  const follow = () => { frame = requestAnimationFrame(follow); if (el()) place(); };
  // How big it is before it is made bigger or smaller
  const own = e => { const k = get(now).size / 100, r = e.getBoundingClientRect(); return { w: e.offsetWidth || r.width / k, h: e.offsetHeight || r.height / k }; };
  // What of the page this is in, the smallest of them
  const find = t => { let best = '', at = null; if (t?.closest) for (const k in moves) { const e = t.closest(moves[k][1]); if (e && (!at || at.contains(e))) { at = e; best = k; } } return best; };
  const shot = t => t?.closest?.('.ed') ? '' : t?.closest?.('.look-at') ? 'hero' : Object.keys(names)[$$('.pane').indexOf(t?.closest?.('.pane')) + 1 || -1] || '';
  const pick = (k, go) => {
    if (now !== k) { leave(); now = k; clicked = performance.now(); name.textContent = names[k] || moves[k][0]; (loose() ? el() : el().closest('.pane,.look-at')).classList.add('framed'); box.classList.toggle('free', loose()); document.body.append(box); follow(); }
    if (go) { const s = seen(); scrollBy({ top: (s.t + s.b) / 2 - innerHeight / 2, behavior: 'smooth' }); }
  };
  const leave = () => { if (!now) return; cancelAnimationFrame(frame); box.remove(); lines.remove(); $('.framed')?.classList.remove('framed'); now = ''; drag = null; };
  // While it changes, one point of it stays where it was: to the sides by moving it, up and down by scrolling the page
  const still = (sx, sy, was) => {
    const s = seen(); if (sx) { const off = s[sx] - was[sx], f = get(now), W = loose() ? own(el()).w : whole().w / (hero() ? 1 : f.size / 100); if (Math.abs(off) > .3) set(now, { x: f.x - off / W * 100 }); }
    if (sy && loose()) { const off = seen()[sy] - was[sy]; if (Math.abs(off) > .3) set(now, { y: get(now).y - off / own(el()).h * 100 }); }
    else if (sy && !hero()) { const off = seen()[sy] - was[sy]; if (Math.abs(off) > .5) scrollBy({ top: off, behavior: 'instant' }); }
  };
  // What there is to line up with: the rest of what is on the screen, by the words themselves where a text is narrower than its box
  const rect = e => {
    const r = e.getBoundingClientRect(), o = { l: r.left, r: r.right, t: r.top, b: r.bottom };
    if (e.matches('h1,h2,p,li')) { const g = document.createRange(); g.selectNodeContents(e); const w = g.getBoundingClientRect(); if (w.width) { o.l = Math.max(o.l, w.left); o.r = Math.min(o.r, w.right); } }
    if (e.matches('.pane')) { const k = (parseFloat(getComputedStyle(e).scale) || 1) / 2, x = (o.l + o.r) / 2, y = (o.t + o.b) / 2, w = e.offsetWidth * k, t = e.offsetHeight * k; return { l: x - w, r: x + w, t: y - t, b: y + t }; } // without its tilt
    return o;
  };
  const others = () => {
    const me = el(), side = !!me.closest('.head'), all = [...Object.values(moves).map(m => $(m[1])), $('.look-at .pic'), ...$$('.pane')];
    const out = all.filter(e => e && e !== me && !e.contains(me) && !me.contains(e) && !!e.closest('.head') === side && e.checkVisibility?.({ opacityProperty: true }) !== false).map(rect).filter(r => r.r - r.l > 1 && r.b > 0 && r.t < innerHeight);
    const page = $(side ? '.head' : 'main')?.getBoundingClientRect(); return { out, mid: page && (page.left + page.right) / 2 };
  };
  const AXES = { x: ['l', 'r', 't', 'b'], y: ['t', 'b', 'l', 'r'] }, NEAR = 6, close = (a, b) => Math.abs(a - b) < .6;
  // The nearest before and after it in the same row or column: halfway between them both gaps are the same
  const between = (m, axis, out) => { const [a, b, c, d] = AXES[axis], row = out.filter(r => r[c] < m[d] && r[d] > m[c]), mid = (m[a] + m[b]) / 2, pre = row.filter(r => r[b] <= mid && r[b] - m[a] < NEAR).sort((p, q) => q[b] - p[b])[0], post = row.filter(r => r[a] >= mid && m[b] - r[a] < NEAR).sort((p, q) => p[a] - q[a])[0]; return pre && post && post[a] - pre[b] > m[b] - m[a] ? [pre, post] : null; };
  const shift = (r, x, y) => ({ l: r.l + x, r: r.r + x, t: r.t + y, b: r.b + y });
  // How much further it goes to land on the closest line, or on the place it came from
  const pull = (m, axis, { out, mid }, home) => {
    const [a, b] = AXES[axis], mine = [m[a], (m[a] + m[b]) / 2, m[b]]; let best = Math.abs(home) < NEAR + 1 ? home : null; const offer = by => { if (Math.abs(by) < NEAR && (best === null || Math.abs(by) < Math.abs(best) - (best === home ? 1.5 : .01))) best = by; };
    for (const r of out) { const its = [r[a], (r[a] + r[b]) / 2, r[b]]; offer(its[1] - mine[1]); for (const i of [0, 2]) for (const j of [0, 2]) offer(its[j] - mine[i]); }
    if (axis === 'x' && mid) offer(mid - mine[1]); const pair = between(m, axis, out); if (pair) offer((pair[0][b] + pair[1][a]) / 2 - mine[1]); return best || 0;
  };
  const draw = (m, near, axes) => {
    const up = drag.top - scrollY, made = [], line = (axis, at, from, to, text) => { const s = h('s', { 'data-axis': axis, ...(text && { 'data-gap': text }) }), y = axis === 'x'; Object.assign(s.style, y ? { left: at + 'px', top: from + up + 'px', height: to - from + 'px' } : { top: at + up + 'px', left: from + 'px', width: to - from + 'px' }); made.push(s); };
    for (const axis of axes) {
      const [a, b, c, d] = AXES[axis], at = new Map(), mark = (v, r) => { const k = Math.round(v), o = at.get(k) || { v, from: m[c], to: m[d] }; o.from = Math.min(o.from, r[c]); o.to = Math.max(o.to, r[d]); at.set(k, o); };
      for (const r of near.out) { for (const v of [m[a], m[b]]) if (close(v, r[a]) || close(v, r[b])) mark(v, r); const v = (m[a] + m[b]) / 2; if (close(v, (r[a] + r[b]) / 2)) mark(v, r); }
      if (axis === 'x' && near.mid && close((m.l + m.r) / 2, near.mid)) mark(near.mid, { t: 0, b: innerHeight });
      for (const o of at.values()) line(axis, o.v, o.from - 8, o.to + 8);
      const pair = between(m, axis, near.out); if (pair) { const g = m[a] - pair[0][b], k = pair[1][a] - m[b], on = (m[c] + m[d]) / 2; if (g > 3 && Math.abs(g - k) < 1) { line(axis === 'x' ? 'y' : 'x', on, pair[0][b], m[a], Math.round(g) + ''); line(axis === 'x' ? 'y' : 'x', on, m[b], pair[1][a], Math.round(k) + ''); } }
    }
    lines.replaceChildren(...made); if (!lines.isConnected) document.body.append(lines);
  };
  const act = (x, y) => {
    const d = drag, { f, a, s, what, way } = d, dx = x - d.x, dy = y - d.y; if (!d.on && Math.hypot(dx, dy) < 4) return; d.on = true;
    if (what === 'size') {
      const sx = way.includes('w') ? 'r' : 'l', sy = way.includes('n') ? 'b' : 't', w = s[sx === 'l' ? 'r' : 'l'] - s[sx], t = s[sy === 't' ? 'b' : 't'] - s[sy], by = hero() ? (w + dx) / w : ((w + dx) * w + (t + dy) * t) / (w * w + t * t);
      set(now, { size: lim(f.size * by, 40, 200) }); still(sx, sy, s);
    } else if (what === 'tall') { const t = s.b - s.t; set(now, { tall: lim(f.tall * Math.min(t + dy, a.b - s.t) / t, 40, 250) }); }
    else if (what in SAYS) {
      const over = { l: 'r', r: 'l', t: 'b', b: 't' }[what], by = { l: dx / a.w, r: -dx / a.w, t: dy / a.h, b: -dy / a.h }[what] * 100; let v = lim(f[what] + by, 0, 88 - f[over]); if (v < 1) v = 0;
      set(now, { [what]: v }); if (what === 't' || what === 'b') still('', over, s);
    } else {
      const far = loose() ? 4000 : 100, snap = v => Math.abs(v) < .005 ? 0 : lim(v, -far, far), k = hero() ? 1 : f.size / 100, W = loose() ? own(el()).w : d.full.w / k, H = loose() ? own(el()).h : d.full.h / k;
      // Held with ⌘ or Ctrl it goes anywhere; otherwise it stops at what it lines up with
      d.near ||= others(); const m = shift(d.mine ||= hero() ? s : rect(el()), dx, dy), by = alone ? { x: 0, y: 0 } : { x: pull(m, 'x', d.near, -(f.x / 100 * W + dx)), y: hero() ? 0 : pull(m, 'y', d.near, -(f.y / 100 * H + dy)) };
      if (alone) lines.remove(); else draw(shift(m, by.x, by.y), d.near, hero() ? ['x'] : ['x', 'y']);
      if (hero()) { set(now, { x: snap(f.x + (dx + by.x) / W * 100) }); const g = Math.round(Math.max(-40, d.gap + dy)); setGap('heroW', Math.abs(g) < 7 ? 0 : g); } else set(now, { x: snap(f.x + (dx + by.x) / W * 100), y: snap(f.y + (dy + by.y) / H * 100) });
    }
  };
  let alone = false, next = 0, last = null, dropped = -1e9, held = null, tap = null, tapped = -1e9;
  const start = (way, x, y, id) => { const f = get(now), a = whole(now === 'theme'), full = whole(); drag = { way, what: way.length === 2 ? 'size' : hero() && way === 's' ? 'tall' : KEY[way] || 'move', f, a, s: seen(f, a), full, x, y, top: scrollY, gap: gap('heroW') }; try { box.setPointerCapture(id); } catch {} box.classList.add('on'); };
  // Pulled straight away, without a click first: only with a mouse, for a finger there scrolls the page
  const ours = e => free() && !e.target.closest?.('#ed,#edback,#cel,.toast,.cm,.pick,.sv,.ed,.pf,.vao,.vbar,.vps,.links,.menu') && !/\b(ongap|gapping)\b/.test(document.documentElement.className);
  addEventListener('pointerdown', e => { held = null; if (e.button || !ours(e)) return; const k = find(e.target) || shot(e.target); if (!k) return; e.stopPropagation(); if (e.pointerType === 'mouse') held = { k, x: e.clientX, y: e.clientY, id: e.pointerId }; else tap = { x: e.clientX, y: e.clientY, t: performance.now(), on: e.target }; }, true);
  // A finger: Safari makes no click of a tap on words or a picture, so the tap itself picks it
  addEventListener('pointerup', e => { const p = tap; tap = null; if (!p || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10 || performance.now() - p.t > 600) return; tapped = performance.now(); choose(p.on); }, true);
  addEventListener('pointercancel', () => { tap = null; }, true);
  addEventListener('mousedown', e => { if (held) e.preventDefault(); }, true);
  addEventListener('pointermove', e => { if (!held || e.pointerId !== held.id) return; const p = held; if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 5) return; held = null; pick(p.k); start('', p.x, p.y, p.id); drag.on = true; act(e.clientX, e.clientY); }, true);
  ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => { held = null; }, true));
  box.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('.pfb')) return; e.preventDefault(); start(e.target.dataset.w || '', e.clientX, e.clientY, e.pointerId);
  });
  box.addEventListener('pointermove', e => { if (!drag) return; last = [e.clientX, e.clientY]; alone = e.metaKey || e.ctrlKey; next ||= requestAnimationFrame(() => { next = 0; if (drag) act(...last); }); });
  const end = () => { if (!drag) return; if (next) { cancelAnimationFrame(next); next = 0; act(...last); } const on = drag.on; drag = null; lines.remove(); box.classList.remove('on'); if (on) { dropped = performance.now(); done(); } };
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
  box.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('.pfb')) return; const again = performance.now() - clicked < 450 && performance.now() - dropped > 450; clicked = performance.now(); if (again && loose()) { const t = el(); leave(); edit(t); } });
  addEventListener('keydown', e => {
    if (!now || e.target.closest?.('#ed,input,[contenteditable]')) return; if (e.key === 'Escape') return leave();
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!by || e.metaKey || e.ctrlKey || e.altKey) return; e.preventDefault(); e.stopImmediatePropagation();
    const f = get(now), a = whole(), k = (e.shiftKey ? 10 : 1) * 100 * (hero() ? 1 : f.size / 100); if (loose()) { a.w = own(el()).w * f.size / 100; a.h = own(el()).h * f.size / 100; } if (hero() && by[1]) setGap('heroW', Math.max(-40, gap('heroW') + by[1] * k / 100)); else set(now, { x: f.x + by[0] * k / a.w, y: f.y + by[1] * k / a.h }); done();
  }, true);
  return { pick, leave, find, just: () => performance.now() - dropped < 80 || performance.now() - tapped < 500, get on() { return now; } };
}
