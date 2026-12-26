const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Header: scalloped edge once the page moves, plus the small-screen menu.
const onScroll = () => document.body.classList.toggle('scrolled', scrollY > 20);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const menu = $('.menu');
const links = $('#links');
const setMenu = open => {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
};
menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
links.addEventListener('click', () => setMenu(false));
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

// Ticker: fill half the track past the widest screens, then mirror it for a seamless loop.
const track = $('.track');
if (!calm) {
  const list = $('ul', track);
  for (let i = 0; i < 3; i++) {
    const copy = list.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    $$('a', copy).forEach(a => (a.tabIndex = -1));
    track.append(copy);
  }
}

// Stickers: the edge nearest the cursor lifts and follows it. Click one and it peels off and falls,
// or drag it anywhere on the page. Either way its glue stays; click the glue to stick it back.
if (!calm) $$('.signs svg').forEach((svg, i) => {
  const make = (tag, attrs, parent) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    parent.append(el);
    return el;
  };
  const clamp = (n, lo, hi) => Math.min(Math.max(n, lo), hi);
  const spring = (stiff, damp, at = 0) => ({ at, to: at, v: 0, stiff, damp });

  const art = [...svg.children];
  const outline = { d: art[0].getAttribute('d'), 'stroke-width': 7, 'stroke-linejoin': 'round' };
  const length = art[0].getTotalLength();
  const points = Array.from({ length: 90 }, (_, n) => {
    const p = art[0].getPointAtLength(length * n / 90);
    return [p.x - 20, p.y - 20];
  });

  const defs = make('defs', {}, svg);
  const kept = make('rect', { x: -100, y: -100, width: 100, height: 200 }, make('clipPath', { id: `kept${i}` }, defs));
  const shade = make('linearGradient', { id: `back${i}`, gradientUnits: 'userSpaceOnUse' }, defs);
  [[0, '#8f95f5'], [.25, '#e9eaff'], [.55, '#fff'], [1, '#d5d8ff']].forEach(([offset, color]) =>
    make('stop', { offset, 'stop-color': color }, shade));
  const patchy = make('filter', { id: `glue${i}`, x: '-10%', y: '-10%', width: '120%', height: '120%' }, defs);
  make('feTurbulence', { type: 'fractalNoise', baseFrequency: .22, numOctaves: 2, seed: i + 3, result: 'noise' }, patchy);
  make('feColorMatrix', { in: 'noise', values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  7 0 0 0 -2.6', result: 'holes' }, patchy);
  make('feComposite', { in: 'SourceGraphic', in2: 'holes', operator: 'in' }, patchy);

  // What stays on the page: a smear of glue in the sticker's shape, with its stitches still showing.
  const glue = make('g', { class: 'glue' }, svg);
  make('path', { ...outline, class: 'haze' }, glue);
  const smear = make('g', { filter: `url(#glue${i})` }, glue);
  make('path', { ...outline, class: 'smear' }, smear);
  art.slice(1).forEach(path => smear.append(path.cloneNode()));

  const pad = make('circle', { cx: 20, cy: 20, r: 24, class: 'pad' }, glue);

  const sticker = make('g', { class: 'sticker' }, svg);
  const front = make('g', { 'clip-path': `url(#kept${i})` }, sticker);
  make('path', { ...outline, 'stroke-width': 10.5, class: 'edge' }, front);
  front.append(...art);
  const flap = make('g', { class: 'flap' }, sticker);
  const back = make('path', { ...outline, fill: `url(#back${i})`, stroke: `url(#back${i})` },
    make('g', { 'clip-path': `url(#kept${i})` }, flap));
  const grip = make('circle', { cx: 20, cy: 20, r: 24, class: 'grip' }, sticker);

  const depth = spring(210, 20), x = spring(700, 44), y = spring(700, 44), tilt = spring(160, 15), lift = spring(260, 22);
  const springs = [depth, x, y, tilt, lift];
  let dir = [.7071, .7071], aim = dir, off = false, gone = false, grab = null, frame = 0, last = 0, timer = 0;

  const reach = ([dx, dy]) => Math.max(...points.map(([px, py]) => px * dx + py * dy)) + 3.6;

  // The fold is a line across the sticker; whatever lies past it is mirrored back over the rest.
  const draw = () => {
    const [dx, dy] = dir, edge = reach(dir), fold = edge - Math.max(depth.at, 0);
    const fx = 20 + dx * fold, fy = 20 + dy * fold, k = 2 * (fx * dx + fy * dy);
    kept.setAttribute('transform', `translate(${fx + dx * (depth.at < .1 ? 9 : 0)} ${fy + dy * (depth.at < .1 ? 9 : 0)}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI})`);
    back.setAttribute('transform', `matrix(${1 - 2 * dx * dx} ${-2 * dx * dy} ${-2 * dx * dy} ${1 - 2 * dy * dy} ${k * dx} ${k * dy})`);
    const end = Math.max(depth.at, .1);
    shade.setAttribute('x1', fx); shade.setAttribute('y1', fy);
    shade.setAttribute('x2', fx + dx * end); shade.setAttribute('y2', fy + dy * end);
    flap.style.display = depth.at < .1 ? 'none' : '';
    sticker.setAttribute('transform', `translate(${x.at + 20} ${y.at + 20}) rotate(${tilt.at}) scale(${1 + lift.at * .1}) translate(-20 -20)`);
  };

  const tick = now => {
    let left = Math.min((now - last) / 1000, .05), busy = false;
    last = now;
    const turn = 1 - Math.exp(-14 * left);
    const mix = [dir[0] + (aim[0] - dir[0]) * turn, dir[1] + (aim[1] - dir[1]) * turn], len = Math.hypot(...mix);
    if (Math.hypot(aim[0] - dir[0], aim[1] - dir[1]) > .004) busy = true;
    dir = len > .05 ? mix.map(n => n / len) : aim;
    for (; left > 0; left -= .008) {
      const dt = Math.min(left, .008);
      for (const s of springs) { s.v += ((s.to - s.at) * s.stiff - s.v * s.damp) * dt; s.at += s.v * dt; }
    }
    for (const s of springs) {
      if (Math.abs(s.to - s.at) < .01 && Math.abs(s.v) < .05) { s.at = s.to; s.v = 0; } else busy = true;
    }
    draw();
    frame = busy ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };

  const locate = e => {
    const box = svg.getBoundingClientRect(), unit = 44 / box.width;
    return [(e.clientX - box.left) * unit - 22, (e.clientY - box.top) * unit - 22];
  };
  const hover = ([px, py]) => {
    px -= x.to; py -= y.to;
    const len = Math.hypot(px, py);
    if (len > 3) aim = [px / len, py / len];
    if (depth.at < .1) dir = aim;
    depth.to = clamp((reach(aim) - px * aim[0] - py * aim[1]) / 2, 4, 9);
    wake();
  };
  const rest = () => { if (!gone) { depth.to = 0; wake(); } };

  const pace = (stiff, damp) => [x, y, tilt].forEach(s => { s.stiff = stiff; s.damp = damp; });
  const fall = () => {
    gone = true;
    depth.to = 20; lift.to = 1;
    svg.classList.add('gone');
    wake();
    timer = setTimeout(() => {
      pace(38, 9);
      x.to += aim[0] < 0 ? 16 : -16; y.to += 75;
      tilt.to = aim[0] < 0 ? 40 : -40; depth.to = 9;
      wake();
    }, 170);
  };
  const stickBack = () => {
    clearTimeout(timer);
    if (gone) { x.at = 0; y.at = -14; tilt.at = -12; lift.at = 1; depth.at = 9; springs.forEach(s => (s.v = 0)); }
    x.stiff = y.stiff = 260; x.damp = y.damp = 26; tilt.stiff = 160; tilt.damp = 15;
    gone = off = false;
    springs.forEach(s => (s.to = 0));
    svg.classList.remove('gone', 'off');
    wake();
  };
  pad.addEventListener('click', stickBack);

  grip.addEventListener('pointerenter', e => { clearTimeout(timer); if (!grab) hover(locate(e)); });
  grip.addEventListener('pointerleave', () => { if (!grab) rest(); });
  grip.addEventListener('pointerdown', e => {
    if (e.button || grab) return;
    e.preventDefault();
    grip.setPointerCapture(e.pointerId);
    clearTimeout(timer);
    [x, y].forEach(s => { s.stiff = 700; s.damp = 44; });
    const at = locate(e);
    hover(at);
    grab = { id: e.pointerId, at, x: x.to, y: y.to, depth: depth.to, px: at[0], moved: 0 };
    svg.classList.add('held');
  });
  grip.addEventListener('pointermove', e => {
    const at = locate(e);
    if (!grab) return hover(at);
    if (e.pointerId !== grab.id) return;
    const mx = at[0] - grab.at[0], my = at[1] - grab.at[1], pull = Math.hypot(mx, my);
    grab.moved = Math.max(grab.moved, pull);
    if (grab.moved < 4) return;
    if (!off && pull > 28) { off = true; svg.classList.add('off'); }
    if (off) {
      x.to = grab.x + mx; y.to = grab.y + my;
      depth.to = 5; lift.to = 1;
      tilt.to = clamp((at[0] - grab.px) * 4, -16, 16);
    } else {
      x.to = mx * .15; y.to = my * .15;
      depth.to = grab.depth + pull * .6;
    }
    grab.px = at[0];
    wake();
  });
  const drop = e => {
    if (!grab || e.pointerId !== grab.id) return;
    const click = e.type === 'pointerup' && grab.moved < 4;
    grab = null;
    svg.classList.remove('held');
    if (click) return fall();
    if (off) {
      const box = svg.getBoundingClientRect(), unit = 44 / box.width;
      x.to = clamp(x.to, -box.left * unit, (document.documentElement.clientWidth - box.right) * unit);
    }
    if (!off || Math.hypot(x.to, y.to) < 14) {
      off = false;
      x.to = y.to = tilt.to = 0;
      svg.classList.remove('off');
    } else tilt.to = [-9, 7, 11][i % 3];
    lift.to = 0;
    clearTimeout(timer);
    timer = setTimeout(rest, e.pointerType === 'touch' ? 350 : 0);
  };
  grip.addEventListener('pointerup', drop);
  grip.addEventListener('pointercancel', drop);
  draw();
});
