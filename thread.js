// The line that runs through the page and the ball that runs down it (thread.html, thread.css).
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svg = $('main>.line'), path = $('path', svg), ball = $('circle', svg), sky = $('.sky .line'), skyPath = $('path', sky), skyBall = $('circle', sky), // the line and the ball once more, light, on the blue at the top
    rider = $('.front circle'), first = $('.hero cra-juggle'), last = $('.end cra-juggle');
  first.values = window.CHUTES?.drop; last.values = { ...window.CHUTES?.catch, above: .8, trap: .26, give: 24 }; // the ball falls on it from the heart, and it takes the speed out of it
  const theme = $('.tryit'), wheel = theme.wheel, spaces = $('.spaces'), split = $('.split'), welcome = $('.import');

  const cord = sky.insertBefore(document.createElementNS('http://www.w3.org/2000/svg', 'path'), skyBall); // the line while it is still in the air
  // The title, a letter at a time (thread.css has the animation)
  if (!still) { const h = $('h1 .say'), text = h.textContent; h.classList.add('fall'); let n = 0; h.innerHTML = `<span class="sr">${text}</span><span aria-hidden="true">${text.split(' ').map(word => `<span>${[...word].map(c => `<i style="--i:${n++}">${c}</i>`).join('')}</span>`).join(' ')}</span>`; }

  // Something let go on a spring: `set` gets where it is, until it rests at `to`
  const springs = new Map();
  const spring = (name, from, speed, to, set, hz = 2.2, damp = .5) => {
    const id = {}, w = hz * 2 * Math.PI; let x = from, u = speed, last = performance.now(); springs.set(name, id);
    const go = now => { if (springs.get(name) !== id) return; let t = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
      for (; t > 0; t -= 1 / 240) { const h = Math.min(t, 1 / 240); u += (w * w * (to - x) - 2 * damp * w * u) * h; x += u * h; }
      if (Math.abs(x - to) < .0015 && Math.abs(u) < .01) return set(to); set(x); requestAnimationFrame(go); };
    if (still) set(to); else requestAnimationFrame(go);
  };

  // The window of spaces. `at` can be any number: 1.5 is half way from the second to the third, and after the last comes the first
  const SPACES = [['Weekend', '#b4d7c0', '#c9e0ca'], ['Personal', '#c6baec', '#d6c9e9'], ['Studio', '#e5a8a2', '#e8b8a6'], ['Home', '#ecbcc4', '#eab0e2']], rails = $$('.rail i', spaces), sheets = $$('.sheet i', spaces), tints = SPACES.map(([, from, to]) => { const i = document.createElement('i'); i.style.background = `linear-gradient(115deg,${from},${to})`; $('.tint', spaces).append(i); return i; });
  let space = 0;
  const showSpace = x => {
    space = x; const n = SPACES.length, a = ((Math.floor(x) % n) + n) % n, b = (a + 1) % n, f = x - Math.floor(x), t = Math.max(0, Math.min(1, (f - .2) / .6)), over = (layers, b_) => layers.forEach((e, i) => { e.style.opacity = i === a ? 1 : i === b ? b_ : 0; e.style.zIndex = i === b ? 1 : 0; });
    rails.forEach((e, i) => { const d = ((i - x + n / 2) % n + n) % n - n / 2; e.style.setProperty('--d', d.toFixed(4)); e.style.visibility = Math.abs(d) < 1 ? '' : 'hidden'; });
    over(sheets, t); over(tints, f);
  };
  const say = () => { $('.sr', spaces).textContent = SPACES[((Math.round(space) % 4) + 4) % 4][0]; };
  spaces.addEventListener('click', () => { if (ride) return; const to = Math.floor(space + .5) + 1; spring('space', space, 0, to, showSpace, 1.7, .8); space = to; say(); });
  showSpace(0);
  // The window that splits
  let part = still ? 1 : 0, open = still; const showSplit = x => { part = x; split.style.setProperty('--s', Math.max(0, x).toFixed(4)); }; showSplit(part);
  const setSplit = (on, speed = 0) => { if (on === open) return; open = on; spring('split', part, speed, on ? 1 : 0, showSplit, 2, on ? .42 : 1); };
  split.addEventListener('click', () => setSplit(!open));

  // The welcome where Arc is picked: what the ball does, and a click too
  const pick = (on, press = on) => { welcome.classList.toggle('on', on); welcome.setAttribute('aria-pressed', String(on)); welcome.classList.remove('press'); if (press && !still) { void welcome.offsetWidth; welcome.classList.add('press'); } };
  welcome.addEventListener('click', () => { if (!ride) pick(!welcome.classList.contains('on')); }); if (still) pick(true);

  // The padlock. `t`: how long ago the ball shut it. It gets cross, shakes, comes open by itself at `OPENS` and is glad of it. That throws
  // the ball up (`soft`: it has only come down to sit there)
  const bolt = $('.plain .lock'), OPENS = 1.35, stir = { x: 0, y: 0, hard: 1, lean: 1 }; // `hard`, `lean`: how the ball came down on it
  const mood = (t, soft = false) => {
    const u = soft ? 9 : t - OPENS, ramp = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), shut = soft ? 0 : u < 0 ? ramp(0, .06) : Math.max(0, 1 - u / .05), cross = soft ? 0 : u < 0 ? ramp(.14, .34) : Math.max(0, 1 - u / .1);
    // It gives way under the ball, a quarter of its height, and comes back past where it was; then it carries the weight, and gathers itself
    // for the throw, which stretches it. It leans the way the ball was going, too
    const ease = q => q * q * (3 - 2 * q), sunk = (soft ? .32 : .52) * stir.hard * Math.exp(-6.5 * t) * Math.sin(17 * t), load = soft ? 0 : u < 0 ? .05 * ramp(.1, .45) + .15 * ease(ramp(OPENS - .24, OPENS)) : .2 * Math.exp(-7 * u) * Math.cos(20 * u);
    const dent = sunk + load, lean = 7 * stir.lean * Math.exp(-5.5 * t) * Math.sin(13 * t), swing = u > 0 && !soft ? -34 * Math.exp(-5 * u) * Math.sin(17 * u) : 0, rage = u < 0 ? ramp(.4, OPENS) : 0, hop = u > 0 && u < .3 ? 2.4 * Math.sin(Math.PI * u / .3) : u > .34 && u < .56 ? 1.1 * Math.sin(Math.PI * (u - .34) / .22) : 0;
    const x = rage && (.25 + .6 * rage) * Math.sin(t * 105), tip = lean + (rage && (1 + 2.6 * rage) * Math.sin(t * 88 + 1)), o = shut * (1.3 + 4 * Math.max(0, dent)), smile = soft ? 1.5 : u < 0 ? 1 - 2 * cross : 1 - 2 * cross + .5 * Math.min(1, u / .15);
    $('.whole', bolt).setAttribute('transform', `translate(${12 + x} ${21.8 - hop}) rotate(${tip}) scale(${1 + dent * .8} ${1 - dent}) translate(-12 -21.8)`);
    $('.shackle', bolt).setAttribute('d', shut > .02 ? `M7.6 10.8V${7.4 + o}a4.4 4.4 0 0 1 8.800 0v${(3.4 - o) * shut}` : 'M7.6 10.8V7.4a4.4 4.4 0 0 1 8.600-1.300'); $('.shackle', bolt).setAttribute('transform', `rotate(${Math.min(2, swing)} 7.600 10.800)`);
    $('.mouth', bolt).setAttribute('d', `M10.3 ${18.3 - .4 * smile}c1 ${.9 * smile} 2.4 ${.9 * smile} 3.400 0`); bolt.classList.toggle('cross', cross > .5); bolt.classList.toggle('happy', soft ? t < 1.2 : u > .04);
    stir.x = x + tip * .3; stir.y = o * (1 - dent) + dent * 18.800 - hop; // where that leaves its top, for what sits on it
  };
  const calms = () => { for (const s of ['.whole', '.shackle']) $(s, bolt).removeAttribute('transform'); $('.shackle', bolt).setAttribute('d', 'M7.600 10.800V7.400a4.400 4.400 0 0 1 8.600-1.300'); $('.mouth', bolt).setAttribute('d', 'M10.300 17.900c1 .9 2.400.9 3.400 0'); bolt.classList.remove('cross', 'happy', 'busy'); };

  // A smooth curve through all the points
  const curve = p => {
    const way = p.map((q, i) => { const a = p[i - 1] || q, b = p[i + 1] || q, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; });
    return p.slice(1).reduce((d, b, i) => { const a = p[i], h = Math.hypot(b[0] - a[0], b[1] - a[1]) * .36, m = way[i], n = way[i + 1]; return d + `C${a[0] + m[0] * h} ${a[1] + m[1] * h} ${b[0] - n[0] * h} ${b[1] - n[1] * h} ${b[0]} ${b[1]}`; }, `M${p[0]}`);
  };
  // The same curve as points every pixel or two, and where on it one is after `s` pixels. Asking the browser for that takes half a
  // millisecond each time on a line this long, and it is asked thousands of times when the page opens
  let trail = [[0, 0, 0]], near = 0;
  const trace = p => {
    const way = p.map((q, i) => { const a = p[i - 1] || q, b = p[i + 1] || q, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; });
    trail = [[p[0][0], p[0][1], 0]]; near = 0; let x = p[0][0], y = p[0][1], s = 0;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], far = Math.hypot(b[0] - a[0], b[1] - a[1]), h = far * .36, m = way[i - 1], n = way[i], c = [a[0] + m[0] * h, a[1] + m[1] * h], d = [b[0] - n[0] * h, b[1] - n[1] * h], N = Math.max(4, Math.ceil(far / 1.5));
      for (let j = 1; j <= N; j++) { const t = j / N, u = 1 - t, A = u * u * u, B = 3 * u * u * t, C = 3 * u * t * t, D = t * t * t, X = A * a[0] + B * c[0] + C * d[0] + D * b[0], Y = A * a[1] + B * c[1] + C * d[1] + D * b[1]; s += Math.hypot(X - x, Y - y); trail.push([x = X, y = Y, s]); }
    }
    return s;
  };
  const point = s => {
    const n = trail.length - 1; if (s <= 0 || !n) return { x: trail[0][0], y: trail[0][1] }; if (s >= trail[n][2]) return { x: trail[n][0], y: trail[n][1] };
    if (!(trail[near][2] <= s && s < trail[near + 1]?.[2])) { let a = 0, b = n; while (b - a > 1) { const m = (a + b) >> 1; trail[m][2] <= s ? a = m : b = m; } near = a; }
    const a = trail[near], b = trail[near + 1], t = (s - a[2]) / (b[2] - a[2] || 1); return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t };
  };
  // Once round, on the way to the left (-1) or to the right (1)
  const loop = (x, y, r, way) => [[x - way * r * 2.1, y + r * 1.08], ...[...Array(11)].map((_, i) => { const a = i / 10 * 2 * Math.PI; return [x + way * r * (Math.sin(a) + (i / 10 - .5) * .7), y + r * Math.cos(a)]; }), [x + way * r * 2.1, y + r * 1.08]];

  // Now and then it hops as it rolls: `hops` are the places on the line, `hop` the moment the last one began
  const HOPS = [[.4, 1], [.22, .3], [.12, .09]]; let hops = [], hop = -1e4, was = 0, tall = 0;
  const lift = now => { let t = (now - hop) / 1000; for (const [d, h] of HOPS) { if (t < 0) break; if (t < d) return { up: 4 * h * (t / d) * (1 - t / d), flat: 0 }; t -= d; if (t < .06) return { up: 0, flat: h * Math.sin(Math.PI * t / .06) }; t -= .06; } return null; };
  let speedy = 1000, mitt = null, bob = { n: 0, t: 0 }, steps = [], caps = [], dock = null, press = null, pressed = false, ledge = null, fell = false, perched = 0, stops = [], latch = null, rope = null, sprout = 0, reel = 0, tip = null, whole = [0, 0], limit = 0, strolled = 0, long = 0, at = 0, aim = 0, frame = 0, home = 0, out = still, met = false, high = 0, v = 0, hopBy = 1, k = 1, R = 25;
  // Where something is on the page, also in a picture that the editor of the site made bigger or smaller (theme.js: `printed`)
  const box = e => { let x = 0, y = 0, n = e, w = e.offsetWidth, h = e.offsetHeight; while (n) { if (n !== e) { x += n.clientLeft; y += n.clientTop; } if (n.classList.contains('pane')) { const c = getComputedStyle(n), s = parseFloat(c.scale) || 1, [a, b] = c.transformOrigin.split(' ').map(parseFloat); x = a + (x - a) * s; y = b + (y - b) * s; w *= s; h *= s; } x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { l: x, t: y, r: x + w, b: y + h, w, h }; };
  // and what is left to see of such a picture
  const shown = e => { const b = box(e), c = getComputedStyle(e), p = e.clientLeft * (parseFloat(c.scale) || 1), cut = k => parseFloat(c.getPropertyValue('--cut-' + k)) || 0, w = b.w - 2 * p, h = b.h - 2 * p, l = b.l + p + w * cut('l'), t = b.t + p + h * cut('t'), r = b.r - p - w * cut('r'), d = b.b - p - h * cut('b'); return { l, t, r, b: d, w: r - l, h: d - t }; };
  // The wave that the blue ends in (thread.css: 17 wide, its crests 4 and its dips 8 below the end of the block), and how high the middle of the ball is when it lies on that at `x`
  const wave = x => 6 - 2 * Math.cos(x / 17 * 2 * Math.PI), sits = (x, foot = ledge.foot) => { const q = R + 3.6 * k + .6; let y = 1e9; for (let d = -q; d <= q; d += .5) y = Math.min(y, wave(x + d) - Math.sqrt(Math.max(0, q * q - d * d))); return foot + y; };
  const edge = () => document.body.getBoundingClientRect().left; // the page begins beside the menu, where that is at the side
  const brink = () => svg.getBoundingClientRect().top; // and at the top, also while the open menu holds it further down
  const REST = first.model.rest[0]; // where the ball ends up when nobody hurries
  const along = (from, x, way) => { let s = from; while (s < long && (point(s).x - x) * way < 0) s += 2; return s; };
  const lay = () => {
    const W = document.body.clientWidth, slim = W <= 760, off = 40;
    const top = box(first), slab = $('.pane.theme'), panes = $$('.pane').map(shown), rings = [], goal = box(last);
    // Both C's are drawn to the same measure, and the line and the ball with them. x and y of the page for a place in the drawing:
    k = top.w / 420; const X = (b, x) => b.l + (x + 90) * k, Y = b => b.t + 375 * k, ground = Y(top), rest = X(top, REST);
    R = first.model.V.ball * k; const ring = (x, y, r, way) => { rings.push([x, y, r]); return loop(x, y, r, way); };
    // It draws a heart around the one that is a sticker, as far from it all the way as the ball needs: up on the right of the point
    // (`tip`) and back down to it on the left. With nothing dragged: where the sticker is from the start
    const heart = () => {
      const st = $$('.stick')[1], c = box($$('.stick')[2]), b = box(st), u = b.w / 52, a = parseFloat(st.style.getPropertyValue('--t')) * Math.PI / 180, D = 6 * u + R + (slim ? 7 : 10);
      const at = ([x, y]) => { x = (x - 20) * u; y = (y - 20) * u; return [b.l + b.w / 2 + x * Math.cos(a) - y * Math.sin(a), b.t + b.h / 2 + x * Math.sin(a) + y * Math.cos(a)]; };
      // in the measure of its drawing, where it goes from the top at 0 to the point at 41 and is 44 wide
      const gap = D / u - 6, m = (35 + 1.25 * D / u + gap) / 1.93, half = [[.55, -.56], [.93, -1.06], [1.03, -1.52], [.76, -1.9], [.36, -1.9], [.08, -1.73]], put = ([x, y]) => at([20 + x * m, 35 + 1.25 * D / u + y * m]);
      const end = put([0, 0]), round = [...half, [0, -1.67], ...half.map(([x, y]) => [-x, y]).reverse()].map(put), r = m * u;
      tip = [...end, r]; rings.push([b.l + b.w / 2, b.t + b.h / 2, r]);
      return [[end[0] - r * 1.5, end[1] + r * .13], [end[0] - r * .6, end[1] + r * .16], end, ...round, end,
        [end[0] + r * .6, end[1] + r * .16], [(end[0] + c.r) / 2 + r * .2, end[1] + r * .14], [Math.min(c.r, W - R * 2 - 26), end[1] - r * .02], [Math.min(c.r + R + 16, W - R - 10), end[1] - r * .2]]; // and on, under the C, to the right of it: from there it jumps
    };
    // Where the first colour is on the theme editor, that the ball fits into
    const e = (parseFloat(theme.style.getPropertyValue('--e')) || 1) * (parseFloat(getComputedStyle(slab).scale) || 1), card = box(wheel.card), [kx, ky] = wheel.spot; card.r = card.l + 355 * e; card.b = card.t + 503 * e; const seat = [card.l + kx * e, card.t + ky * e];
    // Along the top of the first window, off its corner, down beside it and out under the wave
    const g = shown($('.look-at .pic')), says = box($('.ticker')).h, foot = box($('.hero')).b, side = Math.max(0, Math.floor(((slim ? g.l * .42 : g.l - R - 16) - 6.5) / 17)) * 17 + 8.5; // over one of the dips of the wave that the blue ends in
    const p = [[Math.min(W + off, g.r - 24), ground + 1], [X(top, 200), ground], [rest, ground], [rest - 50 * k, ground], [g.l + 90, ground], [g.l + 30, ground], [side + 6, ground + (slim ? 22 : 30)], [side, ground + 90], [side, foot - 40], [side, foot + 8]];
    if (slim) p.push([W * .06, foot + says * .5], [W * .1, foot + says + 14], [W * .32, foot + says + 34], [W * .7, foot + says + 22], [W + off, foot + says + 54]);
    else p.push([side, foot + says * .6], [side + 40, foot + says + 42], [W * .34, foot + says + 52], [panes[0].l + panes[0].w * .3, panes[0].t + 60]);
    let drop = [0, 0], brow = [0, 0]; const feet = [];
    panes.forEach((pane, i) => {
      const next = panes[i + 1], way = !(i % 2) === slim ? 1 : -1, themed = $$('.pane')[i] === slab, before = $$('.pane')[i + 1] === slab;
      if (slim) { // out of the page beside the words, and in again above the next window
        if (themed) { // in from the right along the top of the window, from there (`brow`) down to its place on the wheel, and out underneath
          brow = [Math.min(seat[0] + 46, W - 40), pane.t - 3.600 * k]; p.push([W + off, brow[1] - 12], [Math.max(W - 26, brow[0] + 12), brow[1]], brow, [brow[0] - 26, brow[1] + 24], seat, [seat[0] - 20 * e, seat[1] + 90 * e], [W * .5 + 84, card.b - 20], [W * .5 + 88, card.b + 56]); drop = [W * .5 + 50, card.b + 104];
          return p.push(...ring(W * .5, card.b + 74, 28, -1), [-off, card.b + 140]);
        }
        const G = pane.b + 2 * R + 11, T = pane.t - 3.600 * k, mid = pane.l + 5 + 152 * .5 * box((i === 1 ? spaces : split).querySelector('.rail')).w / 152;
        if (i === 1) { // along the top of the window, for the ball to jump down from: in on the left
          feet.push([mid, T, G]); return p.push([-off, T - 12], [W * .07, T], [mid, T], [W * .5, T], [W * .84, T - 3], [W + off, T - 12]);
        }
        if (i === 2) { // in on the right, and back again underneath
          feet.push([mid, T, G]); return p.push([W + off, T - 12], [W * .85, T], [W * .5, T], [mid, T], [W * .06, T - 1], [-off, T + 12], [-off, G + 12], [W * .26, G + 50], [W * .7, G + 56], [W + off, G + 84]);
        }
        const go = before ? 1 : -way;
        p.push([way < 0 ? -off : W + off, pane.t - 34], [W * .5, pane.t - 6], [W * .5, pane.t + pane.h * .5], [W * .5 - go * 84, pane.b - 24], [W * .5 - go * 88, pane.b + 48]);
        p.push(...ring(W * .5, pane.b + 64, 28, go), [go < 0 ? -off : W + off, pane.b + 124]);
        return;
      }
      if (themed) {
        brow = [seat[0] + 84, pane.t - 3.600 * k]; p.push([brow[0] + 200, brow[1] - 22], [brow[0] + 90, brow[1] - 2], brow, [brow[0] - 40, brow[1] + 30], seat, [seat[0] - 20 * e, seat[1] + 120 * e], [card.l + 262 * e, card.b - 20]); drop = [card.l + 170 * e, card.b + 104];
        return p.push([card.l + 262 * e, card.b + 56], drop, [W * .1, card.b + 116], [-off, card.b + 176]);
      }
      // Along the top of these two, where the ball jumps down onto the sidebar from: off the corner and out of the page, in again underneath
      const G = pane.b + 2 * R + 12, over = (q, host) => [q.l + 2 + box(host.querySelector('.rail')).w * .55, q.t - 3.600 * k, q.b + 2 * R + 12];
      if (i === 1) { const a = over(pane, spaces), [x, y] = over(next, split); feet.push(a);
        return p.push([a[0] + 130, a[1]], [a[0], a[1]], [pane.l + 16, a[1]], [pane.l - 22, a[1] + 26], [-off, a[1] + 90], [-off, G - 20], [pane.l * .5, G], [a[0], G], [Math.max(a[0] + 60, next.l - 230), G + 4], [next.l - 90, (G + y) / 2], [next.l + 4, y - 8]); }
      if (i === 2) { const [x, y, g] = over(pane, split); feet.push([x, y, g]);
        return p.push([x, y], [x + 150, y], [pane.l + pane.w * .42, y - 3], [pane.l + pane.w * .62, y - 30], [W + off, y - 62], [W + off, G - 4], [W - 110, G + 18], [W * .62, G + 44]); }
      p.push([pane.l + pane.w * .5, pane.t + pane.h * .5], [pane.l + pane.w * (way < 0 ? .3 : .7), pane.b - 30]);
      const x = W / 2 + way * W * .02, y = (pane.b + next.t) / 2;
      if (i % 2 === 0) p.push(...ring(x, y, Math.min(52, W * .035), way));
    });
    // Out on one side while the big words are read, in again under them. It draws the heart, and ends a little further on
    { const all = heart(); p.push([-off, tip[1] - 8], ...all); }
    // and where the last C takes it, on its left tip
    { const [x, y] = last.model.marks.P; mitt = { x: X(goal, x), y: goal.t + (y + 75) * k, floor: Y(goal) }; }
    high = document.body.offsetHeight; svg.setAttribute('width', W); svg.setAttribute('height', high); svg.style.setProperty('--w', 7.2 * k); R = first.model.V.ball * k; ball.setAttribute('r', R); rider.setAttribute('r', R); rider.style.setProperty('--w', 7.2 * k);
    path.setAttribute('d', curve(p)); skyPath.setAttribute('d', path.getAttribute('d')); sky.setAttribute('width', W); sky.setAttribute('height', high); sky.style.setProperty('--w', 7.2 * k); skyBall.setAttribute('r', R); long = trace(p);
    // How far along the ball should be for each height of the page: it never goes back up on its own. It waits at `home`
    home = along(0, rest, -1); const tail = long;
    rope = null; cord.removeAttribute('d'); { const [x] = first.model.ballAt(first.model.marks.slip); sprout = Math.min(home, along(0, X(top, x), -1)); } // the line begins where the ball is kicked
    const H = innerHeight, room = Math.max(1, high - H - (slim ? 120 : 20)), GAP = 12, pts = []; let low = 0, near = 1e9;
    for (let s = home; s < tail; s += GAP) { const q = point(s); pts.push([q.x, q.y, s]); } { const q = point(tail); pts.push([q.x, q.y, tail]); }
    // `dock` is where it stops at the theme editor. Between `from` and `to` it rolls in front of the page
    let d = 0; pts.forEach((q, i) => { const m = Math.hypot(q[0] - seat[0], q[1] - seat[1]); if (m < near) { near = m; d = i; } });
    { let a = d, b = d; while (a > 0 && pts[a][1] > panes.at(-1).t - R * 2.5) a--; near = 1e9; for (let i = d; i < pts.length; i++) { const m = Math.hypot(pts[i][0] - drop[0], pts[i][1] - drop[1]); if (m < near) { near = m; b = i; } } dock = { at: pts[d][2], from: pts[a][2], to: pts[b][2], y: seat[1], pull: 0 };
      near = 1e9; for (let i = d; i >= a; i--) { const m = Math.hypot(pts[i][0] - brow[0], pts[i][1] - brow[1]); if (m < near) { near = m; dock.pull = dock.at - pts[i][2]; } } } // how far before that, on the top of the window, it jumps
    // Where it leaves the line to press Arc in the welcome, just above that window, and where it is back on it, just below
    { const q = panes[0]; let a = pts.findIndex(n => n[1] > q.t + 24 && n[0] > q.l && n[0] < q.r), b = a; while (a > 0 && (slim ? Math.abs(pts[a][0] - W * .5) < 76 : pts[a][1] > q.t - R * 1.3)) a--; while (b < pts.length - 1 && pts[b][1] < q.b + R + 10) b++; press = { at: pts[a][2], to: pts[b][2], y: q.t + q.h * .25 }; }
    // Where it is beside the padlock, out of the page on the left
    { const [, y] = perch(), i = pts.findIndex(q => q[2] > dock.to && q[0] < -R && q[1] >= y + 30); latch = i < 0 ? null : { kind: 'bolt', at: pts[i][2], y, passed: latch?.passed || false }; }
    // The heart, from where it begins to a little after it is closed: once begun, it is finished
    { const by = pts.filter(q => Math.hypot(q[0] - tip[0], q[1] - tip[1]) < tip[2] * .3); whole = [by[0][2] - tip[2], tail, by[0][2], by.at(-1)[2]]; }
    // Where the ball stops to jump: over the spaces, three times, and over the split view, once (`y`: the ground under that window, `h` below). Each time takes so much scrolling
    const was = stops; stops = feet.map(([x, y, low], j) => { let i = 0, m = 1e9; pts.forEach((q, n) => { const l = Math.hypot(q[0] - x, q[1] - y); if (l < m) { m = l; i = n; } }); return { kind: j ? 'split' : 'spaces', i, at: pts[i][2], y: low, h: low - y, n: j ? 1 : 3, per: 40, done: 0, passed: false, ...(was[j] && { done: was[j].done, passed: was[j].passed }) }; });
    // What it is worth to be in view there, how much further than the page it may go, and how fast: slowest in the loops
    const inRing = q => rings.some(n => Math.hypot(q[0] - n[0], q[1] - n[1]) < n[2] * 1.45), fast = slim ? 430 : 850, mixes = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
    const kind = pts.map(q => q[0] < -R || q[0] > W + R ? 2 : inRing(q) ? 1 : 0), more = slim ? [2, .85, 8] : [3.5, 1.5, 8];
    const wants = pts.map((q, i) => { low = Math.max(low, q[1]); const stop = stops.find(n => i > n.i - 5 && i < n.i + 60), gone = stop && i > stop.i ? stop.n * stop.per / H * Math.max(0, 1 - (i - stop.i) / 60) : 0; const share = stop ? SOON - (i > stop.i + 40 ? 0 : stop.h / H) - gone - Math.max(0, i - stop.i) / 60 * .3 : kind[i] === 1 ? .37 : Math.abs(i - d) < 14 ? .66 : mixes(mixes(ground / H, .5, (q[2] - home) / (H * .9)), .62, 1 - (tail - q[2]) / 700); return low - share * H; });
    let cost = pts.map((q, i) => i ? (q[2] - pts[i - 1][2]) / more[kind[i]] + (i === d ? 90 : 0) + stops.reduce((a, n) => a + (i === n.i + 1 ? n.n * n.per : 0), 0) : 0), sum = 0; const all = cost.reduce((a, b) => a + b, 0), tight = Math.min(1, room * .94 / all); cost = cost.map(c => sum += c * tight);
    // The nearest there is to that without ever going faster (pool adjacent violators)
    const pools = []; wants.forEach((y, i) => { let a = [y - cost[i], Math.abs(i - d) < 14 || stops.some(n => Math.abs(i - n.i) < 5) ? 6 : [4, 5, .04][kind[i]], 1]; while (pools.length && pools.at(-1)[0] > a[0]) { const b = pools.pop(); a = [(a[0] * a[1] + b[0] * b[1]) / (a[1] + b[1]), a[1] + b[1], a[2] + b[2]]; } pools.push(a); });
    steps = []; pools.forEach(([y, , n]) => { while (n--) { const i = steps.length; steps.push([Math.max(0, Math.min(room - cost.at(-1), y)) + cost[i], pts[i][2], pts[i][0], pts[i][1]]); } });
    stops.forEach(n => { n.from = steps[n.i][0]; n.each = (steps[n.i + 1][0] - n.from) / n.n; });
    const turn = slim ? 700 : 1300;
    caps = pts.map((q, i) => q[2] >= whole[0] - 60 && q[2] <= whole[1] ? fast * (slim ? .46 : .4) : i === d ? fast * .45 : stops.some(n => n.i === i) ? fast * .3 : kind[i] === 1 ? fast * .6 : fast);
    for (let i = 1; i < caps.length; i++) caps[i] = Math.min(caps[i], Math.sqrt(caps[i - 1] ** 2 + 2 * turn * GAP)); for (let i = caps.length - 2; i >= 0; i--) caps[i] = Math.min(caps[i], Math.sqrt(caps[i + 1] ** 2 + 2 * turn * GAP));
    speedy = slim ? 620 : 1300;
    // where it is in sight, on a stretch that is almost level
    hops = []; tall = slim ? 30 : 58; for (let s = home + 260, free = 0; s < steps.at(-1)[1] - 200; s += 20) { if (s < free) continue; const a = point(s), b = point(s + 30); if (stops.some(n => Math.abs(s - n.at) < 240) || s > dock.from - 80 && s < dock.to + 40 || rings.some(n => Math.hypot(a.x - n[0], a.y - n[1]) < n[2] * 2.2) || a.x < 40 || a.x > W - 40 || Math.abs(b.y - a.y) > 9 || panes.some(n => a.x > n.l - 20 && a.x < n.r + 20 && a.y > n.t - 30 && a.y < n.b + 20)) continue; hops.push(s); free = s + (slim ? 330 : 560); }
    // How far it walks with nobody scrolling: to the edge of the print. There it falls, down to where the blue ends, and stays on that
    // (`at`, standing at y `floor`) until the page moves on; then it hops over, onto the line on the paper (`land`)
    { const was = strolled > limit + 1; let a = home; while (a < long && centre(a)[0] > g.l - R * .35) a += 2; let b = a; const floor = sits(side, foot); while (b < long && point(b).y < floor) b += 2; b -= 2; while (b < long && point(b).y < floor) b += .1; let c = b; while (c < long && (point(c).y < foot + 20 || point(c).x < side + (slim ? 52 : 120))) c += 2;
      ledge = { from: a, at: b, land: c, foot, floor }; limit = a; strolled = was ? b : Math.min(strolled, a); }
    if (still) for (const l of [path, skyPath]) { l.style.strokeDasharray = `${long + 99} ${long * 2}`; l.style.strokeDashoffset = -sprout; } follow(true);
  };
  const perch = () => { const b = bolt.getBoundingClientRect(), u = b.width / 24; return [b.left + 12 * u - edge(), b.top + 2.05 * u - brink() - R, u]; }; // on top of the padlock
  const SOON = 1.3, START = 1.14; // in heights of the screen, where the ground under a window is when the ball should be there, and when it jumps
  const target = () => { const t = reach(), off = Math.max(0, strolled - home); return Math.max(strolled, t + off * Math.max(0, 1 - scrollY / innerHeight)); }; // it goes on from as far as it had walked
  const reach = () => {
    const y = scrollY; if (y < 6) return home;
    let a = 0, b = steps.length - 1; while (a < b) { const m = (a + b + 1) >> 1; steps[m][0] <= y ? a = m : b = m - 1; }
    const p = steps[a], q = steps[a + 1]; return q ? p[1] + (q[1] - p[1]) * Math.max(0, Math.min(1, (y - p[0]) / Math.max(1, q[0] - p[0]))) : p[1];
  };
  const place = (now = performance.now()) => {
    const s = Math.max(0, Math.min(at, steps.at(-1)[1])), q = point(s), ahead = point(s + 1), t = Math.atan2(ahead.y - q.y, ahead.x - q.x), end = steps.at(-1)[1];
    // It rides on top, whichever way the line goes, and like a bead where it goes straight down
    const c = Math.cos(t), pen = Math.max(0, Math.min(1, (s - whole[2] + 46) / 46, (whole[3] + 46 - s) / 46)), over = Math.max(-1, Math.min(1, c / .4)) * R * (1 - pen); // and it is the pen itself that draws the heart
    // The line is drawn as far as the ball has been
    const begin = rope ? rope.land : sprout, drawn = !out ? (home + 2 - sprout) * reel : s >= end - 1 ? long + 99 : Math.max(s, rope ? 0 : home) + 2 - begin; for (const l of [path, skyPath]) { l.style.strokeDasharray = `${Math.max(0, drawn)} ${long * 2 + 999}`; l.style.strokeDashoffset = drawn > 0 ? -begin : 1; l.style.opacity = out ? '' : Math.min(1, reel * 4); } // and there is none before the kick
    const there = met && ride?.kind !== 'bolt'; // the last C has it, until that is well out of sight
    // It is in front of the windows while it is off the line, and also as it comes to one and bounces under it
    const low = ride && /heel|drop|hop/.test(ride.kind), top = s > limit - 90 && s < ledge.land + 40 && (ride || s > limit - 20), infront = !!ride || top || s > dock.from && s < dock.to || s > press.at - 160 && s < press.at + 1 || s > press.to - 1 && s < press.to + 60 || stops.some(n => s > n.at - 420 && s < n.at + 60) || s >= end - 1; ball.style.opacity = skyBall.style.opacity = out && !there && !infront ? 1 : 0; rider.style.opacity = out && !there && infront ? 1 : 0;
    // only on the way down the page, and never two at a time
    if (s > was && !lift(now) && hops.some(h => was < h && s >= h)) { hop = now; hopBy = 1; } was = s;
    const j = lift(now) || { up: 0, flat: 0 }, sq = 1 - .24 * j.flat;
    let x = q.x + Math.sin(t) * over, y = q.y - c * over - j.up * tall * hopBy + R * (1 - sq), wide = 1 / sq, high = sq;
    rider.parentNode.classList.toggle('on-blue', ride?.kind === 'bolt' ? ride.y > ride.blue[0] && ride.y < ride.blue[1] : (low || top) && (low ? ride.y : y) < ledge.foot + 6); // as light as on the blue there
    if (low) { const fast = Math.hypot(ride.vx, ride.vy), st = Math.min(.2, fast / 3600), f = ride.flat || 0, to = f ? `translate(${ride.x} ${ride.y + R * f}) scale(${1 / (1 - f)} ${1 - f})` : `translate(${ride.x} ${ride.y}) rotate(${Math.atan2(ride.vy, ride.vx) * 180 / Math.PI}) scale(${1 + st} ${1 / (1 + st)})`; rider.style.fill = ''; for (const b of [ball, skyBall, rider]) b.setAttribute('transform', to); return; }
    if (ride) { // off the line: where the springs and the fall have it, pulled long by its own speed
      x = ride.x; y = ride.y; const fast = Math.hypot(ride.vx, ride.vy), st = Math.min(.2, fast / 3600) * ride.loose + ride.flat, dir = ride.flat ? 90 : Math.atan2(ride.vy, ride.vx) * 180 / Math.PI;
      rider.style.fill = !ride.dye ? '' : `color-mix(in oklab, ${wheel.knob.style.backgroundColor} ${Math.round(ride.dye * 100)}%, var(--paper))`;
      rider.setAttribute('transform', `translate(${x} ${y}) rotate(${dir}) scale(${ride.size * (1 + st)} ${ride.size / (1 + st)})`); return;
    } else rider.style.fill = '';
    const to = `translate(${x} ${y}) scale(${wide} ${high})`; (infront ? rider : ball).setAttribute('transform', to); if (!infront) skyBall.setAttribute('transform', to);
  };
  // The ball has weight: it is slow to set off, never fast, and rolls on for a while when the page has stopped
  let then = 0, ride = null, rode = false, encore = false, dash = 0, hold = null, rest = 0;
  const move = dt => {
    const gap = aim - at, way = Math.sign(gap), i = Math.max(0, Math.min(steps.length - 1, Math.round((at - home) / 12))), p = steps[i], y = (p[3] - scrollY) / innerHeight, wide = path.ownerSVGElement.clientWidth, from = at;
    if (y < -.06 || y > 1.06 || p[2] < -R * 1.5 || p[2] > wide + R * 1.5) { // nobody sees it: it hurries to where it can be seen again
      const most = y < -.06 || y > 1.06 ? 1500 + Math.abs(gap) * .5 : 1800; dash = Math.min(most, Math.max(dash, Math.abs(v), 160) + 3000 * dt); at += way * Math.min(Math.abs(gap), dash * dt); v = way * Math.min(dash, caps[i]);
    } else {
      dash = 0; const calm = at > whole[2] - 30 && at < whole[3] + 6, late = Math.max(0, Math.min(1, gap > 0 ? ((calm ? .06 : .2) - y) / .2 : (y - .8) / .2)), most = caps[i] * (1 + .9 * late) * (1 + (calm ? 0 : .3) * Math.max(0, Math.min(1, (Math.abs(gap) - 260) / 400))); // about to be left behind, it runs
      let a = gap * 6.8 - 5.2 * v; if (a * v >= 0) a = Math.max(-speedy * (1 + 2 * late), Math.min(speedy * (1 + 2 * late), a));
      v += a * dt; if (Math.abs(v) > most) v = Math.sign(v) * Math.max(most, Math.abs(v) - speedy * 4 * dt); at += v * dt;
    }
    for (const n of stops) {
      if (at < n.at - 60 && (n.passed || n.done)) { n.passed = false; n.done = 0; if (n.kind === 'split') setSplit(false); }
      if (!n.passed && at >= n.at - 12 && at >= from) { if (n.y > scrollY + 60 + n.h * .45) { hold = n; v = 0; rest = 0; return; } passed(n); }
    }
    if (latch) {
      if (at < latch.at - 60) latch.passed = false;
      if (!latch.passed && from < latch.at && at >= latch.at) { if (latch.y > scrollY + 30) { hold = latch; at = latch.at; v = 0; return; } latch.passed = true; }
    }
    if (at < ledge.from - 40) fell = false;
    if (!fell && from < ledge.from && at >= ledge.from) { fell = true; if (point(ledge.from).y - scrollY > 40) { drops(); return; } }
    if (at < press.at - 60 && pressed) { pressed = false; pick(false); }
    if (!pressed && at >= press.at) { const y = press.y - scrollY; if (from < press.at && y > 40 && y < innerHeight - 30) { presses(); return; } pressed = true; pick(true, false); }
    if (rode && at < dock.at - dock.pull - 40) { rode = false; if (encore) { encore = false; follow(); } } // back on the top of the window, for another go
    if (encore && !ride && at >= dock.to - 2 && at <= dock.to + 6 && wheel.ready && dock.y > scrollY + innerHeight * .1 && dock.y < scrollY + innerHeight * .8) { encore = false; catches(); return; } // from below, it jumps up into the editor
    if (!rode && from < dock.at - dock.pull && at >= dock.at - dock.pull) { rode = true; if (wheel.ready && dock.y > scrollY + 20 && dock.y < scrollY + innerHeight - 20) catches(); }
  };
  // It gets to the top of a window before that is all on the screen, and jumps down onto it as soon as it can be seen to; then it does all it has
  // to do there, whether the page moves or not. Only when the window has gone does it leave early
  const passed = n => { n.passed = true; n.done = n.n; hold = null; if (n.kind === 'split') setSplit(true); };
  const waits = dt => {
    const n = hold, y = n.y - scrollY; rest -= dt;
    if (n.kind === 'bolt') { if (y < 30) passed(n); else if (aim < n.at - 60) hold = null; else if (y < sill() * .8) bolts(); return; }
    if (y < 60 + n.h * .45) return passed(n);
    if (n.done >= n.n) { if (rest < 0) passed(n); return; }
    if (aim < n.at - 60 && (!n.done || y > innerHeight * 1.4)) { hold = null; return; }
    if (rest < 0 && (n.done || y < innerHeight * START)) jumps(n);
  };
  const fling = (a, b, up, g) => { const top = Math.min(a[1], b[1]) - up, u = Math.sqrt(2 * g * (a[1] - top)), T = u / g + Math.sqrt(2 * g * (b[1] - top)) / g; return { a, vx: (b[0] - a[0]) / T, vy: -u, g, T }; };
  const jumps = n => {
    const host = n.kind === 'split' ? split : spaces, b = $(n.kind === 'split' ? '.tabs' : '.rail', host).getBoundingClientRect(), w = host.getBoundingClientRect(), l = b.left - edge(), t = w.top - brink(), slim = innerWidth <= 760, g = slim ? 3200 : 4400;
    const foot = centre(n.at), here = centre(at), up = n.kind === 'split' ? [l + b.width * .5, b.top + b.height / 2 + scrollY] : [l + b.width * .8, t + w.height * [.5, .42, .56][n.done % 3]], left = [l + Math.max(R * .9, b.width * .13), up[1] + 5];
    ride = { kind: 'jump', n, host, phase: 'crouch', t: 0, x: here[0], y: here[1], here, foot, up, left, g, slim, vx: 0, vy: 0, size: 1, grow: 0, dye: 0, loose: 1, flat: 0, cx: 0, cy: 0, cu: 0, cv: 0, base: Math.round(space) };
    springs.delete('space');
  };
  const jumping = dt => {
    const r = ride, far = r.n.y < scrollY + innerHeight * .45 ? 1.4 : 1; // a little quicker when the window is about to leave
    let left = Math.min(.1, dt) * far;
    const next = (phase, more = {}) => { r.phase = phase; r.t = 0; Object.assign(r, more); };
    for (; left > 0; left -= 1 / 240) { const h = Math.min(left, 1 / 240); r.t += h;
      r.cu += (-420 * r.cx - 13 * r.cu) * h; r.cv += (-420 * r.cy - 13 * r.cv) * h; r.cx += r.cu * h; r.cy += r.cv * h;
      r.grow += (330 * ((r.phase === 'drag' ? .9 : 1) - r.size) - 17 * r.grow) * h; r.size += r.grow * h;
      if (r.phase === 'crouch') { // it gathers itself
        const p = Math.min(1, r.t / .12); r.flat = -.2 * Math.sin(p * Math.PI * .75); r.y = r.here[1] + R * -r.flat; if (p === 1) next('up', { flat: 0, fly: fling(r.here, r.up, r.slim ? 30 : 54, r.g) });
      } else if (r.phase === 'up' || r.phase === 'down') {
        const f = r.fly, t = Math.min(r.t, f.T); r.x = f.a[0] + f.vx * t; r.y = f.a[1] + f.vy * t + f.g * t * t / 2; r.vx = f.vx; r.vy = f.vy + f.g * t;
        if (t < f.T) continue;
        if (r.phase === 'down') { // back on the ground
          const n = r.n; r.host.style.translate = ''; ride = null; at = was = n.at; n.done++; rest = n.y < scrollY + innerHeight * .45 ? .06 : .26; hop = performance.now(); hopBy = r.slim ? .6 : .5; v = 0; return;
        }
        r.grow -= 3; r.cv += r.n.kind === 'split' ? 170 : 30; r.vx = r.vy = 0;
        if (r.n.kind === 'split') { setSplit(true, 5); next('down', { fly: fling([r.x, r.y], r.foot, r.slim ? 40 : 70, r.g) }); } else next('drag');
      } else { // stuck to the sidebar, it pulls the space along with it, to the edge of the window and back off it
        const p = Math.min(1, r.t / .34), q = p < .5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2 * .9 - .2 * (1 - p) * (p - .5), e = p < 1 ? q : 1; r.x = r.up[0] + (r.left[0] - r.up[0]) * e; r.y = r.up[1] + (r.left[1] - r.up[1]) * e; showSpace(r.base + .66 * e);
        if (p === 1) { r.cu -= 120; r.grow -= 2.4; spring('space', r.base + .66, 2.4, r.base + 1, showSpace, 1.9, .62); setTimeout(say, 500); next('down', { fly: fling([r.x, r.y], r.foot, r.slim ? 26 : 46, r.g) }); }
      }
    }
    r.host.style.translate = `${r.cx.toFixed(2)}px ${r.cy.toFixed(2)}px`;
  };
  // Off the edge of the print: it falls, bounces a little on the end of the blue, and stays there, in a dip of the wave. Now and then it
  // comes down on the crest beside that (`tip`), keeps its balance for a moment, and rolls in
  const drops = () => { const [x, y] = centre(ledge.from), dip = point(ledge.at).x, tip = Math.random() < .5 ? (Math.random() < .5 && dip > R + 9 ? -1 : 1) : 0, land = dip + tip * 8.5, to = [land, sits(land)]; fell = true; at = ledge.from; v = 0; ride = { kind: 'drop', t: 0, x, y, x0: x, y0: y, to, dip, tip, sway: 0, vx: 0, vy: 0, g: innerWidth <= 760 ? 1500 : 2100, flat: 0, hit: 9 }; };
  const dropping = dt => {
    const r = ride; for (let left = Math.min(.1, dt); left > 0; left -= 1 / 240) { const h = Math.min(left, 1 / 240); r.t += h; r.hit += h;
      const rests = () => { ride = null; at = was = strolled = ledge.at; v = 0; perched = performance.now(); follow(); };
      if (r.sway) { // on the crest: to one side, to the other, and then down into the dip, where it rocks until it lies still
        r.sway += h; r.vy = 0; r.flat = 0; const u = r.sway;
        if (u < .85) { r.x = r.to[0] + 1.5 * Math.sin(u * 14) * Math.sin(Math.PI * u / .85) - r.tip * 1.1 * (u / .85) ** 3; r.vx = 0; }
        else { r.vx += (1500 * (sits(r.x + .5) - sits(r.x - .5)) - 7 * r.vx) * h; r.x += r.vx * h; if (u > 2.6 || Math.abs(r.x - r.dip) < .15 && Math.abs(r.vx) < 3) return rests(); }
        r.y = sits(r.x); continue;
      }
      const p = Math.min(1, r.t / .3), x = r.x0 + (r.to[0] - r.x0) * (1 - (1 - p) ** 2); r.vx = (x - r.x) / h; r.x = x; r.vy += r.g * h; r.y += r.vy * h;
      if (r.y >= r.to[1]) { r.y = r.to[1]; r.hit = 0; r.hard = Math.min(1, r.vy / 1100); r.vy *= -.36; if (r.vy > -70) { if (!r.tip) return rests(); r.sway = 1e-3; r.vy = 0; } }
    }
    r.flat = r.hit < .11 ? .24 * r.hard * Math.sin(Math.PI * r.hit / .11) : 0; at = Math.max(at, ledge.from + (ledge.at - ledge.from) * Math.min(1, (r.y - r.y0) / (r.to[1] - r.y0)));
  };
  const leaves = now => perched && now - perched > 260 && scrollY >= 6 && (ledge.foot - scrollY < 90 || aim > ledge.at + 24 && ledge.foot - scrollY < innerHeight * .95);
  const perching = now => {
    at = ledge.at; v = 0; if (!leaves(now)) return; perched = 0; const a = centre(at), slim = innerWidth <= 760;
    if (ledge.foot - scrollY < 20) { at = was = ledge.land; return; } // nobody sees it
    ride = { kind: 'hop', t: 0, x: a[0], y: a[1], fly: fling(a, centre(ledge.land), slim ? 30 : 46, slim ? 1500 : 2000), vx: 0, vy: 0, flat: 0 };
  };
  const hopping = dt => {
    const r = ride, f = r.fly; r.t += dt; const u = r.t - .1; if (u < 0) { r.flat = .2 * Math.sin(Math.PI * r.t / .1); return; } // it gathers itself
    const t = Math.min(u, f.T); r.flat = 0; r.x = f.a[0] + f.vx * t; r.y = f.a[1] + f.vy * t + f.g * t * t / 2; r.vx = f.vx; r.vy = f.vy + f.g * t; at = ledge.at + (ledge.land - ledge.at) * (t / f.T) ** 2;
    if (u >= f.T) { ride = null; at = was = ledge.land; v = Math.max(80, f.vx * .8); hop = performance.now(); hopBy = .6; follow(); }
  };
  // In from the left onto the padlock, which shuts under it and has to get itself open again; that throws the ball up, and down it comes once
  // more. Then it sits there until the page moves on, or until somebody presses the padlock and it all happens again
  const bolts = () => {
    const a = centre(at), b = perch(), s = box($('.plain')), slim = innerWidth <= 760, W = document.body.clientWidth, seen = !met && a[1] > scrollY && a[1] < scrollY + innerHeight && a[0] > -R && a[0] < W + R; if (latch && at >= latch.at - 1) latch.passed = true; hold = null; v = 0; hop = -1e4;
    const from = seen ? [a[0], a[1]] : [-R - 12, b[1] + 50], high = Math.max(24, Math.min(slim ? 62 : 84, b[1] - s.t - R - 4)); // it does not leave the blue
    springs.delete('bolt'); calms(); bolt.classList.add('busy');
    ride = { kind: 'bolt', phase: 'fly', t: 0, n: 0, x: from[0], y: from[1], from, seen, b, high, blue: [s.t, s.b], fly: fling(from, b, high, slim ? 1300 : 1700), vx: 0, vy: 0, size: 1, dye: 0, loose: 1, flat: 0 };
    if (!frame) { then = performance.now(); frame = requestAnimationFrame(roll); }
  };
  const bolting = dt => {
    const r = ride, [X, Y, u] = r.b, away = Y < scrollY - 40 || Y > scrollY + innerHeight + 60; r.t += dt; r.clock = (r.clock || 0) + dt;
    const end = () => { ride = null; was = at; follow(); };
    if (away) { calms(); return end(); }
    const toss = up => { r.fly = fling([r.x, r.y], [X, Y], up, 8 * up / .74 ** 2); r.phase = 'fly'; r.t = 0; }, sit = () => { r.x = X + stir.x * u; r.y = Y + stir.y * u; r.vx = r.vy = 0; };
    if (r.phase === 'fly' || r.phase === 'off') {
      if (r.phase === 'off' && r.t < .1) { r.flat = -.18 * Math.sin(Math.PI * r.t / .1); r.y = Y - R * r.flat; return; }
      const f = r.fly, t = Math.min(r.t - (r.phase === 'off' ? .1 : 0), f.T); r.flat = 0; r.x = f.a[0] + f.vx * t; r.y = f.a[1] + f.vy * t + f.g * t * t / 2; r.vx = f.vx; r.vy = f.vy + f.g * t;
      if (r.n && r.phase === 'fly') { mood(r.clock); if (r.t < .3) r.y = Math.min(r.y, Y + stir.y * u); } // it is still glad of it, and pushes it up as it comes back
      if (t < f.T) return; if (r.phase === 'off') return end();
      stir.hard = Math.max(.75, Math.min(1, r.vy / (innerWidth <= 760 ? 400 : 530))); stir.lean = r.n ? (r.n % 2 ? -.4 : .3) : Math.sign(f.vx); r.t = r.clock = 0; r.phase = r.n < 2 ? 'on' : 'rest'; r.y0 = scrollY;
    }
    r.flat = r.t < .18 ? -.26 * Math.sin(Math.PI * r.t / .18) : r.t < .36 ? .08 * Math.sin(Math.PI * (r.t - .18) / .18) : 0; mood(r.t, r.phase === 'rest'); sit(); r.y -= R * r.flat;
    if (r.phase === 'on') { if (r.t >= OPENS) { r.n++; toss(r.n < 2 ? r.high : r.high * .7); r.clock = OPENS; } return; }
    r.calm = r.t > 1.3; if (r.calm && bolt.classList.contains('busy')) { calms(); bolt.classList.add('busy'); stir.x = stir.y = 0; }
    if (r.calm && Math.abs(scrollY - r.y0) > 30) { calms(); r.calm = false; r.phase = 'off'; r.t = 0; r.x = X; r.y = Y; r.fly = fling([X, Y], r.from, r.seen ? r.high * .6 : 26, innerWidth <= 760 ? 1300 : 1700); }
  };
  const again_ = () => {
    if (still || back) return; if (ride?.kind === 'bolt') { if (ride.calm) { bolt.classList.add('busy'); Object.assign(ride, { phase: 'fly', t: 0, n: 0, calm: false, fly: fling([ride.x, ride.y], ride.b, ride.high * .7, 8 * ride.high * .7 / .6 ** 2) }); if (!frame) { then = performance.now(); frame = requestAnimationFrame(roll); } } return; }
    if (!ride && out && !last.playing) bolts();
  };
  bolt.addEventListener('click', again_); bolt.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); again_(); } });
  // At the welcome it jumps off the line, comes down on Arc, which gives way and is picked, and off that onto the line under the window
  const presses = () => {
    const c = $('.arc', welcome).getBoundingClientRect(), a = centre(press.at), w = welcome.getBoundingClientRect(), slim = innerWidth <= 760, g = slim ? 1900 : 2600, p = shown($$('.pane')[0]), to = [c.left + c.width * .4 - edge(), c.top + c.height * .5 - brink()]; at = press.at; v = 0;
    if (to[0] < p.l || to[0] > p.r || to[1] > p.b || !w.width) { pressed = true; pick(true, false); return; } // that part of it has been cut off
    ride = { kind: 'press', host: welcome, phase: 'there', t: 0, x: a[0], y: a[1], to, g, slim, fly: fling(a, to, slim ? 46 : 84, g), vx: 0, vy: 0, size: 1, dye: 0, loose: 1, flat: 0, cx: 0, cy: 0, cu: 0, cv: 0 }; pressed = true;
  };
  const pressing = dt => {
    const r = ride; for (let left = Math.min(.1, dt); left > 0; left -= 1 / 240) { const h = Math.min(left, 1 / 240); r.t += h;
      r.cu += (-420 * r.cx - 13 * r.cu) * h; r.cv += (-420 * r.cy - 13 * r.cv) * h; r.cx += r.cu * h; r.cy += r.cv * h;
      if (r.phase === 'on') { const p = Math.min(1, r.t / .15); r.flat = -.17 * Math.sin(p * Math.PI); r.y = r.to[1] - R * r.flat * .5; if (p === 1) { r.flat = 0; r.phase = 'back'; r.t = 0; r.fly = fling(r.to, centre(press.to), r.slim ? 54 : 96, r.g); } continue; }
      const f = r.fly, t = Math.min(r.t, f.T); r.x = f.a[0] + f.vx * t; r.y = f.a[1] + f.vy * t + f.g * t * t / 2; r.vx = f.vx; r.vy = f.vy + f.g * t; if (r.phase === 'back') at = press.at + (press.to - press.at) * (t / f.T) ** 2; if (t < f.T) continue;
      if (r.phase === 'there') { r.phase = 'on'; r.t = 0; r.cv += 150; r.vx = r.vy = 0; pick(true); }
      else { r.host.style.translate = ''; ride = null; at = was = press.to; v = Math.min(260, Math.abs(f.vx) * .6 + 60); hop = performance.now(); hopBy = .7; follow(); return; }
    }
    r.host.style.translate = `${r.cx.toFixed(2)}px ${r.cy.toFixed(2)}px`;
  };
  // Close enough, the empty place on the wheel pulls it off the line like a magnet. It shoots past, swings back and sits; goes
  // twice round with the colours of the window after it; is pressed down, and springs out over the edge onto the line below.
  const centre = s => { const q = point(s), n = point(s + 1), t = Math.atan2(n.y - q.y, n.x - q.x), over = Math.max(-1, Math.min(1, Math.cos(t) / .4)) * R; return [q.x + Math.sin(t) * over, q.y - Math.cos(t) * over, t]; };
  const socket = () => { const b = wheel.knob.getBoundingClientRect(), a = Math.abs(ride?.ca || 0) * Math.PI / 180; return [b.left + b.width / 2 - edge(), b.top + b.height / 2 - brink(), b.width / (Math.cos(a) + Math.sin(a)) / 2 / R * 1.04]; }; // tilted, its box is larger than it is
  const catches = () => {
    const [x, y, t] = centre(at), k = socket(), c = wheel.card.getBoundingClientRect(); // `ox`, `oy`: how far it is from its place; `cx`, `cy`: how far the editor has been knocked
    ride = { phase: 'in', t: 0, x, y, vx: v * Math.cos(t), vy: v * Math.sin(t), ox: x - k[0], oy: y - k[1], size: 1, grow: 0, dye: 0, loose: 1, flat: 0, cx: 0, cy: 0, cu: 0, cv: 0, ca: 0, cw: 0, half: [c.width / 2, c.height / 2], arm: [(k[0] + edge() - c.left) / c.width * 2 - 1, (k[1] + brink() - c.top) / c.height * 2 - 1], sat: false }; // `ca`: how far it is tilted, in degrees; `arm`: where the ball comes down on it, from its middle
    if (Math.hypot(ride.ox, ride.oy) > 90) { ride.phase = 'dive'; ride.hang = -.1; } // from the top of the window: it gathers itself, and comes down right in
    ride.ou = ride.vx; ride.ov = ride.vy; at = dock.at; v = 0; lock(true);
  };
  const lock = on => { theme.classList.toggle('busy', on); wheel.card.inert = on; };
  const knock = (x, y) => { ride.cu += x; ride.cv += y; ride.cw += (ride.arm[0] * y - ride.arm[1] * x) * .16; }; // off its middle it tilts as well
  const sway = (x, y, a) => { const [w, h] = ride.half, q = a * Math.PI / 180, c = Math.cos(q), n = Math.sin(q); return { translate: `${(x + w - w * c + h * n).toFixed(2)}px ${(y + h - w * n - h * c).toFixed(2)}px`, rotate: `${a.toFixed(3)}deg` }; }; // round its middle, though it is scaled from its corner
  const spin = x => { const c = .55; return x < .5 ? (2 * x) ** 2 * ((c + 1) * 2 * x - c) / 2 : ((2 * x - 2) ** 2 * ((c + 1) * (2 * x - 2) + c) + 2) / 2; }; // it takes a run, and goes a little too far
  const ROUND = 2.9, PRESS = .2;
  const riding = dt => {
    const r = ride, gone = dock.y < scrollY - 60 || dock.y > scrollY + innerHeight + 60; let k = socket(); if (gone) dt = Math.min(.1, dt * (r.phase === 'fall' ? 1.25 : 3)); // out of sight it hurries, and still falls all the way, so that it comes into view from above
    const done = () => { const { translate, rotate } = wheel.card.style; if (!gone && translate) wheel.card.animate([{ translate, rotate }, { translate: '0 0', rotate: '0deg' }], { duration: 420, easing: 'ease-out' }); wheel.card.style.translate = wheel.card.style.rotate = ''; wheel.end(); lock(false); at = Math.max(at, dock.to); ride = null; };
    if (r.phase === 'dive') {
      const slim = innerWidth <= 760, f = fling([r.ox + k[0], r.oy + k[1]], k, slim ? 40 : 76, slim ? 1900 : 2600); r.hang += dt;
      if (r.hang < 0) { r.flat = .2 * Math.sin(Math.PI * (r.hang + .1) / .1); r.x = f.a[0]; r.y = f.a[1] + R * r.flat; r.vx = r.vy = 0; return; }
      const t = Math.min(r.hang, f.T); r.flat = 0; r.x = f.a[0] + f.vx * t; r.y = f.a[1] + f.vy * t + f.g * t * t / 2; r.vx = f.vx; r.vy = f.vy + f.g * t; if (t < f.T) return;
      r.phase = 'in'; r.t = 0; r.ou = r.vx * .3; r.ov = r.vy * .3; r.ox = -r.ou * .01; r.oy = -r.ov * .01; r.hit = true; knock(r.vx * .22, Math.min(1400, r.vy) * .34); return; // all its weight comes down on the editor, which gives way, and rocks until it is still
    }
    if (r.phase === 'turn') { if (!wheel.ready) { wheel.end(false); r.phase = 'press'; r.t = 0; } else { const x = Math.min(1, (r.t + dt) / ROUND); wheel.turn(720 * spin(x)); k = socket(); if (x === 1) { wheel.end(); r.phase = 'press'; r.t = 0; dt = 0; } } }
    if (r.phase !== 'fall') { // from here to where it has to land, up first
      const land = centre(dock.to), g = innerWidth <= 760 ? 1900 : 2700, top = k[1] - (innerWidth <= 760 ? 46 : 80), up = Math.sqrt(2 * g * (k[1] - top)), T = up / g + Math.sqrt(2 * Math.max(1, land[1] - top) / g); r.go = { x: k[0], y: k[1], u: (land[0] - k[0]) / T, up, g, T };
    }
    for (let left = dt; left > 0; left -= 1 / 240) { const h = Math.min(left, 1 / 240); r.t += h;
      r.cu += (-230 * r.cx - 7.6 * r.cu) * h; r.cv += (-230 * r.cy - 7.6 * r.cv) * h; r.cw += (-170 * r.ca - 5.6 * r.cw) * h; r.cx += r.cu * h; r.cy += r.cv * h; r.ca += r.cw * h;
      if (r.phase === 'fall') { r.grow += (190 * (1 - r.size) - 11 * r.grow) * h; r.size += r.grow * h; continue; }
      const w = 16, was = r.ox * r.ou + r.oy * r.ov; let to = [0, 0], big = k[2];
      if (r.phase === 'press') { const n = Math.hypot(r.go.u, r.go.up), p = Math.min(1, r.t / PRESS); to = [-r.go.u / n * 9 * p, r.go.up / n * 9 * p]; big *= 1 - .16 * p; }
      r.ou += (w * w * (to[0] - r.ox) - .84 * w * r.ou) * h; r.ov += (w * w * (to[1] - r.oy) - .84 * w * r.ov) * h; r.ox += r.ou * h; r.oy += r.ov * h;
      r.grow += (330 * (big - r.size) - 17 * r.grow) * h; r.size += r.grow * h;
      if (!r.sat && was < 0 && r.ox * r.ou + r.oy * r.ov >= 0) { r.sat = true; if (!r.hit) knock(r.ou * .3, r.ov * .3 + 120); r.grow -= 2.2; } // it goes in, and the editor feels it
    }
    if (r.phase === 'in') { r.dye = Math.max(r.dye, Math.min(1, 1 - (Math.hypot(r.ox, r.oy) - 8) / 40)); if (r.sat) r.dye = 1; if (r.t > .62) { r.phase = 'turn'; r.t = 0; wheel.begin(); } }
    else if (r.phase === 'press' && r.t >= PRESS) { r.phase = 'fall'; r.t = 0; r.go.x = r.x; r.go.y = r.y; r.go.u = (centre(dock.to)[0] - r.x) / r.go.T; r.grow = 3; knock(-r.go.u * .35, 190); }
    if (r.phase === 'fall') {
      const { x, y, u, up, g, T } = r.go, t = Math.min(T, r.t), end = centre(dock.to), miss = (end[1] - (y - up * T + g * T * T / 2)) * (t / T) ** 2; r.loose = 1; r.dye = Math.max(0, 1 - t / .3);
      r.x = x + u * t; r.y = y - up * t + g * t * t / 2 + miss; r.vx = u; r.vy = g * t - up; at = dock.at + (dock.to - dock.at) * (t / T) ** 2;
      if (r.t >= T) { at = was = dock.to; done(); v = Math.min(caps[0] || 300, Math.abs(u) * .9 + 60); hop = performance.now(); hopBy = 1.1; follow(); return; }
    } else { r.x = k[0] + r.ox; r.y = k[1] + r.oy; r.vx = r.ou; r.vy = r.ov; r.loose = r.phase === 'in' ? 1 : 0; }
    Object.assign(wheel.card.style, sway(r.cx, r.cy, r.ca));
  };
  // The heart is closed, and the line ends beside the C. The ball hops on the spot until the last C has come into view, jumps, and falls all the
  // way down to it. That gets ready as it falls, takes it on its tip, and plays on at its own pace and to the end
  const sill = () => $('.frame').getBoundingClientRect().bottom; // how far down the page can be seen: the editor may lie over the rest
  const waiting = () => !met && !ride && !hold && at >= steps.at(-1)[1] - 1 && aim >= steps.at(-1)[1] - 1;
  const ready = now => {
    const H = sill(), c = (mitt.floor - scrollY) / H, y = tip[1] - scrollY; at = steps.at(-1)[1]; v = 0;
    if (c < 0) { met = true; last.time = last.long; last.bare = false; done(); return false; } // it has gone by already
    if (c < 1.02 || y < 210) { leaps(c); return true; }
    if (y < 0 || y > H || bob.n > 5) return false;
    if (now > bob.t) { if (bob.n) { hop = now; hopBy = .55; } bob.n++; bob.t = now + (bob.n > 1 ? 1250 : 180); }
    return true;
  };
  // With the last C still below the screen it jumps right out at the top, and comes down once that is there
  const ABOVE = 90, falls_ = (a, b, up) => Object.assign(ride, { phase: 'fall', t: 0, a, fly: fling(a, b, up, innerWidth <= 760 ? 1900 : 2500) });
  const leaps = c => {
    const [x, y] = centre(at), q = { x, y }, seen = q.y > scrollY - ABOVE; hop = -1e4;
    ride = { kind: 'leap', phase: seen ? 'crouch' : 'high', t: 0, x: q.x, y: seen ? q.y : scrollY - ABOVE, a: [q.x, q.y], near: c < 1.02, vx: 0, vy: 0, size: 1, dye: 0, loose: 1, flat: 0, began: false };
    last.pause(); last.time = 0; last.bare = true;
  };
  const leaping = dt => {
    const r = ride, slim = innerWidth <= 760, g = slim ? 1900 : 2500; r.t += dt;
    if (r.phase === 'crouch') {
      const p = Math.min(1, r.t / .14); r.flat = -.2 * Math.sin(p * Math.PI * .75); r.y = r.a[1] + R * -r.flat; if (p < 1) return; r.flat = 0;
      if (r.near) falls_(r.a, [mitt.x, mitt.y], slim ? 54 : 90); else { r.phase = 'up'; r.t = 0; r.vy = -Math.sqrt(2 * g * Math.max(60, r.a[1] - scrollY + ABOVE + 30)); }
    }
    if (r.phase === 'up') { r.vy += g * dt; r.y += r.vy * dt; if (r.y < scrollY - ABOVE || r.vy >= 0) { r.phase = 'high'; r.vy = 0; } return; }
    if (r.phase === 'high') {
      r.y = scrollY - ABOVE; if (tip[1] - scrollY > innerHeight * .45 && mitt.floor - scrollY > sill() * 1.02) { r.back = true; falls_([r.a[0], r.y], r.a, 1); } // the page has gone back up, and so it comes down where it was
      else if (mitt.floor - scrollY < sill() * 1.04) falls_([r.x, Math.min(r.y, mitt.y - 520)], [mitt.x, mitt.y], 1); else return;
    }
    const f = r.fly, t = Math.min(r.t, f.T), land = last.model.marks.land; r.x = f.a[0] + f.vx * t; r.y = f.a[1] + f.vy * t + f.g * t * t / 2; r.vx = f.vx; r.vy = f.vy + f.g * t;
    if (r.back) { if (r.t >= f.T) { ride = null; at = was = steps.at(-1)[1]; hop = performance.now(); hopBy = .9; bob.n = 1; bob.t = hop + 1250; } return; }
    if (!r.began && f.T - t <= land) { r.began = true; last.play(land - (f.T - t)); }
    if (r.t >= f.T) { ride = null; met = true; last.bare = false; last.time = land + Math.min(.05, r.t - f.T); last.play(); }
  };
  // The line comes out of the kick with the ball, and follows it through the air. It has weight as well: behind the ball it drops onto the
  // print, where it gives a little and lies still. From there on it is the line of the page
  const pays = (x, y) => { const q = rope.p.at(-1); if (!q || Math.hypot(q.x - x, q.y - y) > 5) rope.p.push({ x, y, v: q ? Math.min(0, ride?.vy || 0) * .12 : 0, g: point(along(Math.max(0, sprout - 40), x, -1)).y }); };
  const sags = me => {
    let last = performance.now(); const go = now => {
      if (rope !== me) return; const t = Math.min(.05, Math.max(0, (now - last) / 1000)), held = ride?.kind === 'heel'; last = now; let moving = held;
      for (let left = t; left > 0; left -= 1 / 120) { const h = Math.min(left, 1 / 120); for (const q of me.p) { if (q.still) continue; q.v += 760 * h; q.y += q.v * h; if (q.y >= q.g) { q.y = q.g; q.v *= -.28; if (q.v > -45) q.still = true; } } }
      if (me.p.some(q => !q.still)) moving = true; if (!moving) { rope = null; cord.removeAttribute('d'); return place(); }
      const all = me.p.map(q => [q.x, q.y]); if (held) all.push([ride.x, ride.y]); else { const e = point(me.land); all.push([e.x, e.y]); }
      cord.setAttribute('d', all.reduce((d, q, i) => !i ? `M${q}` : i < all.length - 1 ? d + `Q${q} ${(q[0] + all[i + 1][0]) / 2} ${(q[1] + all[i + 1][1]) / 2}` : d + `L${q}`, '')); requestAnimationFrame(go);
    }; requestAnimationFrame(go);
  };
  // Kicked away behind it by the first C: through the air, down on the line, which comes along under it, and on to the left. Then it
  // just walks on by itself, for as long as the page stays where it is
  const flying = dt => {
    const r = ride, f = r.fly; r.t += dt; const t = Math.min(r.t, f.T); r.x = f.a[0] + f.vx * t; r.y = f.a[1] + f.vy * t + f.g * t * t / 2; r.vx = f.vx; r.vy = f.vy + f.g * t; at = home + (r.land - home) * t / f.T; if (rope) pays(r.x, r.y);
    if (r.t >= f.T) { ride = null; at = was = strolled = r.land; v = -f.vx * .9; hop = performance.now(); hopBy = .75; follow(); }
  };
  const strolls = () => out && !back && !ride && !hold && !met && scrollY < 6 && at <= limit + 1 && at >= Math.max(home, strolled) - 1;
  const stroll = dt => { const walk = innerWidth <= 760 ? 15 : 34; v += (walk - v) * (1 - Math.exp(-3.4 * dt)); at = Math.min(limit, at + v * dt); strolled = at; if (at >= limit) drops(); };
  const roll = now => {
    const end = steps.at(-1)[1]; let t = Math.min(.1, Math.max(0, (now - then) / 1000)); then = now;
    if (met && ride?.kind !== 'bolt') { if (last.playing || aim > end - 900) { frame = 0; return; } met = false; done(); last.time = 0; last.bare = true; at = end - 4; v = 0; }
    let busy = false; if (!waiting()) bob.n = 0;
    if (ride) ({ jump: jumping, leap: leaping, heel: flying, press: pressing, bolt: bolting, drop: dropping, hop: hopping }[ride.kind] || riding)(t); else if (hold) waits(t); else if (waiting()) busy = ready(now); else if (perched) perching(now); else if (strolls()) stroll(t); else for (; t > 0 && (at < end || aim < at) && !ride && !hold; t -= 1 / 120) move(Math.min(t, 1 / 120));
    if (fell && !perched && !ride && !back && Math.abs(at - ledge.at) < 3 && Math.abs(aim - ledge.at) < 3) { perched = now; v = 0; }
    if (strolls()) aim = at; else if (!ride && !hold && Math.abs(aim - at) < .6 && Math.abs(v) < 5) { at = aim; v = 0; }
    place(now); if (ride?.calm) { frame = 0; return; } if (back && Math.abs(at - home) < 3) return juggle();
    const idle = perched ? !leaves(now) && now - perched > 300 : hold ? !hold.done && hold.y - scrollY >= innerHeight * START && aim >= hold.at - 60 : waiting() ? !busy && at === end : strolls() ? at >= limit : at === aim; frame = !met && !ride && idle && !lift(now) ? 0 : requestAnimationFrame(roll);
  };
  const follow = now => {
    if (still || !steps.length) return;
    aim = out && !back ? target() : home; 
    if (out && !back) for (const n of stops) { const y = (n.y - scrollY) / innerHeight; if (y < SOON - .08 && y * innerHeight > 60) aim = Math.max(aim, n.at + 40); } // with a window coming in, it goes there and stays for as long as it can be seen
    if (out && !back && mitt.floor - scrollY < innerHeight * 1.2) aim = whole[1]; // the last C is here: there is nothing to wait for
    if (out && !back) { // the heart: the ball waits beside it before it can be seen, and draws it as soon as it is on the screen, low down
      const y = (tip[1] - scrollY) / innerHeight; if (y < 1.3 && y > 0) aim = Math.max(aim, y < .97 || at > whole[2] ? whole[1] : whole[0] - 20);
      if (aim > whole[0] && aim < whole[1]) aim = whole[1];
      if (aim === whole[1]) aim += 220; // it does not brake as it closes it
    }
    if (out && !back && fell && !perched && !ride) { if (aim <= ledge.at + 24) aim = Math.min(aim, ledge.at); else if (aim < ledge.land + 20) aim = ledge.land + 20; }
    { const y = (press.y - scrollY) / innerHeight; if (out && !back && !ride) { if (!pressed && y > .15 && y < .78 && aim > press.at - 600 && aim < press.at + 20) aim = press.at + 20; if (pressed && at >= press.to - 2 && y > -.2 && y < .9 && aim > press.at - 400 && aim < press.to + 50) aim = press.to + 50; } } // to Arc as soon as it can be seen, and not back behind the window
    const seen = (dock.y - scrollY) / innerHeight; if (out && !back && !rode && !ride && seen > .1 && seen < .8 && aim > dock.at - dock.pull - 700 && aim < dock.at + 40) aim = dock.at + 40; else if (out && !back && !rode && !ride && seen >= .8 && aim > dock.at - dock.pull - 8) aim = dock.at - dock.pull - 8; // with the editor in view, it goes there
    if (latch && out && !back && !ride && !encore && !latch.passed && at >= dock.to - 2) { const y = (latch.y - scrollY) / innerHeight; if (y > .06 && y < .85) aim = latch.at + 20; } // the padlock can be seen: there it goes first
    // Once the editor has left the screen, it does all that again when it comes back: from above as the first time, or from the line below
    if (rode && !ride && out && !back && (seen > .88 || seen < -.12)) encore = true;
    if (encore && seen > .1 && seen < .8) aim = at >= dock.to - 2 ? dock.to : Math.min(aim, dock.at - dock.pull - 60);
    else if (rode && !ride && aim > dock.at - (seen > -.2 && seen < .85 ? 700 : 2) && aim < dock.to + 60) aim = dock.to + 60; // it does not stay in the editor, or go back to it
    if (now === true) { if (ride) { if (ride.kind === 'leap') { last.pause(); last.time = 0; } else if (ride.kind === 'bolt') calms(); else if (ride.host) { ride.host.style.translate = ''; if (ride.kind === 'jump') showSpace(Math.round(space)); } else { wheel.card.style.translate = wheel.card.style.rotate = ''; wheel.end(); lock(false); } ride = null; } hold = null; if (!met) { at = Math.min(aim, steps.at(-1)[1]); v = 0; fell = at >= ledge.from; perched = 0; if (at > ledge.at + 2 && at < ledge.land) at = ledge.land; const amid = at > dock.at - dock.pull - 12 && at < dock.to - 2; if (amid) at = dock.at - dock.pull - 12; rode = at >= dock.at - 1; encore = false; /* never left standing in the editor: back on the top of its window, to jump in */ if (latch) latch.passed = at >= latch.at; if (pressed !== at >= press.at) pick(pressed = at >= press.at, false); stops.forEach(n => { n.passed = at >= n.at - 12; n.done = n.passed ? n.n : 0; if (n.kind === 'split') setSplit(n.passed); }); } place(); if ((waiting() || out && aim > at + 1) && !frame) { then = performance.now(); frame = requestAnimationFrame(roll); } } else if (!frame) { then = performance.now(); frame = requestAnimationFrame(roll); }
  };

  // The first C has the ball until it is on the ground. It begins once it can be seen, and plays at its own pace to the end for as
  // long as it is; if it has left the screen it juggles less. Gone by without having been seen? Then the ball has been let go
  last.bare = true; last.addEventListener('finish', follow);
  let seen = 0, clock = 0, pace = 0;
  const leave = () => {
    if (out) return; out = true;
    const b = box(first), m = first.model, [x, y] = m.ballAt(m.marks.slip), slim = innerWidth <= 760, corner = shown($('.look-at .pic')).l; at = was = home; v = 0; strolled = home;
    if (first.time < m.marks.slip + .2) {
      const a = [b.l + (x + 90) * k, b.t + (y + 75) * k], land = along(home, a[0] - (a[0] - corner) * (slim ? .5 : .42), -1), to = centre(land);
      ride = { kind: 'heel', t: 0, x: a[0], y: a[1], land, fly: fling(a, to, slim ? 20 : 40, slim ? 1700 : 2400), vx: 0, vy: 0 }; rope = { land, p: [] }; flying(0); sags(rope);
    }
    first.bare = true; place(); follow();
  };
  // A tap on it: the ball rolls back to it, and it all happens again
  let back = false;
  const juggle = () => {
    back = false; out = false; rope = null; cord.removeAttribute('d'); fell = false; perched = 0; frame = 0; v = 0; strolled = 0; pace = 0; first.setAttribute('mode', 'again'); const { ready, low, scoop, lifted, lob } = window.CHUTES?.catch || {};
    first.values = { ...window.CHUTES?.drop, ...Object.fromEntries(Object.entries({ ready, low, scoop, lifted, lob }).filter(q => q[1] !== undefined)), from: (point(home).x - box(first).l) / k - 90 };
    first.bare = false; reel = 1; place(); first.play(0);
    { let t0 = performance.now(); const last = Math.max(380, Math.min(800, (home - sprout) * 5)), go = now => { if (out) { reel = 0; return; } const p = Math.min(1, Math.max(0, now - t0) / last); reel = 1 - p * p * (3 - 2 * p); place(); if (p < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); } // what is left of the line is drawn in by the C that the ball has come back to
  };
  // A tap on the last one, once it has done all that and is a C again: it kicks the ball up and takes it back
  const goal = $('.goal'), kicker = $('cra-kick', goal), done = () => { last.classList.toggle('ready', met && !last.playing); if (!met) { kicker.hidden = true; goal.classList.remove('kicks'); } };
  last.addEventListener('finish', done);
  last.addEventListener('click', () => { if (still || !met || last.playing || goal.classList.contains('kicks')) return; kicker.hidden = false; goal.classList.add('kicks'); kicker.play(); });
  kicker.addEventListener('finish', () => { kicker.hidden = true; goal.classList.remove('kicks'); });
  first.addEventListener('click', () => { if (still) return; if (out && !back && !ride) { first.pause(); first.time = first.long; back = true; hold = null; perched = 0; follow(); } });
  if (still) { first.play(); last.time = last.long; }
  else {
    first.addEventListener('step', () => { const t = first.time; if (t >= first.model.marks.slip) leave(); });
    first.addEventListener('finish', leave);
    const gone = () => first.getBoundingClientRect().bottom < 60, sight = () => { const b = first.getBoundingClientRect(); return !gone() && b.top + b.height * .85 < sill(); };
    let due = false, begun = false;
    const begin = () => {
      if (!due || begun || out) return;
      if (gone()) { begun = true; first.time = first.long; out = true; first.bare = true; follow(); } else if (sight()) { begun = true; first.play(0); }
    };
    if (gone()) { due = true; begin(); } else setTimeout(() => { due = true; begin(); }, 1300);
    addEventListener('resize', begin); addEventListener('click', () => begun || setTimeout(begin, 400)); // the editor closes, and there it is
    addEventListener('scroll', () => {
      begin(); const now = performance.now(), dt = now - clock; if (dt > 0 && dt < 200) pace = pace * .5 + Math.abs(scrollY - seen) / dt * 500; const moved = Math.abs(scrollY - seen); seen = scrollY; clock = now;
      if (back && scrollY > innerHeight * .5) back = false;
      if (!out && begun && moved && !sight()) first.model.hurry(first.time, pace > 900 || scrollY > innerHeight * .4);
    }, { passive: true });
  }
  addEventListener('scroll', follow, { passive: true });
  let wait = 0; const again = () => { cancelAnimationFrame(wait); wait = requestAnimationFrame(lay); };
  // What somebody chooses on the theme editor is the colour of the sidebar and of what goes round the page, as in Cra, for as long
  // as they are here. Another theme from the switch, or another colour for it in the editor of the site, takes over again
  const root = document.documentElement, KEEP = 'cra-sidebar', own = () => { const c = Theme.colors(); return c.band + c.blue; }; let dressed = own();
  const plain = () => wheel.home(Theme.colors().blue);
  const skin = (t, outside) => { // `outside`: from the menu of the sidebar (thread-tabs.js). In a pane of the split, the sidebar is the one outside
    if (root.classList.contains('in-pane')) { try { parent.craSkin?.(t, true); } catch {} return; }
    skin.pad = t?.pad; if (outside) { if (t) wheel.wear(t.pad, true); else plain(); }
    root.classList.toggle('skinned', !!t);
    for (const [k, v] of [['--skin', t?.image], ['--skin-flat', t?.flat], ['--skin-on', t?.on], ['--star', t?.star]]) v ? root.style.setProperty(k, v) : root.style.removeProperty(k);
    try { sessionStorage.setItem(KEEP, JSON.stringify(t ? t.pad : null)); } catch {}
    const bar = document.querySelector('meta[name=theme-color]'); if (bar) bar.content = t?.flat || Theme.colors().band;
    dispatchEvent(new Event('skinned'));
  };
  wheel.site = t => skin(t); window.craSkin = skin; window.craWear = pad => pad ? wheel.wear(pad) : skin(null, true); window.craReset = () => window.craWear(Theme.startPad()); // a whole theme at once: the icon of the sidebar brings its own
  let kept; try { kept = JSON.parse(sessionStorage.getItem(KEEP) ?? 'false'); } catch {} // null: none, on purpose. With nothing kept, those the site opens with
  const begun = kept === null ? null : kept || Theme.startPad(); if (begun) wheel.wear(begun, root.classList.contains('in-pane')); else plain();
  addEventListener('dressed', () => { if (own() === dressed) return; dressed = own(); if (!root.classList.contains('in-pane')) window.craReset(); else if (!Theme.startPad()) plain(); });

  new ResizeObserver(again).observe(document.body); document.fonts?.ready.then(again); addEventListener('dressed', again); lay();

  // Other colours: the two C's are drawn again in theirs
  addEventListener('themechange', () => [first, last].forEach(c => { c.time = c.time; }));

  // The menu: blue once the page has moved, open or shut where it is a bar
  // On a small screen the menu pushes the whole page down as it opens, instead of lying over it
  const head = $('.head'), menu = $('.menu'), list = $('.links>div'), open_ = on => { document.documentElement.style.setProperty('--push', on ? list.scrollHeight + 'px' : '0px'); head.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); };
  const moved = () => head.classList.toggle('moved', scrollY > 8); addEventListener('scroll', moved, { passive: true }); moved();
  menu.addEventListener('click', () => open_(!head.classList.contains('open')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && head.classList.contains('open')) { open_(false); menu.focus(); } });
  addEventListener('resize', () => { if (head.classList.contains('open')) open_(matchMedia('(max-width:999px)').matches); });
  addEventListener('tabs', () => { if (head.classList.contains('open')) open_(true); });
  addEventListener('pointerdown', e => { if (!head.contains(e.target) && !e.target.closest('.cm,.pick')) open_(false); });

})();
