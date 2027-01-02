// Parts of the new home page that are not the ball: the titles that change, the stickers, the downloads and the stars.
// The letters, the seal and the stickers are those of script.js, from the page before this one.
(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const letGo = e => e.pointerType === 'mouse' && !e.buttons;
const root = document.documentElement;

// Changes a title letter by letter, as on the page before this one: the letters of a line go, and then come, one by one in no order.
// But the lines take turns, from the first to the last, each beginning a little before the one above it is whole. Gives back a function that takes the next text; place(spell) can do something of its
// own as the lines change over.
const scramble = (say, place = spell => spell()) => {
  let frame = 0;
  // Every letter keeps its place in the line while it is hidden, so nothing moves as they come and go
  const spell = (text, hidden) => say.replaceChildren(...[...text].map(letter => { const el = document.createElement('span'); el.textContent = letter; if (hidden) el.style.visibility = 'hidden'; return el; }));
  const sweep = (list, visibility, time, then) => {
    let start = 0, done = 0, line = -1, top = -1e4;
    const letters = list.map(el => { const y = el.offsetTop; if (y > top + 4) { line++; top = y; } return [line + Math.random() * 1.25, el]; }).sort((a, b) => a[0] - b[0]).map(e => e[1]);
    const step = t => { start ||= t; const upTo = Math.min((t - start) / time, 1) * letters.length; while (done < upTo) letters[done++].style.visibility = visibility; frame = done < letters.length ? requestAnimationFrame(step) : 0; if (!frame) then(); };
    frame = requestAnimationFrame(step);
  };
  return text => {
    if (calm) { place(() => { say.textContent = text; }); return; }
    cancelAnimationFrame(frame); const was = $(':scope>.sr', say)?.textContent;
    if (was !== undefined || say.classList.contains('fall')) { say.classList.remove('fall'); spell(was ?? say.textContent); } else if (!say.children.length) spell(say.textContent);
    sweep([...say.children].filter(el => !el.style.visibility), 'hidden', 420, () => { place(() => spell(text, true)); sweep([...say.children], '', 760, () => { say.textContent = text; }); });
  };
};

// "Arc users" swaps the headline for one of their quotes, round and round, and back to our own. However long one is, it is set to fill
// the room the headline has, so that nothing under it moves
(button => {
  const h = $('h1'), say = $('.say', h), marks = $$('.q', h), heard = $('.heard'), hero = $('.hero'); if (!button) return;
  const own = () => $(':scope>.sr', say)?.textContent ?? say.textContent, QUOTES = [
    'Cra is the Arc replacement I’ve been waiting for.',
    'Cra feels like Arc, but better!',
    'Cra is definitely the best Arc clone. I’ve tried them all.',
    'It’s the closest thing to Arc out there.',
    'I’ve tried over a dozen Arc-like browsers, and Cra is the best.',
    'Cra is the only one that has Little Arc figured out.',
  ];
  let now = 0, title = '', next = null;
  const fit = text => {
    if (!now && !next) { h.style.height = ''; h.style.removeProperty('--fit'); return; }
    const probe = h.cloneNode(true), line = $('.say', probe), tall = (words, f) => { line.textContent = words; probe.style.setProperty('--fit', f); return probe.offsetHeight; };
    line.className = 'say'; probe.style.cssText = `position:absolute;visibility:hidden;height:auto;width:${h.offsetWidth}px`; probe.setAttribute('aria-hidden', 'true'); h.after(probe);
    const room = tall(title, 1); let f = 1; if (text !== title) while (f > .3 && tall(text, f) > room + 1) f -= .02;
    probe.remove(); h.style.height = room + 'px'; h.style.setProperty('--fit', f);
  };
  const swap = scramble(say, spell => {
    const spots = () => marks.map(m => { const { left, top } = m.getBoundingClientRect(); return [left, top]; }), from = spots(), shown = h.classList.contains('quoted');
    marks.forEach(m => m.getAnimations().forEach(a => a.cancel()));
    fit(next); spell(); hero.classList.toggle('asked', now > 0); h.classList.toggle('quoted', now > 0);
    if (shown && now) spots().forEach(([x, y], i) => marks[i].animate([{ transform: `translate(${from[i][0] - x}px,${from[i][1] - y}px)` }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.65,0,.2,1)' }));
  });
  const another = () => { if (!now) title = own(); now = (now + 1) % (QUOTES.length + 1); next = now ? QUOTES[now - 1] : title; swap(next); rest(); };
  button.addEventListener('click', () => { another(); heard.textContent = next; });
  // Left alone, it goes on to the next one by itself, once there has been time to read it. Under the pointer it waits
  let wait = 0; const read = () => 4200 + 48 * (next ?? '').length, over = () => h.matches(':hover') || button.matches(':hover,:focus-visible');
  const rest = (more = read()) => { clearTimeout(wait); if (!calm) wait = setTimeout(() => { if (document.hidden || over() || scrollY > hero.offsetHeight * .6 || root.matches('.split-on,.editing:not(.shut)')) rest(1200); else another(); }, more); };
  rest(8000);
  addEventListener('resize', () => { if (next) fit(next); });
})($('.byline button'));

// A sticker with `art` on it, drawn in 160 by 130, and the paper it is printed on behind it: four shades from the fold out.
// It is an oval, unless `form` gives the path of another outline and points along it.
let stickers = 0;
const sticker = (art, words, tilt, paper, kind = '', form) => {
  const n = ++stickers, all = more => form ? `<path d="${form.path}" fill-rule="evenodd" ${more}/>` : `<ellipse cx="80" cy="65" rx="77.75" ry="61.75" ${more}/>`;
  return `<svg class="${kind} peels" viewBox="${form?.box || '0 0 160 130'}" role="img" aria-label="${words}" data-tilt="${tilt}"${form ? ` data-rim="${form.rim.join(' ')}"` : ''}>
    <defs><clipPath id="kept${n}s"><rect x="-400" y="-300" width="400" height="600" transform="translate(300 65)"/></clipPath>
      <linearGradient id="back${n}s" gradientUnits="userSpaceOnUse">${paper.map((color, i) => `<stop offset="${[0, .25, .55, 1][i]}" stop-color="${color}"/>`).join('')}</linearGradient></defs>
    <g transform="rotate(${tilt} 80 65)"><g clip-path="url(#kept${n}s)">${art}</g>
      <g class="flap" style="display:none"><g clip-path="url(#kept${n}s)">${all(`class="back" fill="url(#back${n}s)"`)}</g></g>${all('class="grip"')}</g></svg>`;
};
// The seals are stickers too: the edge nearest the pointer lifts and follows it, but these stay where they are stuck.
const peel = root => calm || $$('.peels', root).forEach(svg => {
  const kept = $('clipPath rect', svg), shade = $('linearGradient', svg), flap = $('.flap', svg), back = $('.back', flap), grip = $('.grip', svg);
  const lean = svg.dataset.tilt * Math.PI / 180, rim = svg.dataset.rim?.split(' ').map(p => p.split(',').map(Number));
  // A corner that never quite stuck: which way it is, and how much of it stays up
  const loose = svg.dataset.loose?.split(' ').map(Number);
  const place = svg.closest('.soon-seal'), glue = place && $('.under', place);
  // How far it goes that way from its middle
  const reach = ([dx, dy]) => rim ? Math.max(...rim.map(([x, y]) => (x - 80) * dx + (y - 65) * dy)) : Math.hypot(77.75 * dx, 61.75 * dy);
  const set = (el, attrs) => { for (const k in attrs) el.setAttribute(k, attrs[k]); };
  let dir = [.7071, .7071], aim = dir, depth = 0, to = 0, v = 0, frame = 0, last = 0;
  // The fold is a line across the sticker; whatever lies past it is mirrored back over the rest
  const draw = () => {
    const [dx, dy] = dir, flat = depth < .1, fold = reach(dir) - Math.max(depth, 0) + (flat ? 9 : 0);
    const fx = 80 + dx * fold, fy = 65 + dy * fold, k = 2 * (fx * dx + fy * dy), end = Math.max(depth, .1);
    set(kept, { transform: `translate(${fx} ${fy}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI})` });
    set(back, { transform: `matrix(${1 - 2 * dx * dx} ${-2 * dx * dy} ${-2 * dx * dy} ${1 - 2 * dy * dy} ${k * dx} ${k * dy})` });
    set(shade, { x1: fx, y1: fy, x2: fx + dx * end, y2: fy + dy * end });
    flap.style.display = flat ? 'none' : '';
    place?.classList.toggle('up', depth > 1); // the glue shows where the paper has left it, from the first bit of it
  };
  const tick = now => {
    let left = Math.min((now - last) / 1000, .05);
    last = now;
    const turn = 1 - Math.exp(-14 * left), mix = dir.map((n, i) => n + (aim[i] - n) * turn), len = Math.hypot(...mix);
    dir = len > .05 ? mix.map(n => n / len) : aim;
    for (; left > 0; left -= .008) { const dt = Math.min(left, .008); v += ((to - depth) * 210 - v * 20) * dt; depth += v * dt; }
    const still = Math.abs(to - depth) < .02 && Math.abs(v) < .1;
    if (still) { depth = to; v = 0; }
    draw();
    frame = still && Math.hypot(aim[0] - dir[0], aim[1] - dir[1]) < .004 ? 0 : requestAnimationFrame(tick);
  };
  const lift = (aimed, how) => {
    aim = aimed; to = how;
    if (depth < .1) dir = aim;
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
  };
  const hover = e => {
    const box = svg.getBoundingClientRect(), unit = svg.viewBox.baseVal.width / box.width;
    const px = (e.clientX - box.left - box.width / 2) * unit, py = (e.clientY - box.top - box.height / 2) * unit, len = Math.hypot(px, py);
    const way = len > 6 ? [(px * Math.cos(lean) + py * Math.sin(lean)) / len, (py * Math.cos(lean) - px * Math.sin(lean)) / len] : aim;
    lift(way, Math.min(Math.max((reach(way) - len) / 2, 14), rim ? 20 : 32));
  };
  let held = null, off = false;
  grip.addEventListener('pointerenter', e => held || hover(e));
  grip.addEventListener('pointermove', e => held || hover(e));
  ['pointerleave', 'pointercancel'].forEach(type => grip.addEventListener(type, () => held || (loose ? lift(loose.slice(0, 2), loose[2]) : lift(aim, 0))));
  // Pulled, it comes off from the far edge, as far as it is pulled. Nearly all of it up, it is in the hand; let go of before, it sticks
  // again. It stays where it is put, and goes back near its place or by a click on the glue it left there
  if (!place) { if (loose) lift(loose.slice(0, 2), loose[2]); return; }
  const S = { x: 0, y: 0, r: 0, k: 1, vx: 0, vy: 0, vr: 0, vk: 0 }, T = { x: 0, y: 0, r: 0, k: 1 }; let glide = 0, clock = 0;
  const fly = now => {
    let left = Math.min((now - clock) / 1000, .05); clock = now;
    for (; left > 0; left -= .008) { const dt = Math.min(left, .008); for (const [n, stiff, damp] of [['x', held ? 900 : 260, held ? 52 : 26], ['y', held ? 900 : 260, held ? 52 : 26], ['r', 160, 15], ['k', 260, 22]]) { S['v' + n] += ((T[n] - S[n]) * stiff - S['v' + n] * damp) * dt; S[n] += S['v' + n] * dt; } }
    const still = !held && ['x', 'y', 'r', 'k'].every(n => Math.abs(T[n] - S[n]) < .005 && Math.abs(S['v' + n]) < .05); if (still) Object.assign(S, T);
    svg.style.transform = still && !off ? '' : `translate(${S.x}px,${S.y}px) rotate(${S.r}deg) scale(${S.k})`; if (held) T.r *= .9;
    glide = still ? 0 : requestAnimationFrame(fly);
  };
  const go = () => { if (!glide) { clock = performance.now(); glide = requestAnimationFrame(fly); } };
  const back_ = () => { off = false; Object.assign(T, { x: 0, y: 0, r: 0, k: 1 }); place.classList.remove('off'); lift(aim, 0); go(); };
  glue.addEventListener('click', () => off && back_());
  grip.addEventListener('pointerdown', e => { if (e.button || held) return; e.preventDefault(); grip.setPointerCapture(e.pointerId); held = { id: e.pointerId, x: e.clientX, y: e.clientY, at: [T.x, T.y], depth: to, was: e.clientX }; place.classList.add('held'); if (off) { T.k = 1.06; lift(aim, 9); } go(); });
  grip.addEventListener('pointermove', e => {
    if (held?.id !== e.pointerId) return; const dx = e.clientX - held.x, dy = e.clientY - held.y, pull = Math.hypot(dx, dy);
    if (!off) {
      if (pull < 3) return; const ux = -dx / pull, uy = -dy / pull, way = [ux * Math.cos(lean) + uy * Math.sin(lean), uy * Math.cos(lean) - ux * Math.sin(lean)], all = 2 * reach(way), up = Math.min(held.depth, 14) + pull * .62;
      lift(way, Math.min(up, all * .9)); T.x = dx * .06; T.y = dy * .06; if (up < Math.max(all * .78, 44)) return;
      off = true; place.classList.add('off'); T.k = 1.06;
    }
    lift(aim, 9); T.x = held.at[0] + dx; T.y = held.at[1] + dy; T.r = Math.max(-14, Math.min(14, T.r + (e.clientX - held.was) * .5)); held.was = e.clientX;
  });
  const drop = e => {
    if (held?.id !== e.pointerId) return; held = null; place.classList.remove('held');
    if (!off || Math.hypot(T.x, T.y) < 30) return back_();
    // Anywhere on the blue it is stuck on: not under the sidebar, nor over the paper
    const home = place.getBoundingClientRect(), on = $('.hero').getBoundingClientRect(); T.x = Math.max(on.left + 12 - home.left, Math.min(on.right - 12 - home.right, T.x)); T.y = Math.max(Math.max(on.top, 0) + 12 - home.top, Math.min(on.bottom - 14 - home.bottom, T.y)); T.r = T.x > 0 ? 4 : -4; T.k = 1; lift(aim, 0); go();
  };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => grip.addEventListener(type, drop));
  ['touchstart', 'touchmove'].forEach(type => grip.addEventListener(type, e => e.cancelable && e.preventDefault(), { passive: false }));
  addEventListener('resize', () => off && !held && back_());
  if (loose) lift(loose.slice(0, 2), loose[2]);
});

// The seal over Windows and Linux, which are on their way
{
  const place = $('.soon-seal');
  if (place) {
    // As tall as the button beside it, 184 by 46 around the same middle as the others
    const edge = 'M-4 42H164a8 8 0 0 1 8 8V80a8 8 0 0 1-8 8H-4a8 8 0 0 1-8-8V50a8 8 0 0 1 8-8z', rim = [[-12, 46], [-8, 42], [168, 42], [172, 46], [172, 84], [168, 88], [-8, 88], [-12, 84]];
    place.innerHTML = sticker(`<path d="${edge}" fill="var(--blue)" stroke="var(--cream)" stroke-width="1.500"/>
      <rect x="-8" y="46" width="176" height="38" rx="5" fill="none" stroke="var(--cream)" stroke-width="1" stroke-dasharray="4 3.500" stroke-linecap="round" opacity=".5"/>
      <g color="var(--cream)"><use href="#windows" x="2" y="56" width="18" height="18"/><use href="#linux" x="25" y="56" width="18" height="18"/></g>
      <g fill="var(--cream)" font-family="Space Mono,monospace"><text x="53" y="63" font-size="12.500" font-weight="700" textLength="104">COMING SOON</text><text x="53" y="76.500" font-size="9.500" textLength="104">WINDOWS + LINUX</text></g>`,
      'Coming soon to Windows and Linux', -2, ['#8f95f5', '#e9eaff', '#fff', '#d5d8ff'], '', { path: edge, rim, box: '-12 42 184 46' });
    place.insertAdjacentHTML('afterbegin', `<svg class="under" viewBox="-12 42 184 46" aria-hidden="true"><g transform="rotate(-2 80 65)"><path class="haze" d="${edge}"/><g filter="url(#leftover)"><path class="smear" d="${edge}"/></g><rect class="sewn" x="-8" y="46" width="176" height="38" rx="5"/></g></svg>`);
    peel(place);
  }
}

// Stickers: the edge nearest the cursor lifts and follows it. Drag one off and stick it anywhere on the page, again and
// again: each time its glue is weaker, until it lets go and flutters down like paper. A click peels it off at once.
// Click the glue where it began and it goes back, good as new.
if (!calm) $$('.stick>svg').forEach((svg, i) => {
  const lean = parseFloat(svg.parentNode.style.getPropertyValue('--t')) || 0; // how it was stuck to begin with
  svg.parentNode.classList.add('live'); $('.cut', svg).remove(); svg.setAttribute('viewBox', '-2 -2 44 44');
  // It comes down on what its place names, if that is below it, or on the footer
  const ground = $(svg.closest('.stick').dataset.ground || 'footer');
  const make = (tag, attrs, parent) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    parent.append(el);
    return el;
  };
  const clamp = (n, lo, hi) => Math.min(Math.max(n, lo), hi);
  const spring = (stiff, damp, at = 0) => ({ at, to: at, v: 0, stiff, damp });

  // The glue goes in a layer of its own, under all the stickers
  const footer = $('footer'), box = document.createElement('span'), under = svg.cloneNode();
  svg.replaceWith(box);
  under.classList.add('under');
  box.append(under, svg);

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
  const smudge = name => {
    const glue = make('g', { class: name }, under);
    make('path', { ...outline, class: 'haze' }, glue);
    const smear = make('g', { filter: `url(#glue${i})` }, glue);
    make('path', { ...outline, class: 'smear' }, smear);
    art.slice(1).forEach(path => smear.append(path.cloneNode()));
    return glue;
  };
  const first = smudge('glue first'), pad = make('circle', { cx: 20, cy: 20, r: 24, class: 'pad' }, first);
  first.setAttribute('transform', `rotate(${lean} 20 20)`);

  const sticker = make('g', { class: 'sticker' }, svg);
  const front = make('g', { 'clip-path': `url(#kept${i})` }, sticker);
  make('path', { ...outline, 'stroke-width': 12, class: 'edge' }, front);
  front.append(...art);
  const flap = make('g', { class: 'flap' }, sticker);
  const back = make('path', { ...outline, 'stroke-width': 12, fill: `url(#back${i})`, stroke: `url(#back${i})` },
    make('g', { 'clip-path': `url(#kept${i})` }, flap));
  const grip = make('circle', { cx: 20, cy: 20, r: 24, class: 'grip' }, sticker);

  const depth = spring(210, 20), x = spring(700, 44), y = spring(700, 44), tilt = spring(160, 15, lean), lift = spring(260, 22), flat = spring(60, 13, 1);
  const springs = [depth, x, y, tilt, lift, flat];
  let dir = [.7071, .7071], aim = dir, grab = null, frame = 0, last = 0, timer = 0, fate = 0;
  // Where it's stuck (nowhere while it's loose), how often it has been stuck again, and its flight once the glue is gone
  const HOME = { x: 0, y: 0, tilt: lean, light: false };
  let base = HOME, uses = 0, air = null, inView = true;

  const reach = ([dx, dy]) => Math.max(...points.map(([px, py]) => px * dx + py * dy)) + 6.1;
  const point = s => { s.to = s.at; s.v = 0; };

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
    const size = 1 + lift.at * .1;
    sticker.setAttribute('transform', `translate(${x.at + 20} ${y.at + 20}) scale(${size} ${size * flat.at}) rotate(${tilt.at}) translate(-20 -20)`);
  };

  // Every time it comes off it leaves a little less glue behind.
  const leave = () => {
    if (base === HOME) box.classList.add('off');
    else {
      const mark = smudge(`glue${base.light ? ' light' : ''}`);
      mark.setAttribute('transform', `translate(${base.x + 20} ${base.y + 20}) rotate(${base.tilt}) translate(-20 -20)`);
      mark.style.opacity = [1, .72, .48, .28, .14][uses];
    }
    base = null;
  };

  // Loose, it swings down like a sheet of paper, then lies where the cream meets the blue and drifts with the breeze.
  const breeze = t => clamp(.24 + Math.sin(t * .95) * .5 + Math.sin(t * .37 + i * 2) * .3, 0, 1);
  const low = () => {
    const a = tilt.at * Math.PI / 180, size = 1 + lift.at * .1;
    return (Math.max(...points.map(([px, py]) => px * Math.sin(a) + py * Math.cos(a))) + 6) * size * flat.at;
  };
  const curl = (wx, wy) => { const a = -tilt.at * Math.PI / 180; aim = [wx * Math.cos(a) - wy * Math.sin(a), wx * Math.sin(a) + wy * Math.cos(a)]; };
  const fly = dt => {
    const home = svg.getBoundingClientRect(), unit = 44 / home.width, foot = air.on.getBoundingClientRect();
    const floor = ((air.deep ? foot.bottom : foot.top) - home.top) * unit - 22;
    const left = 24 - home.left * unit - 22, right = (document.documentElement.clientWidth - home.left) * unit - 46;
    const screen = home.top + (y.at + 22) / unit;
    const ease = rate => 1 - Math.exp(-rate * dt);
    air.t += dt;
    if (!air.down) {
      const beat = air.t * 2.6, swing = Math.min(air.t * 60, 46) * air.dir, c = Math.cos(beat);
      air.vx += (swing * 2 * c - air.vx) * ease(5);
      air.vy += (125 * (.35 + .9 * c * c) - air.vy) * ease(4);
      y.at += air.vy * dt;
      // Nobody is watching: hurry
      if (screen < -60 || screen > innerHeight + 60) y.at += 2400 * dt;
      tilt.at += (clamp(air.vx * .5, -44, 44) - tilt.at) * ease(5);
      flat.to = .68 + .3 * c * c;
      depth.to = 4 + 5 * Math.abs(c);
      curl(air.vx < 0 ? -.75 : .75, -.66);
      if (y.at + low() >= floor) { air.down = true; air.lay = tilt.at; air.hop = 0; air.t = 0; }
    } else {
      const gust = breeze(air.t);
      air.vx += (air.dir * gust * 26 - air.vx) * ease(1.8);
      air.lay += air.vx * dt * .5;
      tilt.at += (air.lay + air.dir * gust * 9 * Math.sin(air.t * 5) - tilt.at) * ease(6);
      air.hop += (Math.max(gust - .5, 0) * 24 * (.6 + .4 * Math.sin(air.t * 3.7)) - air.hop) * ease(3);
      flat.to = .86 + .08 * Math.sin(air.t * 2.3) * gust;
      depth.to = 2.5 + gust * 8;
      curl(-air.dir * .8, -.6);
    }
    x.at += air.vx * dt;
    if (x.at < left || x.at > right) { x.at = clamp(x.at, left, right); air.dir = x.at === left ? 1 : -1; air.vx = Math.abs(air.vx) * air.dir * .4; }
    if (air.down) y.at = floor - low() - air.hop;
    [x, y, tilt].forEach(point);
  };
  const letFly = () => {
    const middle = svg.getBoundingClientRect(), at = middle.top + (y.at + 22) * middle.width / 44;
    tilt.at = ((tilt.at + 180) % 360 + 360) % 360 - 180;
    const on = at > ground.getBoundingClientRect().top ? footer : ground;
    air = { t: 0, vx: 0, vy: 0, dir: aim[0] < 0 ? 1 : -1, on, deep: at > on.getBoundingClientRect().top + 20 };
    lift.to = 0;
    box.classList.add('loose');
    wake();
  };

  const tick = now => {
    let left = Math.min((now - last) / 1000, .05), busy = false;
    last = now;
    if (grab && !base) busy = scrollAlong();
    if (air) { fly(left); busy = !air.down || inView; }
    const turn = 1 - Math.exp(-14 * left);
    const mix = [dir[0] + (aim[0] - dir[0]) * turn, dir[1] + (aim[1] - dir[1]) * turn], len = Math.hypot(...mix);
    if (Math.hypot(aim[0] - dir[0], aim[1] - dir[1]) > .004) busy ||= !air;
    dir = len > .05 ? mix.map(n => n / len) : aim;
    for (; left > 0; left -= .008) {
      const dt = Math.min(left, .008);
      for (const s of springs) { s.v += ((s.to - s.at) * s.stiff - s.v * s.damp) * dt; s.at += s.v * dt; }
    }
    for (const s of springs) {
      if (Math.abs(s.to - s.at) < .01 && Math.abs(s.v) < .05) { s.at = s.to; s.v = 0; } else busy ||= !air;
    }
    draw();
    frame = busy ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  const watch = new IntersectionObserver(entries => { if (air) entries.forEach(entry => { if (entry.target === air.on) { inView = entry.isIntersecting; wake(); } }); else inView = true; }, { rootMargin: '80px' });
  new Set([ground, footer]).forEach(el => watch.observe(el));

  const locate = ({ clientX, clientY }) => {
    const home = svg.getBoundingClientRect(), unit = 44 / home.width;
    return [(clientX - home.left) * unit - 22, (clientY - home.top) * unit - 22];
  };
  const hover = ([px, py]) => {
    if (!base) return;
    px -= x.to; py -= y.to;
    const len = Math.hypot(px, py), a = -base.tilt * Math.PI / 180;
    if (len > 3) aim = [(px * Math.cos(a) - py * Math.sin(a)) / len, (px * Math.sin(a) + py * Math.cos(a)) / len];
    if (depth.at < .1) dir = aim;
    depth.to = clamp((reach(aim) - len) / 2, 4, 9);
    wake();
  };
  // The weaker the glue, the less its corner stays down.
  const rest = () => { if (base) { depth.to = [0, 0, 2.6, 4.6][uses]; wake(); } };

  const fall = () => {
    if (base) leave();
    depth.to = 16; lift.to = 1;
    wake();
    fate = setTimeout(letFly, 190);
  };
  const goHome = () => {
    clearTimeout(timer);
    clearTimeout(fate);
    air = null;
    base = HOME;
    uses = 0;
    tilt.at = ((tilt.at + 180) % 360 + 360) % 360 - 180;
    [x, y].forEach(s => { s.stiff = 260; s.damp = 26; });
    springs.forEach(s => (s.to = s === flat ? 1 : s === tilt ? lean : 0));
    box.classList.remove('off', 'loose');
    $$('.glue:not(.first)', under).forEach(mark => { mark.style.opacity = 0; setTimeout(() => mark.remove(), 600); });
    wake();
  };
  // It holds three more times. The fourth it only seems to; after that it doesn't stick at all.
  const stick = () => {
    uses++;
    const [px, py] = [x.to, y.to], home = svg.getBoundingClientRect(), size = home.width / 44;
    const behind = document.elementsFromPoint(home.left + (px + 22) * size, home.top + (py + 22) * size).find(el => !el.closest('.stick'));
    base = { x: px, y: py, tilt: [-9, 7, 11][i % 3], light: !!behind?.closest('.grain') && behind.tagName !== 'IMG' };
    tilt.to = base.tilt;
    lift.to = 0;
    if (uses < 4) return;
    const once = uses === 4;
    uses = 4;
    if (!once) { base = null; depth.to = 5; fate = setTimeout(letFly, 160); return; }
    const spot = base;
    depth.to = 0;
    base = null;
    fate = setTimeout(() => { depth.to = 9; wake(); fate = setTimeout(() => { base = spot; fall(); }, 420); }, 480);
  };
  pad.addEventListener('click', goHome);

  // What it's dragged by: its place under the pointer, however the page scrolls meanwhile
  const follow = () => {
    const at = locate(grab), mx = at[0] - grab.at[0], my = at[1] - grab.at[1], pull = Math.hypot(mx, my);
    grab.moved = Math.max(grab.moved, pull);
    if (grab.moved < 4) return;
    if (base && pull > (base === HOME ? 28 : [0, 24, 16, 10][uses])) leave();
    if (!base) {
      x.to = grab.x + mx; y.to = grab.y + my;
      depth.to = 5; lift.to = 1;
      tilt.to = clamp((at[0] - grab.px) * 4, -16, 16);
    } else {
      x.to = base.x + mx * .15; y.to = base.y + my * .15;
      depth.to = grab.depth + pull * .6;
    }
    grab.px = at[0];
    wake();
  };
  // Held near the top or bottom of the window, it takes the page along (once it has been away from there).
  const nearEdge = at => (at < 110 ? Math.max(at - 110, -90) : Math.max(Math.min(at - innerHeight + 70, 90), 0));
  const scrollAlong = () => {
    const by = nearEdge(grab.clientY);
    if (!by) grab.free = true;
    if (!grab.free || !by) return false;
    scrollBy({ top: by * .2, behavior: 'instant' });
    return true;
  };
  addEventListener('scroll', () => grab && follow(), { passive: true });

  grip.addEventListener('pointerenter', e => { clearTimeout(timer); if (!grab) hover(locate(e)); });
  grip.addEventListener('pointerleave', () => { if (!grab) rest(); });
  grip.addEventListener('pointerdown', e => {
    if (e.button || grab) return;
    e.preventDefault();
    grip.setPointerCapture(e.pointerId);
    clearTimeout(timer);
    clearTimeout(fate);
    [x, y].forEach(s => { s.stiff = 700; s.damp = 44; });
    if (!base) {
      air = null;
      tilt.at = ((tilt.at + 180) % 360 + 360) % 360 - 180;
      [x, y].forEach(point);
      tilt.to = 0; flat.to = 1; lift.to = 1; depth.to = 5;
      box.classList.remove('loose');
      wake();
    }
    const at = locate(e);
    hover(at);
    grab = { id: e.pointerId, clientX: e.clientX, clientY: e.clientY, at, x: x.to, y: y.to, depth: depth.to, px: at[0], moved: 0, free: !nearEdge(e.clientY) };
    box.classList.add('held');
  });
  grip.addEventListener('pointermove', e => {
    if (!grab) return hover(locate(e));
    if (e.pointerId !== grab.id) return;
    if (letGo(e)) return drop(e);
    grab.clientX = e.clientX; grab.clientY = e.clientY;
    follow();
  });
  const drop = e => {
    if (!grab || e.pointerId !== grab.id) return;
    const click = e.type === 'pointerup' && grab.moved < 4;
    grab = null;
    box.classList.remove('held');
    if (click) return fall();
    if (base) { x.to = base.x; y.to = base.y; }
    else {
      const home = svg.getBoundingClientRect(), unit = 44 / home.width, page = document.documentElement;
      x.to = clamp(x.to, -home.left * unit, (page.clientWidth - home.right) * unit);
      y.to = clamp(y.to, (84 - home.top) * unit, (page.scrollHeight - scrollY - home.bottom) * unit);
      if (Math.hypot(x.to, y.to) < 14) return goHome();
      stick();
    }
    lift.to = 0;
    wake();
    clearTimeout(timer);
    timer = setTimeout(rest, e.pointerType === 'touch' ? 350 : 0);
  };
  // A finger on a sticker holds the sticker, not the page.
  ['touchstart', 'touchmove'].forEach(type => grip.addEventListener(type, e => e.cancelable && e.preventDefault(), { passive: false }));
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => grip.addEventListener(type, drop));
  // A narrower window brings the ones stuck past its edge back in.
  addEventListener('resize', () => {
    if (!base || base === HOME) return;
    const home = svg.getBoundingClientRect(), unit = 44 / home.width;
    x.to = base.x = clamp(base.x, -home.left * unit, (document.documentElement.clientWidth - home.right) * unit);
    wake();
  });
  draw();
});

// Ticker: fill half the track past the widest screens, then mirror it for a seamless loop. The pace is the same on every page,
// however much there is to tell.
const track = $('.track');
if (track && !calm) {
  const list = $('ul', track);
  for (let i = 0; i < 3; i++) {
    const copy = list.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    $$('a', copy).forEach(a => (a.tabIndex = -1));
    track.append(copy);
  }
  document.fonts.ready.then(() => { track.style.animationDuration = `${Math.round(track.scrollWidth / 2 / 66)}s`; });
}
// A finger that goes sideways over a row moves the row, never the browser to another page. What comes in from the edge of the screen has to be taken
// as it lands. The page then no longer scrolls or follows a link by itself from there, so that is done here. `free`: the finger goes up or down instead
const ours = (row, free) => {
  let touch = null;
  row.addEventListener('touchstart', e => {
    touch = null;
    if (e.touches.length > 1) return;
    const { clientX: x, clientY: y } = e.touches[0], edge = Math.min(x, innerWidth - x) < 32 && e.cancelable;
    touch = { x, y, last: y, edge, way: '' };
    if (edge) e.preventDefault();
  }, { passive: false });
  row.addEventListener('touchmove', e => {
    if (!touch) return;
    const { clientX: x, clientY: y } = e.touches[0], far = [Math.abs(x - touch.x), Math.abs(y - touch.y)];
    if (!touch.way && Math.max(...far) > 4) touch.way = far[0] >= far[1] ? 'side' : 'down';
    if (e.cancelable && (touch.edge || touch.way === 'side')) e.preventDefault();
    if (touch.edge && touch.way === 'down') { scrollBy({ top: touch.last - y, behavior: 'instant' }); free(); }
    touch.last = y;
  }, { passive: false });
  row.addEventListener('touchend', e => { if (touch?.edge && !touch.way) e.target.closest('a')?.click(); touch = null; });
  row.addEventListener('touchcancel', () => { touch = null; });
};
// It can be pulled either way, with the mouse, a finger or a sideways scroll. Let go, it eases from there into its own pace again. It is the same
// movement, taken forward or back, so it never comes to an end.
if (track) {
  const rail = track.parentElement;
  let hold = null, speed = 0, dragged = -1e9;
  const shift = by => {
    const move = track.getAnimations()[0];
    if (!move) return void (rail.scrollLeft -= by);
    const long = move.effect.getComputedTiming().duration, at = (move.currentTime || 0) - by / (track.offsetWidth / 2) * long;
    move.currentTime = (at % long + long) % long;
  };
  // Its own pace, in pixels a millisecond
  const pace = () => { const move = track.getAnimations()[0]; return move ? -track.offsetWidth / 2 / move.effect.getComputedTiming().duration : 0; };
  const glide = then => {
    if (hold || Math.abs(speed - pace()) < .002) return rail.classList.remove('gliding');
    requestAnimationFrame(now => {
      if (hold) return;
      const past = Math.min(now - then, 40);
      shift(speed * past);
      speed = pace() + (speed - pace()) * Math.exp(-past / 380);
      glide(now);
    });
  };
  rail.addEventListener('pointerdown', e => {
    if (e.button || !e.isPrimary || (calm && e.pointerType === 'touch')) return;
    hold = { x: e.clientX, from: e.clientX, t: e.timeStamp, on: false };
    speed = 0;
    rail.classList.remove('gliding');
    rail.classList.add('held');
  });
  addEventListener('pointermove', e => {
    if (!hold || !e.isPrimary) return;
    // A press that hardly moves is still a click on the quote under it
    if (!hold.on && Math.abs(e.clientX - hold.from) < 5) return;
    if (!hold.on) { hold.on = true; rail.setPointerCapture(e.pointerId); }
    const by = e.clientX - hold.x, past = Math.max(e.timeStamp - hold.t, 1);
    shift(by);
    speed = speed * .6 + by / past * .4;
    hold.x = e.clientX; hold.t = e.timeStamp;
  });
  ['pointerup', 'pointercancel'].forEach(type => addEventListener(type, e => {
    if (!hold || !e.isPrimary) return;
    // Held still before it was let go, it stays there
    if (!hold.on || e.timeStamp - hold.t > 90) speed = 0;
    speed = Math.min(Math.max(speed, -3), 3);
    if (hold.on) dragged = performance.now();
    hold = null;
    rail.classList.remove('held');
    if (!calm) { rail.classList.add('gliding'); glide(performance.now()); }
  }));
  rail.addEventListener('click', e => { if (performance.now() - dragged < 300) { e.preventDefault(); e.stopPropagation(); } }, true);
  rail.addEventListener('dragstart', e => e.preventDefault());
  // A sideways movement over it is always its own, never the browser's way back to the last page. A scroll that started sideways stays so
  // to its end, even where it slants
  let wheeled = -1e9;
  rail.addEventListener('wheel', e => {
    if (calm || e.ctrlKey || !e.deltaX) return;
    const on = e.timeStamp - wheeled < 160;
    if (Math.abs(e.deltaX) < Math.abs(e.deltaY) * (on ? .5 : 1)) return;
    wheeled = e.timeStamp;
    if (e.cancelable) e.preventDefault();
    shift(-e.deltaX);
  }, { passive: false });
  if (!calm) ours(rail, () => { if (hold && !hold.on) { hold = null; rail.classList.replace('held', 'gliding'); glide(performance.now()); } });
}

// What the pointer is on, in the tip of Cra itself (Sources/Cra/UI/ArcTooltip.swift): a capsule of 28, 12 pt in the system's own
// letters. Here it is over the middle of what it names, and at once
const hint = Object.assign(document.createElement('div'), { className: 'hint' }); hint.setAttribute('aria-hidden', 'true'); document.body.append(hint);
let hinted = null;
const tell = (at, words, more = '', top = 0, side = false) => { // `top`: how far down in its box what it names begins; `side`: to the right of it
  hinted = at; if (!at) return hint.classList.remove('on');
  hint.replaceChildren(words, ...(more ? [Object.assign(document.createElement('small'), { textContent: more })] : [])); hint.classList.toggle('two', !!more);
  const b = at.getBoundingClientRect(), w = hint.offsetWidth, h = hint.offsetHeight, y = side ? b.top + b.height / 2 - h / 2 : b.top + top - h - 5;
  hint.style.left = Math.max(4, Math.min(side ? b.right + 8 : b.left + b.width / 2 - w / 2, root.clientWidth - w - 4)) + 'px'; hint.style.top = Math.max(4, y) + 'px'; hint.classList.add('on');
};
const tips = (at, words, more, top, side) => { at.addEventListener('pointerenter', e => e.pointerType === 'mouse' && tell(at, words, more, top, side)); at.addEventListener('pointerleave', () => tell(null)); at.addEventListener('focus', () => at.matches(':focus-visible') && tell(at, words, more, top, side)); at.addEventListener('blur', () => tell(null)); };
addEventListener('scroll', () => hinted && tell(null), { passive: true }); addEventListener('pointerdown', () => tell(null), true);
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const at = e.target.closest?.('[data-tip]'), was = e.relatedTarget?.closest?.('[data-tip]'); if (at === was) return; if (was) tell(null); if (at) tell(at, at.dataset.tip); });
document.documentElement.addEventListener('pointerleave', () => tell(null));
tips($('.home'), 'Right-click for another icon', '', 0, true);
// The last C plays again when it is asked to, and says so
{ const last = $('.goal cra-juggle'), goal = last.parentNode, on = () => last.classList.contains('ready') && !goal.classList.contains('kicks') && tell(goal, 'Give it a shot', '', goal.offsetHeight - goal.offsetWidth * 1.17);
  last.addEventListener('pointerenter', on); last.addEventListener('pointerleave', () => tell(null)); last.addEventListener('click', () => tell(null)); }

// The systems Cra is for, over the button. The one that is picked comes unstuck, leaves its mark and jumps into the
// button, which is then for that one; the one that was there jumps back
const mac = /Mac/.test(navigator.userAgent) && !/iPhone|iPad|iPod/.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1);
const SYSTEMS = { mac: ['Mac', 'apple', mac ? macDmg() : 'download.html'], iphone: ['iPhone', 'phone', 'https://apps.apple.com/app/id6834101298'], windows: ['Windows', 'windows'], linux: ['Linux', 'linux'] };
const mine = window.craSystem;
const redo = [];
$$('.get-box').forEach(box => {
  const go = $('a', box), words = $('.long', go), slot = document.createElement('span'), row = document.createElement('div'), all = {}; let picked = '';
  const draw = id => `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${SYSTEMS[id][1]}"/></svg>`;
  // What a sticker leaves: a haze where its paper was, patches of glue, and its stitches
  const left = id => { const use = part => `<use class="${part}" href="#${SYSTEMS[id][1] === 'phone' ? 'phone-left' : SYSTEMS[id][1]}"/>`; return `<svg viewBox="0 0 24 24" aria-hidden="true">${use('halo')}<g filter="url(#leftover)">${use('patch')}</g>${use('sewn')}</svg>`; };
  slot.className = 'slot'; go.prepend(slot); row.className = 'systems'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Cra is for'); box.prepend(row);
  const set = id => {
    picked = id; for (const k in all) { all[k].classList.toggle('off', k === id); all[k].setAttribute('aria-pressed', String(k === id)); }
    slot.innerHTML = id ? draw(id) : ''; go.classList.toggle('with', !!id); const [name, , to] = SYSTEMS[id] || ['', '', 'download.html'];
    words.textContent = to ? `${box.closest('.head') ? 'Download' : 'Download Cra'} for ${name}` : box.closest('.head') ? 'Coming soon' : `Coming soon to ${name}`; go.href = to || 'download.html'; const brief = $('.short', go); if (brief) brief.textContent = to ? 'Download' : 'Coming soon';
  };
  // From one place to another in an arc; its colour becomes the button's as it comes to it
  const leap = (id, from, to, into) => new Promise(done => {
    const chip = document.createElement('span'), a = from, b = to, style = getComputedStyle($('.chip', all[id])), high = Math.max(34, Math.abs(a.top - b.top) * .6 + 26);
    chip.className = 'chip flying'; chip.innerHTML = draw(id); document.body.append(chip);
    Object.assign(chip.style, { left: a.left + a.width / 2 - 17 + 'px', top: a.top + a.height / 2 - 17 + 'px', color: style.color });
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2, size = into ? .9 : 1, ink = into ? getComputedStyle(go).color : style.color;
    const frames = [{ translate: '0 0', rotate: '0deg', scale: 1, offset: 0 }, { translate: '0 2px', rotate: '5deg', scale: '1.06 .9', offset: .14 }];
    for (let i = 0; i <= 12; i++) { const t = i / 12, f = { translate: `${dx * t}px ${dy * t - 4 * high * t * (1 - t)}px`, rotate: `${(into ? -1 : 1) * 24 * Math.sin(Math.PI * t)}deg`, scale: 1 + .22 * Math.sin(Math.PI * t) + (size - 1) * t, offset: .2 + .8 * t }; if (i === 8) f.color = style.color; if (i === 12) f.color = ink; frames.push(f); }
    const run = chip.animate(frames, { duration: into ? 720 : 560, easing: 'linear', fill: 'forwards' }); run.finished.catch(() => {}).then(() => { chip.remove(); done(); });
  });
  let busy = false;
  const choose = async id => {
    if (busy || picked === id) return; if (calm) return set(id); busy = true; // one of them is always picked
    const old = picked, next = id, was = words.getBoundingClientRect().left, from = next && $('.chip', all[next]).getBoundingClientRect(), left = old && slot.getBoundingClientRect();
    set(next); slot.style.visibility = 'hidden'; words.animate([{ translate: `${was - words.getBoundingClientRect().left}px 0`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.3,.9,.3,1)' });
    if (old) { all[old].classList.add('off'); leap(old, left, $('.chip', all[old]).getBoundingClientRect(), false).then(() => { if (picked !== old) all[old].classList.remove('off'); }); }
    if (next) await leap(next, from, slot.getBoundingClientRect(), true);
    slot.style.visibility = ''; if (next) go.animate([{ transform: 'none' }, { transform: 'translateY(3px) scale(1.015,.95)' }, { transform: 'translateY(-1px) scale(.995,1.015)' }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
    busy = false;
  };
  for (const id in SYSTEMS) {
    const [name, , to] = SYSTEMS[id], b = document.createElement('button'), words_ = to ? `Cra for ${name}` : `${name}: coming soon`; b.type = 'button'; b.className = `sys${to ? '' : ' later'}`; b.setAttribute('aria-label', words_);
    b.innerHTML = `<span class="mark">${left(id)}</span><span class="chip">${draw(id)}</span>`; all[id] = b; row.append(b); if (!to) b.setAttribute('aria-disabled', 'true');
    tips(b, name, to ? '' : 'Coming soon');
    b.addEventListener('click', () => { if (to) { tell(null); choose(id); return; } tell(b, name, 'Coming soon'); if (!calm) b.animate([0, -4, 4, -3, 2, 0].map(x => ({ translate: x + 'px 0' })), 320); });
  }
  set(mine); redo.push(() => picked === 'mac' && (go.href = SYSTEMS.mac[2]));
});
// The buttons at the top are for the system of whoever comes: those of the others go, and where Cra is still to come the button says so
$$(mine === 'iphone' ? '.hero .go>:is(.btn,.also):not(.on-phone)' : '.hero .go>.on-phone').forEach(e => e.remove());
if (!SYSTEMS[mine][2]) $('.hero .go>.btn').innerHTML = `<svg aria-hidden="true"><use href="#${SYSTEMS[mine][1]}"/></svg>Coming soon to ${SYSTEMS[mine][0]}`;
// On a Mac the buttons have the download itself, the one for its chip
if (mac) {
  const top = $('.hero .go>.btn'), fits = arch => { SYSTEMS.mac[2] = top.href = macDmg(arch); redo.forEach(f => f()); }; fits();
  window.macArch.then(arch => { if (!arch) return; fits(arch); const words = arch === 'intel' ? 'For your Intel Mac' : 'For your Mac with Apple silicon'; tips(top, words); $$('.get-box>a').forEach(a => { a.addEventListener('pointerenter', e => e.pointerType === 'mouse' && a.href.endsWith('.dmg') && tell(a, words)); a.addEventListener('pointerleave', () => tell(null)); }); });
}

// Who keeps Cra going, from its page for sponsors, in a row that sails away from the side the pointer is on, so that more of that side comes: the
// further from the middle, the faster. The push is under the pointer, and each one passes it on to the next, as they are on springs and never
// go through one another. Left alone it drifts. A finger pulls it
{
  const sea = $('.backers .sea'), all = window.BACKERS || [];
  if (sea && all.length) {
    const crew = all.map(([login, name]) => { const a = document.createElement('a'); a.href = `https://github.com/${login}`; a.target = '_blank'; a.rel = 'noopener'; a.draggable = false; a.setAttribute('aria-label', name); a.name_ = name; a.innerHTML = `<img alt="" width="52" height="52" decoding="async" draggable="false" data-src="assets/backers/${login}.webp">`; sea.append(a); return a; });
    const DRIFT = -14, smooth = t => t * t * (3 - 2 * t); let pitch = 68, x = 0, v = DRIFT, want = DRIFT, clock = 0, frame = 0, seen = false, mouse = null, held = null, named = null;
    const lay = () => { pitch = parseFloat(getComputedStyle(sea).getPropertyValue('--pitch')) || 68; draw(performance.now()); };
    const draw = now => { const long = pitch * crew.length, w = sea.clientWidth; crew.forEach((a, i) => { const own = ((i * pitch + x) % long + long) % long - pitch, at = own + off[i]; a.at_ = own; const on = at < w + pitch; if (a.on_ !== on) { a.on_ = on; a.style.visibility = on ? '' : 'hidden'; } if (on) { const s = now / 1500 + at / 150; a.style.transform = `translate(${at.toFixed(2)}px,${(Math.sin(s) * 5).toFixed(2)}px) rotate(${(Math.cos(s) * 3 + Math.max(-12, Math.min(12, (v + vel[i]) / 32))).toFixed(2)}deg)`; } }); };
    const off = crew.map(() => 0), vel = crew.map(() => 0), acc = crew.map(() => 0), NEAR = 54; let keen = 0, you = null, wedge = 1; // `wedge`: how far the heart has got in between its two
    const near = (i, j) => you && (crew[i] === you || crew[j] === you) ? pitch / 2 + (60 - pitch / 2) * wedge : NEAR;
    const jostle = dt => { const N = crew.length; wedge = Math.min(1, wedge + dt / .16); // the springs between them, and where they bump
      const b = sea.getBoundingClientRect(), hand = held ? held.x - b.left : mouse ? mouse[0] - b.left : null; keen += ((hand === null ? 0 : held ? v * .5 : want - v) - keen) * (1 - Math.exp(-9 * dt));
      for (let left = dt; left > 1e-4; left -= 1 / 120) { const h = Math.min(left, 1 / 120);
        for (let i = 0; i < N; i++) { const far = hand === null ? 99 : (crew[i].at_ + 26 - hand) / pitch; acc[i] = 70 * (off[(i + N - 1) % N] + off[(i + 1) % N] - 2 * off[i]) - 16 * off[i] - 6.5 * vel[i] + keen * 7 * Math.exp(-far * far / 5); }
        for (let i = 0; i < N; i++) { vel[i] += acc[i] * h; off[i] += vel[i] * h; }
        for (let i = 0; i < N; i++) { const j = (i + 1) % N, over = near(i, j) - pitch - (off[j] - off[i]); if (over > 0) { off[i] -= over / 2; off[j] += over / 2; if (vel[i] > vel[j]) { const m = (vel[i] + vel[j]) / 2, d = (vel[i] - vel[j]) * .3; vel[i] = m - d; vel[j] = m + d; } } }
      }
    };
    const name = () => { const at = mouse && !held && document.elementFromPoint(mouse[0], mouse[1])?.closest?.('.sea a'); if (at) tell(at, at.name_); else if (named) tell(null); named = at || null; };
    const sail = now => {
      const dt = Math.min(.05, (now - clock) / 1000); clock = now;
      if (!held) { if (mouse) { const b = sea.getBoundingClientRect(), far = Math.max(-1, Math.min(1, (mouse[0] - b.left - b.width / 2) / (b.width / 2))); want = -Math.sign(far) * smooth(Math.max(0, (Math.abs(far) - .06) / .94)) * 420; } else want = DRIFT; v += (want - v) * (1 - Math.exp(-2.4 * dt)); x += v * dt; }
      jostle(dt); draw(now); if (you && away()) goBack(); if (mouse || named) name(); frame = seen ? requestAnimationFrame(sail) : 0;
    };
    sea.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mouse = [e.clientX, e.clientY]; else if (held?.id === e.pointerId) { const d = e.clientX - held.x, t = Math.max(1, e.timeStamp - held.t); x += d; v = v * .6 + d / t * 400; held.x = e.clientX; held.t = e.timeStamp; held.far += Math.abs(d); } });
    sea.addEventListener('pointerleave', () => { mouse = null; }); sea.addEventListener('pointerdown', e => { pulled = false; if (e.pointerType !== 'mouse') held = { id: e.pointerId, x: e.clientX, t: e.timeStamp, far: 0 }; });
    ours(sea, () => { held = null; }); let pulled = false; ['pointerup', 'pointercancel'].forEach(type => addEventListener(type, e => { if (held?.id === e.pointerId) { pulled = held.far > 8; held = null; } })); sea.addEventListener('click', e => { if (pulled) e.preventDefault(); pulled = false; }, true);
    addEventListener('scroll', () => { if (named) name(); }, { passive: true }); addEventListener('resize', lay); lay();
    // Under the pointer, the heart of the button that asks for support comes off it, as a sticker does, and leaves its mark there. It jumps into
    // the row, down between two of them, which make way and push the next ones. There it says "you", and beats, and sails on with the others.
    // It is back on the button as soon as it is out of sight, with the row or sailing off its end
    const button = $('footer .support'), icon = button && $('svg', button), HEART = icon && $('path', icon).getAttribute('d'); let flight = 0;
    // Drawn in selos/coracao-you.svg, in its own units: the word in white, its letters in pieces as the C's are, and a stitch that turns with the corners
    const RED = '#f0574f', SEWN = [['M537.493,731.747c-5.745,4.413-11.576,8.861-17.493,13.342c-5.917-4.481-11.748-8.929-17.493-13.342'], ['M464.585,702.094c-24.202-19.285-46.643-37.918-67.337-55.97c-35.695-31.14-66.182-60.554-91.59-88.49c-25.408-27.936-45.718-54.374-61.351-79.531s-26.608-48.977-33.755-72.238S200,359.852,199.999,336.276c0.095-20.612,4.32-39.909,11.871-57.536c7.552-17.627,18.472-33.552,31.959-46.915c13.487-13.363,29.512-24.136,47.208-31.525c17.696-7.389,37.031-11.435,57.643-11.341c12.207,0.056,24.181,1.612,35.73,4.544c11.549,2.932,22.67,7.242,33.126,12.807c10.455,5.565,20.242,12.383,29.124,20.326s31.27,22.323,40.305,30.532C504.248,272.873,500.133,280,520,280c19.867,0,22.635-17.82,44.903-34.521c23.382-18.928,30.584-22.433,46.693-32.838c16.109-10.405,34.061-17.516,52.712-21.068s37.96-3.54,56.766,0.214c18.806,3.754,37.104,11.195,54.149,22.785c10.094,6.864,19.158,14.842,27.101,23.724c7.943,8.882,14.761,18.669,20.326,29.124c5.565,10.455,9.875,21.577,12.807,33.126c2.932,11.549,4.488,23.523,4.544,35.454c0,23.852-3.405,46.604-10.552,69.865s-18.122,47.081-33.755,72.238s-35.943,51.596-61.351,79.531c-25.408,27.935-55.894,57.35-91.59,88.49c-25.982,22.666-54.719,46.246-86.236,70.883', '44.1251 48.1364']], YOU = [
      'M254.988,387.004l32.104,28.906c24.753,22.288,56.249,35.657,89.477,37.981c17.079,1.194,31.893-11.683,33.087-28.762c1.194-17.079-11.683-31.893-28.762-33.087c-19.428-1.359-37.843-9.175-52.316-22.207l-32.104-28.906c-12.723-11.456-32.324-10.429-43.781,2.294C241.238,355.947,242.265,375.548,254.988,387.004z',
      'M341.706,379.593l-6.706-50.55c-2.251-16.972,9.682-32.556,26.654-34.807c16.972-2.251,32.556,9.682,34.807,26.654l13,98c-1.937-14.599-13.877-25.821-28.568-26.848C367.027,391.072,353.591,386.804,341.706,379.593z',
      'M409.462,418.89l5.26,39.653c4.54,34.224-13.467,67.481-44.607,82.386c-15.443,7.392-33.954,0.865-41.346-14.578c-7.392-15.443-0.865-33.954,14.578-41.346c6.92-3.312,10.922-10.703,9.913-18.309l-2.233-16.836c8.381,2.08,16.927,3.429,25.542,4.031c9.288,0.649,18.376-2.91,24.752-9.695C407.698,437.411,410.687,428.12,409.462,418.89z',
      'M468.138,335.768c-35.957,19.118-55.513,59.215-48.442,99.32c2.973,16.861,19.051,28.119,35.912,25.146c16.861-2.973,28.119-19.051,25.146-35.912c-2.407-13.653,4.25-27.303,16.491-33.811c-15.117,8.038-33.887,2.299-41.925-12.818C447.283,362.576,453.021,343.806,468.138,335.768z',
      'M419.697,435.088c7.072,40.105,39.163,71.095,79.49,76.762c16.954,2.383,32.63-9.43,35.013-26.384c2.383-16.954-9.43-32.63-26.384-35.013c-13.728-1.929-24.653-12.479-27.06-26.132c2.973,16.861-8.285,32.939-25.146,35.912C438.748,463.207,422.67,451.949,419.697,435.088z',
      'M499.186,511.85c40.327,5.668,79.717-15.276,97.569-51.878c7.505-15.388,1.115-33.947-14.273-41.452c-15.388-7.505-33.947-1.115-41.452,14.273c-6.077,12.46-19.487,19.59-33.215,17.661c16.954,2.383,28.767,18.058,26.384,35.013C531.816,502.421,516.14,514.233,499.186,511.85z',
      'M596.755,459.972c17.852-36.602,10.105-80.536-19.189-108.825c-12.316-11.893-31.941-11.551-43.834,0.765c-11.893,12.316-11.551,31.941,0.765,43.834c9.972,9.63,12.61,24.587,6.532,37.047c7.505-15.388,26.064-21.778,41.452-14.273C597.87,426.025,604.26,444.584,596.755,459.972z',
      'M577.566,351.147c-29.294-28.289-73.472-34.498-109.428-15.379c-15.117,8.038-20.855,26.808-12.818,41.925c8.038,15.117,26.808,20.855,41.925,12.818c12.241-6.508,27.28-4.395,37.252,5.235c-12.316-11.893-12.658-31.518-0.765-43.834C545.626,339.597,565.251,339.254,577.566,351.147z',
      'M618.053,379.072l-5.984,42.582c-1.954,13.906-0.214,28.082,5.047,41.102c6.414,15.874,24.481,23.543,40.355,17.13c15.874-6.414,23.544-24.481,17.13-40.355c-1.184-2.93-1.575-6.119-1.136-9.248l5.984-42.582c2.383-16.954-9.43-32.63-26.384-35.013S620.436,362.118,618.053,379.072z',
      'M617.115,462.756c10.707,26.5,34.738,45.275,63.041,49.253c28.303,3.978,56.578-7.446,74.175-29.969c10.541-13.491,8.149-32.973-5.343-43.514c-13.491-10.541-32.973-8.149-43.514,5.343c-3.959,5.068-10.321,7.638-16.689,6.743c-6.368-0.895-11.775-5.119-14.184-11.082c6.414,15.874-1.256,33.942-17.13,40.355C641.597,486.299,623.529,478.63,617.115,462.756z',
      'M754.331,482.04c8.646-11.066,14.226-24.213,16.181-38.119l5.984-42.582c2.383-16.954-9.43-32.63-26.384-35.013c-16.954-2.383-32.63,9.43-35.013,26.384l-5.984,42.582c-0.44,3.129-1.695,6.087-3.641,8.577c10.541-13.491,30.022-15.883,43.514-5.343C762.479,449.067,764.872,468.549,754.331,482.04z'];
    const face = tag => { const e = document.createElement(tag); e.className = 'you'; e.innerHTML = `<svg viewBox="-1 .5 26 23" aria-hidden="true"><path class="felt" d="${HEART}"/><g transform="translate(-1 .5) scale(.025)">${SEWN.map(([d, dash]) => `<path class="sewn" d="${d}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`).join('')}<g class="word">${YOU.map(d => `<path d="${d}"/>`).join('')}</g></g></svg>`; return e; };
    const anchor = (i, own) => { x = own + pitch - i * pitch; }; // the row, so that the one in this place is there
    const own = a => a.at_;
    const joins = (left, now) => {
      const k = crew.indexOf(left) + 1, p = own(left), half = pitch / 2; crew.forEach((a, i) => { const side = own(a) <= p ? 1 : -1, d = Math.abs(own(a) - p - half) / pitch; a.push_ = [side * half, -side * 340 * Math.exp(-d / 1.3)]; });
      crew.forEach((a, i) => { off[i] += a.push_[0]; vel[i] += calm ? 0 : a.push_[1]; }); you = face('a'); you.href = button.href; you.target = '_blank'; you.rel = 'noopener'; you.draggable = false; you.name_ = 'This could be you'; you.setAttribute('aria-label', 'You, if you support Cra');
      left.after(you); crew.splice(k, 0, you); off.splice(k, 0, 0); vel.splice(k, 0, 0); acc.splice(k, 0, 0); wedge = 0; anchor(k, p + half); if (calm) off.fill(0); draw(now);
    };
    const parts = () => { // it goes where nobody sees it, and those on the screen stay where they are
      const k = crew.indexOf(you), first = crew.reduce((a, b) => b !== you && own(b) < own(a) ? b : a, crew[k ? 0 : 1]), at = own(first); you.remove(); [crew, off, vel, acc].forEach(list => list.splice(k, 1)); you = null; anchor(crew.indexOf(first), at); draw(performance.now());
    };
    const away = () => { const b = sea.getBoundingClientRect(), at = you.at_ + off[crew.indexOf(you)]; return at < -66 || at > b.width + 14 || b.bottom < 0 || b.top > innerHeight; }; // 72 wide, over a place of 52
    const goBack = () => { if (!you) return; parts(); icon.classList.remove('gone'); };
    const jumps = () => {
      if (flight || !button) return; const S = sea.getBoundingClientRect(); if (S.top + S.height / 2 < 20 || !seen) return;
      if (you) { if (you.at_ > -20 && you.at_ < S.width - 32) return; goBack(); } // it has sailed out of sight: it sets off again
      if (calm) { icon.classList.add('gone'); return joins(crew.reduce((a, b) => Math.abs(b.at_ - S.width / 2) < Math.abs(a.at_ - S.width / 2) ? b : a), performance.now()); }
      const layer = document.body.appendChild(face('i')), word = $('.word', layer); layer.classList.add('flies'); $('.felt', layer).animate([{ fill: getComputedStyle(icon).fill }, { fill: RED }], { duration: 700, easing: 'ease-in-out' }); const heart = () => { const b = icon.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
      // Down between the two that are nearest to a place a little further on, towards the middle
      const from = heart(), lean = S.left + S.width / 2 - from[0], aim = Math.max(S.width * .2, Math.min(S.width * .8, from[0] - S.left + (Math.sign(lean) || 1) * Math.min(150, S.width * .42))) - 26 - pitch / 2, left = crew.reduce((a, b) => Math.abs(b.at_ - aim) < Math.abs(a.at_ - aim) ? b : a);
      const spot = now => { const b = sea.getBoundingClientRect(), l = own(left) + pitch / 2; return [b.left + l + 26, b.top + 46 + Math.sin(now / 1500 + l / 150) * 5]; };
      const to = spot(performance.now()), dx = to[0] - from[0], dy = to[1] - from[1], g = 1700, top = Math.min(0, dy) - 74, u = Math.sqrt(-2 * g * top), T = u / g + Math.sqrt(2 * g * (dy - top)) / g, PEEL = .3, small = icon.getBoundingClientRect().width / 24 * 26 / 72; let begun = 0; flight = 1;
      const put = (X, Y, sx, sy, turn) => { layer.style.transform = `translate(${X.toFixed(2)}px,${Y.toFixed(2)}px) rotate(${turn.toFixed(2)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`; };
      const step = now => {
        begun ||= now; const t = (now - begun) / 1000, a = heart(), b = spot(now);
        if (t < PEEL) { const q = smooth(t / PEEL), dip = Math.sin(Math.PI * Math.min(1, t / PEEL)) * .26; if (t > .04) icon.classList.add('gone'); put(a[0], a[1] - q * 2 + dip * 5, small * (1 + dip + q * .15), small * (1 - dip + q * .15), -16 * q); word.style.opacity = 0; }
        else {
          icon.classList.add('gone'); const f = t - PEEL, s = Math.min(1, f / T); if (s === 1) { layer.remove(); flight = 0; joins(left, now); if (!seen) goBack(); return; }
          const fall = -u + g * f, tall = Math.min(.16, Math.abs(fall) / 5200), size = small * 1.15 + (1 - small * 1.15) * smooth(Math.min(1, s * 1.25));
          put(a[0] + (b[0] - a[0]) * s, a[1] - 2 + (-u * f + g * f * f / 2) + (b[1] - a[1] - dy + 2) * s, size * (1 - tall), size * (1 + tall), -16 + (16 + Math.sign(dx || 1) * 360) * smooth(s)); word.style.opacity = smooth(Math.max(0, Math.min(1, (s - .55) / .3)));
        }
        requestAnimationFrame(step);
      };
      step(performance.now());
    };
    button?.addEventListener('pointerenter', e => e.pointerType === 'mouse' && jumps()); button?.addEventListener('focus', () => button.matches(':focus-visible') && jumps());
    if (button && matchMedia('(hover:none)').matches) { // no pointer there: it goes by itself, once, a moment after the button has come into view
      let wait = 0; const io = new IntersectionObserver(([e]) => { clearTimeout(wait); if (e.isIntersecting) wait = setTimeout(() => { jumps(); if (flight || you) io.disconnect(); }, 700); }, { threshold: 1, rootMargin: '0px 0px -8% 0px' }); io.observe(button);
    }
    if (icon) icon.insertAdjacentHTML('afterbegin', `<path class="left" d="${HEART}"/>`); // the mark it leaves
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) { mouse = null; goBack(); return; } crew.forEach(a => { const img = a.firstChild; if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; } }); if (!frame && !calm) { clock = performance.now(); frame = requestAnimationFrame(sail); } }, { rootMargin: '200px 0px' }).observe(sea);
  }
}
// The one in the sidebar is there only while no other is on the screen
{
  const side = $('.head .get-box'), seen = new Set(), io = new IntersectionObserver(list => { list.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); side.classList.toggle('away', seen.size > 0); }, { threshold: .4 });
  $$('.hero .go .btn,.end .get-box>a').forEach(b => io.observe(b));
}

// The stars of Cra on GitHub: round, and under the pointer it counts them, fast and then slowly up to the last one
{
  const link = $('.stars'), b = $('b', link); let all = 2135, run = 0, over = false;
  const short = n => n < 1000 ? String(n) : Math.floor(n / 1000) + 'k', full = n => n.toLocaleString('en-US'), name = () => link.setAttribute('aria-label', `${full(all)} stars on GitHub`);
  // Measured on a copy: on the number itself the change of width would have nowhere to start from, and the words after it would jump
  const wide = text => { const copy = b.cloneNode(); copy.textContent = text; copy.style.cssText = 'position:absolute;visibility:hidden;width:auto;transition:none'; b.after(copy); const n = copy.getBoundingClientRect().width; copy.remove(); return Math.ceil(n) + 'px'; };
  // One number goes as the other comes, and what follows them slides over meanwhile
  let fade = null;
  const swap = (text, then) => {
    b.style.width = wide(text); fade?.cancel(); if (calm || b.textContent === text) { b.textContent = text; return then?.(); }
    fade = b.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 -5px' }], { duration: 130, easing: 'ease-in', fill: 'forwards' });
    const mine = fade; mine.onfinish = () => { b.textContent = text; mine.cancel(); fade = b.animate([{ opacity: 0, translate: '0 5px' }, { opacity: 1, translate: '0 0' }], { duration: 260, easing: 'ease-out' }); then?.(); };
  };
  const rest = quiet => { if (quiet === true) { b.style.width = wide(short(all)); b.textContent = short(all); } else swap(short(all)); };
  const count = () => {
    over = true; if (run) return; if (b.textContent === full(all)) return; const low = all < 1000 ? 0 : Math.floor(all / 1000) * 1000; run = 1;
    swap(full(calm ? all : low), () => {
      if (calm) { run = 0; return; } b.style.width = wide(full(all)); const from = performance.now();
      const step = now => { const t = Math.min(1, Math.max(0, now - from) / 1700); b.textContent = full(low + Math.round((all - low) * (1 - (1 - t) ** 3.500))); if (t < 1) { run = requestAnimationFrame(step); return; } run = 0; cheer(); if (!over) setTimeout(() => over || run || rest(), 1000); };
      run = requestAnimationFrame(step);
    });
  };
  // All counted, the star is glad: it jumps, glows and throws sparks
  const star = $('svg', link), sparks = [0, 1, 2, 3, 4].map(i => `<g transform="rotate(${36 + i * 72} 12 12.500)"><line class="ray" x1="12" x2="12" y1="2" y2="-2.500"/></g><g transform="rotate(${i * 72} 12 12.500)"><circle class="dot" cx="12" cy="-1" r="1.100"/></g>`).join('');
  let glad = 0; const cheer = () => { clearTimeout(glad); $('.joy', star)?.remove(); link.classList.remove('glad'); void link.offsetWidth; star.insertAdjacentHTML('beforeend', `<g class="joy">${sparks}</g>`); link.classList.add('glad'); glad = setTimeout(() => { link.classList.remove('glad'); $('.joy', star)?.remove(); }, 1300); };
  const leave = () => { over = false; if (!run) setTimeout(() => over || run || rest(), link.classList.contains('glad') ? 1000 : 250); };
  link.addEventListener('pointerenter', e => e.pointerType === 'mouse' && count()); link.addEventListener('pointerleave', leave); link.addEventListener('focus', () => link.matches(':focus-visible') && count()); link.addEventListener('blur', leave);
  const got = n => { all = n; name(); if (!run && !over) rest(true); }; name(); (document.fonts?.ready || Promise.resolve()).then(() => !run && rest(true));
  // In the bar of a phone there is room for one thing at a time: the number, and then where it is from, in turns. It grows to the left, over the
  // empty part of the bar, and only where that part is wide enough
  if (!calm) {
    const bar = matchMedia('(max-width:999px)'), WORDS = 'on GitHub'; let turn = 0;
    const room = () => link.getBoundingClientRect().left - $('.head .home').getBoundingClientRect().right > parseFloat(wide(WORDS)) - parseFloat(wide(short(all))) + 10;
    const next = () => {
      clearTimeout(turn); if (!bar.matches) return; const words = b.textContent === WORDS;
      if (!document.hidden && !over && !run) { if (words) rest(); else if (room()) swap(WORDS); }
      turn = setTimeout(next, words ? 4200 : 2800);
    };
    const begin = () => { clearTimeout(turn); if (bar.matches) turn = setTimeout(next, 4200); else if (b.textContent === WORDS) rest(true); };
    bar.addEventListener('change', begin); begin();
  }
  try { const was = +sessionStorage.getItem('cra-stars'); if (was) got(was); else fetch('https://api.github.com/repos/crabrowser/cra').then(r => r.ok && r.json()).then(r => { if (r?.stargazers_count) { got(r.stargazers_count); sessionStorage.setItem('cra-stars', r.stargazers_count); } }).catch(() => {}); } catch {}
}

// An icon of the sidebar moves once under the pointer, and gets to the end of it even if the pointer has left
['pointerover', 'focusin'].forEach(type => $('.links').addEventListener(type, e => {
  const tab = e.target.closest?.('.tab'); if (!tab || calm || tab.classList.contains('stirred') || tab.contains(e.relatedTarget)) return;
  tab.classList.add('stirred'); Promise.allSettled($$('a svg *', tab).flatMap(part => part.getAnimations()).map(move => move.finished)).then(() => tab.classList.remove('stirred'));
}));

// The links at the foot of the page, as a block: as few rows as they fit in, shared out so that the rows are about as long as one
// another, and then the same room between the links of a row, so that each row begins and ends where the others do
{
  const nav = $('footer nav'), lay = () => {
    const kids = [...nav.children]; kids.forEach(k => { k.style.marginLeft = '0'; k.classList.remove('starred'); }); nav.style.width = '100%';
    const room = nav.clientWidth - 1, w = kids.map(k => parseFloat(getComputedStyle(k).width)), n = kids.length, GAP = innerWidth <= 760 ? 25 : 34; if (!(room > 0)) return;
    const sum = [0]; w.forEach(x => sum.push(sum.at(-1) + x)); const long = (i, j) => sum[j] - sum[i] + GAP * (j - i - 1);
    // The best way to share the first j links out over r rows: no row too long, and what is missing from them spread evenly
    const share = rows => {
      let best = [[0, []], ...Array(n).fill(null)];
      for (let r = 0; r < rows; r++) best = best.map((_, j) => { let top = null; for (let i = j - 1; i >= 0; i--) { const l = long(i, j); if (l > room && j - i > 1) break; if (!best[i]) continue; const cost = best[i][0] + (room - l) ** 2 * (j - i === 1 && n > 1 ? 4 : 1); if (!top || cost < top[0]) top = [cost, [...best[i][1], [i, j]]]; } return top; });
      if (!best[n]) return null; const list = best[n][1], wide = Math.max(...list.map(([i, j]) => long(i, j)));
      return { list, wide, loose: Math.max(...list.map(([i, j]) => j - i > 1 ? (wide - long(i, j)) / (j - i - 1) : wide - long(i, j))) };
    };
    let rows = 1, a = null; while (rows <= n && !(a = share(rows))) rows++; if (!a) return;
    const b = rows < n && share(rows + 1); if (b && a.loose > 16 && b.loose < a.loose * .6) a = b; // one row more, where that is far more even
    for (const [i, j] of a.list) { const gap = j - i > 1 ? GAP + (a.wide - long(i, j)) / (j - i - 1) : 0; for (let k = i + 1; k < j; k++) { kids[k].classList.add('starred'); kids[k].style.marginLeft = gap + 'px'; kids[k].style.setProperty('--gap-l', gap + 'px'); } }
    nav.style.width = a.wide + 1 + 'px';
  };
  lay(); document.fonts?.ready.then(lay); ['resize', 'dressed'].forEach(t => addEventListener(t, lay)); new MutationObserver(lay).observe(nav, { childList: true });
}
})();
