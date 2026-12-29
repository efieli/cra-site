const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// A mouse let go outside the window never says so: it just comes back with no button down.
const letGo = e => e.pointerType === 'mouse' && !e.buttons;

// Scrolling is smooth only once the page is in: before that, Safari loses its place on a reload or on a link to a part of the page
const smooth = () => setTimeout(() => document.documentElement.classList.add('settled'), 300);
document.readyState === 'complete' ? smooth() : addEventListener('load', smooth);

// Header: scalloped edge once the page moves, plus the small-screen menu.
// Back at the top it waits a little longer than on the way down, so it never hesitates between the two.
const onScroll = () => document.body.classList.toggle('scrolled', scrollY > (document.body.classList.contains('scrolled') ? 8 : 20));
addEventListener('scroll', onScroll, { passive: true });

const menu = $('.menu');
const links = $('#links');
const setMenu = open => {
  // The panel, its wavy edge and the page below travel this far, together
  document.body.style.setProperty('--drop', `${open ? links.scrollHeight : 0}px`);
  menu.closest('.top').classList.toggle('opened', open);
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
};
menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
links.addEventListener('click', e => {
  const open = links.classList.contains('open'), hash = e.target.closest('a')?.hash, spot = hash && $(hash);
  setMenu(false);
  // The page is on its way back up: aim for where the section will be.
  if (!open || !spot) return;
  e.preventDefault();
  history.pushState(null, '', hash);
  scrollTo({ top: spot.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle($('#main')).marginTop) - 80 });
});
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

// From one page to the next, the menu carries on from where it was: as the page opens it is still as the last one left it
// (the script under the header sees to that), and once that has been painted it goes to its place on this one.
const settle = () => {
  document.body.classList.remove('arriving');
  setMenu(false);
  // Bound for a section further down, the page is about to jump there: the menu waits for it
  const spot = document.getElementById(location.hash.slice(1));
  if (spot?.getBoundingClientRect().top > 200) setTimeout(onScroll, 500); else onScroll();
};
if (document.body.classList.contains('arriving')) requestAnimationFrame(() => requestAnimationFrame(settle)); else onScroll();
addEventListener('pagehide', () => {
  try { sessionStorage.menu = JSON.stringify([document.body.classList.contains('scrolled'), menu.offsetParent ? links.offsetHeight : 0]); } catch {}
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
  rail.addEventListener('wheel', e => { if (calm || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); shift(-e.deltaX); }, { passive: false });
}

// Changes a title letter by letter: the old ones go one by one in no order, and the new ones come the same way.
// Gives back a function that takes the next text; place(spell) can do something of its own as the lines change over.
const scramble = (say, place = spell => spell()) => {
  let frame = 0;

  // Every letter keeps its place in the line while it is hidden, so nothing moves as they come and go
  const spell = (text, hidden) => say.replaceChildren(...[...text].map(letter => {
    const el = document.createElement('span');
    el.textContent = letter;
    if (hidden) el.style.visibility = 'hidden';
    return el;
  }));
  const shuffle = list => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };
  const scatter = (letters, visibility, time, then) => {
    let start = 0, done = 0;
    shuffle(letters);
    const step = t => {
      start ||= t;
      const upTo = Math.min((t - start) / time, 1) * letters.length;
      while (done < upTo) letters[done++].style.visibility = visibility;
      frame = done < letters.length ? requestAnimationFrame(step) : 0;
      if (!frame) then();
    };
    frame = requestAnimationFrame(step);
  };
  return text => {
    if (calm) { say.textContent = text; return; }
    cancelAnimationFrame(frame);
    if (!say.children.length) spell(say.textContent);
    scatter([...say.children].filter(el => !el.style.visibility), 'hidden', 380, () => {
      place(() => spell(text, true));
      scatter([...say.children], '', 620, () => { say.textContent = text; });
    });
  };
};

// "Arc users" swaps the headline for another of their quotes, round and round. Each one is on the page below, with its source.
(button => {
  const say = $('h1 .say'), marks = $$('h1 .q'), heard = $('.heard');
  if (!button || !say) return;
  const quotes = [
    say.textContent,
    'Cra feels like Arc, but better!',
    'Cra is definitely the best Arc clone. I’ve tried them all.',
    'It’s the closest thing to Arc out there.',
    'I’ve tried over a dozen Arc-like browsers, and Cra is the best.',
    'Cra is the only one that has Little Arc figured out.',
  ];
  let now = 0;

  // The quotation marks glide from where they are to the ends of the new quote
  const swap = scramble(say, spell => {
    const spots = () => marks.map(mark => { const { left, top } = mark.getBoundingClientRect(); return [left, top]; });
    const from = spots();
    marks.forEach(mark => mark.getAnimations().forEach(a => a.cancel()));
    spell();
    spots().forEach(([x, y], i) => marks[i].animate(
      [{ transform: `translate(${from[i][0] - x}px,${from[i][1] - y}px)` }, { transform: 'none' }],
      { duration: 700, easing: 'cubic-bezier(.65,0,.2,1)' }));
  });

  button.addEventListener('click', () => {
    const text = quotes[now = (now + 1) % quotes.length];
    heard.textContent = text;
    swap(text);
  });
})($('.byline button'));

// A sticker with `art` on it, drawn in 160 by 130, and the paper it is printed on behind it: four shades from the fold out.
// It is an oval, unless `form` gives the path of another outline and points along it.
let stickers = 0;
const sticker = (art, words, tilt, paper, kind = '', form) => {
  const n = ++stickers, all = more => form ? `<path d="${form.path}" fill-rule="evenodd" ${more}/>` : `<ellipse cx="80" cy="65" rx="77.75" ry="61.75" ${more}/>`;
  return `<svg class="${kind} peels" viewBox="0 0 160 130" role="img" aria-label="${words}" data-tilt="${tilt}"${form ? ` data-rim="${form.rim.join(' ')}"` : ''}>
    <defs><clipPath id="kept${n}s"><rect x="-400" y="-300" width="400" height="600" transform="translate(300 65)"/></clipPath>
      <linearGradient id="back${n}s" gradientUnits="userSpaceOnUse">${paper.map((color, i) => `<stop offset="${[0, .25, .55, 1][i]}" stop-color="${color}"/>`).join('')}</linearGradient></defs>
    <g transform="rotate(${tilt} 80 65)"><g clip-path="url(#kept${n}s)">${art}</g>
      <g class="flap" style="display:none"><g clip-path="url(#kept${n}s)">${all(`class="back" fill="url(#back${n}s)"`)}</g></g>${all('class="grip"')}</g></svg>`;
};
// The oval seals are stickers too: the edge nearest the pointer lifts and follows it, but these stay where they are stuck.
const peel = root => calm || $$('.peels', root).forEach(svg => {
  const kept = $('clipPath rect', svg), shade = $('linearGradient', svg), flap = $('.flap', svg), back = $('.back', flap), grip = $('.grip', svg);
  const lean = svg.dataset.tilt * Math.PI / 180, rim = svg.dataset.rim?.split(' ').map(p => p.split(',').map(Number));
  // A corner that never quite stuck: which way it is, and how much of it stays up
  const loose = svg.dataset.loose?.split(' ').map(Number);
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
    const box = svg.getBoundingClientRect(), unit = 160 / box.width;
    const px = (e.clientX - box.left) * unit - 80, py = (e.clientY - box.top) * unit - 65, len = Math.hypot(px, py);
    const way = len > 6 ? [(px * Math.cos(lean) + py * Math.sin(lean)) / len, (py * Math.cos(lean) - px * Math.sin(lean)) / len] : aim;
    lift(way, Math.min(Math.max((reach(way) - len) / 2, 14), 32));
  };
  grip.addEventListener('pointerenter', hover);
  grip.addEventListener('pointermove', hover);
  ['pointerleave', 'pointercancel'].forEach(type => grip.addEventListener(type, () => loose ? lift(loose.slice(0, 2), loose[2]) : lift(aim, 0)));
  if (loose) lift(loose.slice(0, 2), loose[2]);
});
peel(document);
// A sticker comes as a roll, lands on its left edge and is unrolled onto the page, sticking as it goes. The roll is paper wound
// round a cylinder: seen from above, each strip of it shows the back of the paper that lies that far along, as wide as the
// sticker is there.
const unroll = svg => new Promise(done => {
  const kept = $('clipPath rect', svg), flat = kept.getAttribute('transform'), shade = $('linearGradient', svg), rim = svg.dataset.rim.split(' ').map(p => p.split(',').map(Number));
  const lean = -.16, dx = Math.cos(lean), dy = Math.sin(lean), turn = lean * 180 / Math.PI;
  const local = rim.map(([x, y]) => [(x - 80) * dx + (y - 65) * dy, (y - 65) * dx - (x - 80) * dy]);
  const near = Math.min(...local.map(p => p[0])), far = Math.max(...local.map(p => p[0]));
  const across = at => {
    let lo = 1e9, hi = -1e9;
    local.forEach(([a, p], i) => { const [b, q] = local[(i + 1) % local.length]; if ((a - at) * (b - at) <= 0 && a !== b) { const y = p + (q - p) * (at - a) / (b - a); lo = Math.min(lo, y); hi = Math.max(hi, y); } });
    return hi < lo ? null : [lo, hi];
  };
  const NS = 'http://www.w3.org/2000/svg', roll = document.createElementNS(NS, 'g'), id = `${shade.id}r`;
  const colors = $$('stop', shade).map(stop => stop.getAttribute('stop-color'));
  roll.setAttribute('class', 'roll');
  roll.setAttribute('transform', `translate(80 65) rotate(${turn})`);
  roll.innerHTML = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse">${[[0, colors[0]], [.16, colors[3]], [.42, '#fff'], [.6, colors[1]], [.86, colors[3]], [1, colors[0]]].map(([at, color]) => `<stop offset="${at}" stop-color="${color}"/>`).join('')}</linearGradient><linearGradient id="${id}d" gradientUnits="userSpaceOnUse">${[[0, .5], [.2, .2], [.4, 0], [.55, .03], [.8, .25], [1, .55]].map(([at, much]) => `<stop offset="${at}" stop-color="#17163f" stop-opacity="${much}"/>`).join('')}</linearGradient><path fill="url(#${id})"/><path fill="url(#${id}d)"/>`;
  const [wash, dusk, tube, over] = roll.children;
  $('.flap', svg).before(roll);
  const lay = at => {
    const left = Math.max(far - at, 0), r = Math.min(4 + 6.5 * Math.sqrt(left / (far - near)), left / 4.2), up = [], down = [];
    kept.setAttribute('transform', `translate(${80 + dx * at} ${65 + dy * at}) rotate(${turn})`);
    for (let i = -14; i <= 14; i++) {
      const k = Math.sin(i / 14 * Math.PI / 2);
      let lo = 1e9, hi = -1e9;
      // The outer turn, and those under it where they are wider
      for (let s = r * (Math.PI - Math.asin(k)), n = 0; s < left && n < 4; s += 2 * Math.PI * r, n++) { const w = across(at + s); if (w) { lo = Math.min(lo, w[0]); hi = Math.max(hi, w[1]); } if (r < .5) break; }
      if (hi > lo) { up.push(`${(at + r * k).toFixed(2)} ${lo.toFixed(2)}`); down.unshift(`${(at + r * k).toFixed(2)} ${hi.toFixed(2)}`); }
    }
    [tube, over].forEach(path => path.setAttribute('d', up.length > 1 ? `M${up.concat(down).join('L')}Z` : ''));
    [wash, dusk].forEach(light => { light.setAttribute('x1', at - r); light.setAttribute('x2', at + r); });
  };
  // Not a steady hand: it stops half way, goes back a little and finishes
  const HAND = [[0, 0], [.4, .47], [.5, .45], [.86, .96], [1, 1]], LAND = 340, LONG = 1500;
  const along = t => { const i = Math.max(1, HAND.findIndex(([at]) => at >= t)), [a, p] = HAND[i - 1], [b, q] = HAND[i], u = (t - a) / (b - a); return p + (q - p) * u * u * (3 - 2 * u); };
  lay(near + .5);
  svg.classList.remove('waiting');
  svg.classList.add('rolling');
  svg.animate([{ transform: 'translate(-26px,-46px) rotate(-16deg) scale(1.5)', opacity: 0 }, { opacity: 1, offset: .4 }, { transform: 'none' }], { duration: LAND, easing: 'cubic-bezier(.5,0,.8,.6)' });
  const start = performance.now();
  const step = now => {
    const t = Math.min(1, Math.max(0, now - start - LAND) / LONG);
    lay(near + .5 + (far - near - .5) * along(t));
    if (t < 1) return requestAnimationFrame(step);
    roll.remove();
    kept.setAttribute('transform', flat);
    svg.classList.remove('rolling');
    // Patted down: most of the air goes out
    svg.animate([{ transform: 'none' }, { transform: 'scale(.965)' }, { transform: 'scale(1.012)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
    $('.air', svg)?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, delay: 60, easing: 'ease-out', fill: 'forwards' });
    done();
  };
  requestAnimationFrame(step);
});

// The wavy arrows. The wave runs along the shaft from the head to the tail, a turn every 1.25 s, and lies down over the
// last 30px so that the head stays still, as on the old arc.net.
const RIPPLE = { wave: 22.7, high: 3.1, turn: 1250, calm: 30 };
const rippling = (way, long) => {
  const at = { down: (s, c) => [10 + c, s + 1], up: (s, c) => [10 + c, long + 1 - s], over: (s, c) => [s + 1, 10 + c] }[way];
  const line = points => 'M' + points.map(([s, c]) => at(s, c).map(n => n.toFixed(2)).join(' ')).join('L');
  const steps = Math.ceil(long / 1.5), box = way === 'over' ? [long + 3, 20] : [20, long + 3];
  return {
    box, head: line([[long - 7.9, -7.9], [long, 0], [long - 7.9, 7.9]]),
    shaft: now => line(Array.from({ length: steps + 1 }, (_, i) => {
      const s = long * i / steps;
      return [s, RIPPLE.high * Math.min(1, (long - s) / RIPPLE.calm) * Math.cos(2 * Math.PI * (now / RIPPLE.turn + s / RIPPLE.wave))];
    })),
  };
};
const arrow = (way, long) => {
  const { box, head, shaft } = rippling(way, long);
  return `<svg class="ripple ${way}" data-ripple="${way} ${long}" width="${box[0]}" height="${box[1]}" viewBox="0 0 ${box.join(' ')}" aria-hidden="true"><path pathLength="1" d="${shaft(0)}"/><path pathLength="1" d="${head}"/></svg>`;
};
const ripple = root => calm || $$('[data-ripple]', root).forEach(svg => {
  const [way, long] = svg.dataset.ripple.split(' '), { shaft } = rippling(way, +long), line = $('path', svg);
  let frame = 0;
  const tick = now => { line.setAttribute('d', shaft(now)); frame = svg.isConnected ? requestAnimationFrame(tick) : 0; };
  // It only moves while it can be seen
  new IntersectionObserver(([entry]) => { cancelAnimationFrame(frame); frame = entry.isIntersecting ? requestAnimationFrame(tick) : 0; }).observe(svg);
});
ripple(document);

// The C in the footer kicks its ball, start to finish, at each click
$('.fmark')?.addEventListener('click', () => $('.fmark cra-kick').play());

// A clip with a camera (zoom.js, zooms-data.js) goes in on what happens, on a painting. The others play as they are.
const planOf = video => !calm && window.Zoom && ZOOMS.find(clip => clip.src === video?.getAttribute('src'));
const camera = (video, later) => {
  const plan = planOf(video), box = video.parentElement;
  // The large clips of a page are clear as they are, and stay so when opened on their own
  if (box.matches('main .stage>.clip,main [data-clip=news]')) box.dataset.plain = '';
  if (!plan) return null;
  if ('plain' in box.dataset) {
    // It can still be cut, or go faster or slower
    if (plan.from || plan.to < plan.dur || (plan.rate || 1) !== 1) video.pace = Zoom.attach(video, { ...plan, hold: 0 }, later, true);
    return null;
  }
  box.classList.add('filmed');
  return video.cam = Zoom.attach(video, plan, later);
};
const reel = video => video.cam || video.pace || {
  play: () => video.play().catch(() => {}), pause: () => video.pause(), time: () => video.currentTime, seek: t => { video.currentTime = t; },
};
// Let go of, a clip runs back to its beginning, fast at first and slow at the end, and the camera with it. A video cannot
// play backwards, so small pictures of it are kept as it plays, ninety at most, and are gone once it is back.
const rewinder = (video, film) => {
  const kept = [], cover = document.createElement('canvas'), pen = cover.getContext('2d');
  let rate = 0, frame = 0, wait = 0;
  cover.className = 'back';
  const keep = (of = video) => {
    if (of.readyState < 2) return;
    rate ||= Math.min(10, 90 / of.duration);
    const at = Math.round(of.currentTime * rate);
    if (at in kept) return;
    const small = kept[at] = document.createElement('canvas');
    small.width = 640;
    small.height = Math.round(640 * of.videoHeight / of.videoWidth);
    small.getContext('2d').drawImage(of, 0, 0, small.width, small.height);
  };
  const watch = () => {
    if (!video.paused) keep();
    wait = video.paused ? 0 : requestAnimationFrame(watch);
  };
  video.addEventListener('play', () => { wait ||= requestAnimationFrame(watch); });
  // Seen large, the pictures of the way back come from the large one
  const along = big => {
    let on = 0;
    const look = () => { if (!big.paused) keep(big); on = big.paused || !big.isConnected ? 0 : requestAnimationFrame(look); };
    big.addEventListener('play', () => { on ||= requestAnimationFrame(look); });
  };
  // The video itself is there, on the same picture, before what covers it goes
  const uncover = () => {
    const off = () => { if (!frame) cover.remove(); };
    if (!video.seeking) return off();
    video.addEventListener('seeked', off, { once: true });
    setTimeout(off, 600);
  };
  const show = t => {
    let at = Math.round(t * rate);
    while (at > 0 && !(at in kept)) at--;
    const small = kept[at] || kept.find(Boolean);
    if (cover.width !== small.width || cover.height !== small.height) { cover.width = small.width; cover.height = small.height; }
    pen.drawImage(small, 0, 0);
    film.wind?.(t);
    cover.style.cssText = video.style.cssText;
  };
  return {
    along,
    // Taken up again on the way back, it goes on from there
    stop() {
      if (!frame) return;
      cancelAnimationFrame(frame);
      frame = 0;
      film.wind?.(null);
      film.seek(this.at);
      uncover();
    },
    run() {
      const from = film.time(), start = film.start || 0, long = Math.min(1300, 500 + (from - start) * 110), born = performance.now();
      film.pause();
      keep();
      if (!kept.some(Boolean)) return film.seek(0);
      this.at = from;
      show(from);
      video.after(cover);
      video.currentTime = start;
      const tick = now => {
        const left = 1 - Math.min(1, Math.max(0, now - born) / long);
        this.at = start + (from - start) * left ** 3;
        // Opened on its own meanwhile, it is the large one that counts
        if (left > 0 && this.at > start + .01 && !video.parentElement.matches('.away')) { show(this.at); frame = requestAnimationFrame(tick); return; }
        this.at = start;
        this.stop();
        kept.length = 0;
      };
      frame = requestAnimationFrame(tick);
    },
  };
};
// Clips: each one plays while it is on screen, and has a button to hold it still. With reduced motion they keep the
// player's own controls and wait to be started.
const hovers = matchMedia('(hover: hover) and (pointer: fine)').matches;
// While a clip is held to be seen closer (peek.js), the finger moves the clip and not the page
let zoomed = false;
const pointer = [-1, -1];
['pointermove', 'pointerdown', 'pointerup'].forEach(type => addEventListener(type, e => { pointer[0] = e.clientX; pointer[1] = e.clientY; }, { passive: true, capture: true }));
const steady = root => $$('.clip', root).forEach(clip => clip.addEventListener('touchmove', e => zoomed && e.cancelable && e.preventDefault(), { passive: false }));
const clips = root => steady(root) || calm || $$('.clip video', root).forEach(video => {
  const button = document.createElement('button');
  let held = false, seen = false, resting = false;
  camera(video, true);
  const film = reel(video);
  // With a mouse, a clip plays while the pointer is over its part of the page. Without one, while it is on screen.
  // One opened on purpose, in a Peek or a split, plays at once.
  const zone = hovers && !video.closest('.peek,.pane') && (video.closest('.show,figure') || video.closest('section'));
  const back = zone ? rewinder(video, film) : null;
  const update = () => {
    back?.stop();
    if (seen && !held) film.play();
    else if (back && !held && film.time() > (film.start || 0) + .1) back.run();
    else film.pause();
    button.classList.toggle('paused', held);
    button.setAttribute('aria-label', held ? 'Play clip' : 'Pause clip');
    button.innerHTML = `<svg viewBox="0 0 14 14" aria-hidden="true"><path fill="currentColor" d="${held ? 'M3 1l10 6-10 6z' : 'M2 1h3.500v12H2zM8.500 1H12v12H8.500z'}"/></svg>`;
  };
  button.type = 'button';
  button.className = 'hold';
  button.addEventListener('click', () => { held = !held; update(); });
  video.controls = false;
  video.after(button);
  update();
  // Fetched a little before it comes into view, or at once if it was opened on purpose
  const fetched = () => { video.preload = 'auto'; film.near?.(); };
  if (video.closest('.peek,.pane')) fetched();
  else new IntersectionObserver(([entry], io) => {
    if (!entry.isIntersecting) return;
    io.disconnect();
    fetched();
  }, { rootMargin: '600px' }).observe(video);
  const see = on => { seen = on; update(); };
  if (zone) {
    zone.addEventListener('pointerenter', () => resting || see(true));
    zone.addEventListener('pointerleave', () => { resting = false; see(false); });
    // Closed after being seen large, it goes back to its beginning and stays there until the pointer comes to it again
    video.rest = () => { resting = zone.contains(document.elementFromPoint(...pointer)); see(false); };
    video.along = back.along;
    zone.addEventListener('focusin', e => e.target.matches(':focus-visible') && see(true));
    zone.addEventListener('focusout', () => see(!resting && zone.matches(':hover')));
  } else new IntersectionObserver(([entry]) => see(entry.isIntersecting), { threshold: .25 }).observe(video.parentElement);
});
clips(document);

// Stickers: the edge nearest the cursor lifts and follows it. Drag one off and stick it anywhere on the page, again and
// again: each time its glue is weaker, until it lets go and flutters down like paper. A click peels it off at once.
// Click the glue where it began and it goes back, good as new.
if (!calm) $$('.signs svg').forEach((svg, i) => {
  // It comes down on what its place names, if that is below it, or on the footer
  const ground = $(svg.closest('.signs').dataset.ground || 'footer');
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
  const pad = make('circle', { cx: 20, cy: 20, r: 24, class: 'pad' }, smudge('glue first'));

  const sticker = make('g', { class: 'sticker' }, svg);
  const front = make('g', { 'clip-path': `url(#kept${i})` }, sticker);
  make('path', { ...outline, 'stroke-width': 10.5, class: 'edge' }, front);
  front.append(...art);
  const flap = make('g', { class: 'flap' }, sticker);
  const back = make('path', { ...outline, fill: `url(#back${i})`, stroke: `url(#back${i})` },
    make('g', { 'clip-path': `url(#kept${i})` }, flap));
  const grip = make('circle', { cx: 20, cy: 20, r: 24, class: 'grip' }, sticker);

  const depth = spring(210, 20), x = spring(700, 44), y = spring(700, 44), tilt = spring(160, 15), lift = spring(260, 22), flat = spring(60, 13, 1);
  const springs = [depth, x, y, tilt, lift, flat];
  let dir = [.7071, .7071], aim = dir, grab = null, frame = 0, last = 0, timer = 0, fate = 0;
  // Where it's stuck (nowhere while it's loose), how often it has been stuck again, and its flight once the glue is gone
  const HOME = { x: 0, y: 0, tilt: 0, light: false };
  let base = HOME, uses = 0, air = null, inView = true;

  const reach = ([dx, dy]) => Math.max(...points.map(([px, py]) => px * dx + py * dy)) + 3.6;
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
    return (Math.max(...points.map(([px, py]) => px * Math.sin(a) + py * Math.cos(a))) + 5.25) * size * flat.at;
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
    springs.forEach(s => (s.to = s === flat ? 1 : 0));
    box.classList.remove('off', 'loose');
    $$('.glue:not(.first)', under).forEach(mark => { mark.style.opacity = 0; setTimeout(() => mark.remove(), 600); });
    wake();
  };
  // It holds three more times. The fourth it only seems to; after that it doesn't stick at all.
  const stick = () => {
    uses++;
    const [px, py] = [x.to, y.to], home = svg.getBoundingClientRect(), size = home.width / 44;
    const behind = document.elementsFromPoint(home.left + (px + 22) * size, home.top + (py + 22) * size).find(el => !el.closest('.signs'));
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

// Themes: Cra's theme editor over a real window. The sums (the P3 colour wheel, the Oklab gradient, the third colour
// laid from the top down, the grain) are the ones in Cra's own SpaceColorWheel, SpaceGradient and NoiseTexture.
(stage => {
  if (!stage) return;
  const win = $('.win', stage), paint = $('.paint', stage), grain = $('i', paint);
  const clamp = (n, lo = 0, hi = 1) => Math.min(Math.max(n, lo), hi);
  const wrap = d => ((d % 360) + 360) % 360;

  // Colour
  const parse = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const toHex = rgb => '#' + rgb.map(v => Math.round(clamp(v) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
  const css = rgb => `rgb(${rgb.map(v => (clamp(v) * 255).toFixed(1)).join(' ')})`;
  const lin = v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
  const enc = v => (v = Math.max(v, 0), v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055);
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const luminance = ([r, g, b]) => .2126 * r + .7152 * g + .0722 * b;
  // On Dark a colour keeps its hue but gives up light until white text reads on it.
  const DEEP = .11;
  const deepen = rgb => { const l = rgb.map(lin), y = luminance(l); return y > DEEP ? l.map(v => enc(v * DEEP / y)) : rgb; };
  const toHSB = ([r, g, b]) => {
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    const h = !d ? 0 : max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: wrap(h * 60), s: max ? d / max : 0, b: max };
  };
  const padHSB = hex => {
    const [r, g, b] = parse(hex).map(lin);
    return toHSB([.8224621 * r + .177538 * g, .0331941 * r + .9668058 * g, .0170827 * r + .0723974 * g + .9105199 * b].map(enc));
  };
  const padHex = ({ h, s, b: v }) => {
    const [r, g, b] = [5, 3, 1].map(n => { const k = (n + wrap(h) / 60) % 6; return v - v * clamp(s) * clamp(Math.min(k, 4 - k)); }).map(lin);
    return toHex([1.2249401 * r - .2249404 * g, -.0420569 * r + 1.0420571 * g, -.0196376 * r - .0786361 * g + 1.0982735 * b].map(enc));
  };
  const oklab = rgb => {
    const [r, g, b] = rgb.map(lin);
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
  };
  const fromOklab = ([L, a, b]) => {
    const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(enc);
  };

  // The wheel: the first colour's place sets the others'
  const RIM = 178;
  const offsets = (wheel, n) => (wheel === 'near' ? [0, 40, -40] : n > 2 ? [0, 150, 210] : [0, 180]).slice(0, n);
  const isGrey = hex => toHSB(parse(hex)).s < .01;
  const around = (p, n, wheel) => offsets(wheel, n).map(o => padHex({ ...p, h: p.h + o }));
  const place = () => (pad.held && padHex(pad.held) === pad.key[0] ? pad.held : padHSB(pad.key[0]));
  const knobSpots = () => {
    if (pad.held && pad.key[0] === padHex(pad.held)) return offsets(pad.wheel, pad.key.length).map(o => [pad.held.h + o, (1 - pad.held.s) * RIM]);
    return pad.key.map(hex => { const p = padHSB(hex); return [p.h, isGrey(hex) ? 0 : (1 - p.s) * RIM]; });
  };

  const brand = '#F2EAE4 #F29BBB #A6729D #F25E6B #FF8558 #F8D558 #34E895 #6CBAD9 #666789'.split(' ');
  const seconds = '#EFF1E3 #EFB19B #A6727F #EAAF5A #F0E941 #A4F454 #38E5E7 #7F7EDC #7F6589'.split(' ');
  const thirds = '#F3E4E7 #EE9BEA #8A73A1 #F25EC3 #FF5597 #FF7567 #7BE762 #5CD8B8 #607D88'.split(' ');
  const pages = [
    brand.map(c => [c]), brand.map((c, i) => [c, seconds[i], thirds[i]]),
    ...['#FEFBFA #FFE9F3 #F1D1EC #FFCBD1 #FFE0D3 #FFF9E5 #DEFDEB #DCF3FC #C5C6E5', '#4E3A5A #693558 #8F4042 #B16D40 #D7B35D #CDCCA4 #7AA982 #226149 #26456B',
      '#FFFFFF #E6E6E6 #CCCCCC #B2B2B2 #808080 #666666 #333333 #1A1A1A #000000'].map(row => row.split(' ').map(c => [c])),
  ];

  // Grain: Cra's four textures, 96 points square at 2x
  const N = 192;
  const tile = pixel => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = N;
    const ctx = canvas.getContext('2d'), data = ctx.createImageData(N, N);
    for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) { data.data[i] = data.data[i + 1] = data.data[i + 2] = clamp(pixel(x, y)) * 255; data.data[i + 3] = 255; }
    ctx.putImageData(data, 0, 0);
    return `url(${canvas.toDataURL()})`;
  };
  const rand = (lo = 0, hi = 1) => lo + Math.random() * (hi - lo);
  const at = (field, x, y) => field[((y + N) % N) * N + (x + N) % N];
  const makers = {
    grain() {
      const raw = Array.from({ length: N * N }, () => (rand() + rand()) / 2);
      return tile((x, y) => .86 * at(raw, x, y) + .035 * (at(raw, x + 1, y) + at(raw, x - 1, y) + at(raw, x, y + 1) + at(raw, x, y - 1)));
    },
    sand() {
      const speck = () => (rand() < .68 ? rand(.78, 1) : rand(.25, .6)), field = Array(N * N);
      const blot = (x, y, size) => { const v = speck(); for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) field[((y + j) % N) * N + (x + i) % N] = v; };
      for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x += 2) blot(x, y, 2);
      for (let n = 0; n < N * N / 40; n++) blot(Math.floor(rand(0, N)), Math.floor(rand(0, N)), 3);
      return tile((x, y) => at(field, x, y));
    },
    denim() {
      const threads = Array.from({ length: N }, () => rand(-.02, .02));
      return tile((x, y) => ((x - y + N) % 6 < 4 ? .9 : .74) + threads[(x + y) % N] + rand(-.05, .05));
    },
    tweed() {
      const layer = cells => {
        const grid = Array.from({ length: cells * cells }, () => rand(-1, 1)), g = (i, j) => grid[(j % cells) * cells + i % cells], ease = t => t * t * (3 - 2 * t);
        return (x, y) => {
          const fx = x * cells / N, fy = y * cells / N, i = Math.floor(fx), j = Math.floor(fy), sx = ease(fx - i);
          const top = g(i, j) + (g(i + 1, j) - g(i, j)) * sx, low = g(i, j + 1) + (g(i + 1, j + 1) - g(i, j + 1)) * sx;
          return top + (low - top) * ease(fy - j);
        };
      };
      const broad = layer(12), small = layer(48);
      return tile((x, y) => .76 + .07 * broad(x, y) + .06 * small(x, y) + rand(-.05, .05));
    },
  };
  const made = {}, texture = name => (made[name] ??= makers[name]());
  const textures = ['grain', 'sand', 'denim', 'tweed'];
  const strength = { grain: [.09, .062], sand: [.11, .12], denim: [.13, .14], tweed: [.09, .1] };
  const faceScale = { grain: .5, sand: 1, denim: 2, tweed: 1 };

  // The theme, drawn
  const system = matchMedia('(prefers-color-scheme: dark)');
  const pad = { key: ['#FBABBC', '#F6CAAA', '#FBABEB'], wheel: 'near', held: null, intensity: .934, noise: .3, texture: 'grain', mode: 'light' };
  let page = 1;

  // What is on show: three colours and their places on the wheel, and how much of the third one is in. Between two
  // themes it is a blend: colours cross in Oklab, knobs travel round the wheel the short way.
  const settled = () => {
    const key = pad.key.map(parse), spots = knobSpots(), fill = list => [0, 1, 2].map(i => list[i] ?? list[0]);
    return { colours: fill(key), spots: fill(spots), third: key.length > 2 ? 1 : 0, count: key.length };
  };
  const blend = (a, b, t) => ({
    colours: a.colours.map((c, i) => fromOklab(mix(oklab(c), oklab(b.colours[i]), t))),
    spots: a.spots.map(([h, r], i) => {
      const [h2, r2] = b.spots[i], from = r < 1 ? h2 : h, to = r2 < 1 ? from : h2;
      return [from + (wrap(to - from + 180) - 180) * t, r + (r2 - r) * t];
    }),
    third: a.third + (b.third - a.third) * t,
    lean: (a.lean ?? 0) + ((b.lean ?? 0) - (a.lean ?? 0)) * t,
    count: Math.max(a.count, b.count),
  });
  let trip = null;
  const look = () => {
    if (!trip && show && fade > 0) return fade < 1 ? { ...blend(settled(), live(), fade), live: true } : live();
    if (!trip) return settled();
    const t = clamp((performance.now() - trip.start) / trip.ms);
    return blend(trip.from, trip.to, (1 - Math.cos(Math.PI * t)) / 2);
  };

  const layers = (night, now) => {
    const empty = !now.count;
    const colours = empty ? (night ? ['#2C273B', '#32263A'] : ['#DBDBF3', '#F4E7E7']).map(parse) : now.colours;
    const solid = empty ? 1 : .19 + .55 * pad.intensity;
    // What shows through a see-through theme: Cra's light or dark material over a middling desktop.
    const under = Array(3).fill((night ? 85 : 238) / 255);
    const from = oklab(colours[0]), to = oklab(colours[1] ?? colours[0]);
    const shade = night ? deepen : rgb => rgb;
    const stops = Array.from({ length: 9 }, (_, i) => shade(mix(under, fromOklab(mix(from, to, i / 8)), solid)));
    const base = stops.map((rgb, i) => `${css(rgb)} ${i * 9.5}%`);
    const out = [`linear-gradient(${135 + 45 * (now.lean ?? 0)}deg, ${base})`];
    if (!empty && now.third) {
      const rgb = shade(colours[2]).map(v => Math.round(clamp(v) * 255));
      out.unshift(`linear-gradient(${Array.from({ length: 9 }, (_, i) => {
        const r = .92 * (i / 8) ** .7;
        return `rgb(${rgb.join(' ')} / ${(now.third * solid * r / (1 - r + solid * r)).toFixed(4)})`;
      })})`);
    }
    return { image: out.join(','), inky: night || (!now.live && luminance(stops[0]) < .46) };
  };

  // The editor
  const svg = (size, inner) => `<svg width="${size}" height="${size}" viewBox="0 0 20 20" aria-hidden="true">${inner}</svg>`;
  const star = (x, y, w, h) => `<path class="star" fill="currentColor" d="M${x} ${y - h}Q${x + w * .13} ${y - h * .13} ${x + w} ${y}Q${x + w * .13} ${y + h * .13} ${x} ${y + h}Q${x - w * .13} ${y + h * .13} ${x - w} ${y}Q${x - w * .13} ${y - h * .13} ${x} ${y - h}z"/>`;
  const line = d => svg(18, `<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`);
  const rays = Array.from({ length: 8 }, (_, i) => `<path d="M10 1.4v2.2" transform="rotate(${i * 45} 10 10)" style="transform-box:view-box;transform-origin:0 0" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>`).join('');
  const glyphs = {
    auto: ['Match the system', svg(18, '<g></g>' + star(8, 12.4, 6.4, 6.4) + star(15.4, 6.4, 3.3, 3.3) + star(10.6, 2.4, 2.1, 2.1))],
    light: ['Light', svg(17, `<g class="spin"><circle cx="10" cy="10" r="8.6" fill="none"/><circle cx="10" cy="10" r="4" fill="currentColor"/>${rays}</g>`)],
    dark: ['Dark', svg(18, '<path fill="currentColor" d="M8.6 3.2a7.2 7.2 0 1 0 8.6 9.4A7.6 7.6 0 0 1 8.6 3.2z"/>' + star(15.6, 7.4, 3, 3) + star(12, 2.8, 1.9, 1.9))],
  };
  const ed = document.createElement('div');
  ed.className = 'ed';
  ed.setAttribute('role', 'group');
  ed.setAttribute('aria-label', 'Theme editor');
  ed.innerHTML = `
    <div class="pad"><span class="tip">Tap to pick a color for this space</span>
      <div class="modes">${Object.entries(glyphs).map(([id, [name, icon]]) => `<button type="button" data-mode="${id}" aria-label="${name}">${icon}</button>`).join('')}</div>
      <div class="count"><button type="button" class="less" aria-label="Remove a color">${line('M4 10h12')}</button><button type="button" class="plus" aria-label="Add a color">${line('M4 10h12M10 4v12')}</button></div>
    </div>
    <div class="swatches"><button type="button" class="turn" data-by="-1" aria-label="Previous colors">${line('M12 4.500 6.500 10l5.500 5.500')}</button>
      <div class="reel"><div class="row">${pages.map((row, p) => row.map((key, i) => `<button type="button" class="sw" data-at="${p},${i}" aria-label="${key.join(', ')}" style="background:linear-gradient(135deg,${key.length > 1 ? key : [key, key]})"></button>`).join('')).join('')}</div></div>
      <button type="button" class="turn" data-by="1" aria-label="More colors">${line('M8 4.500 13.500 10 8 15.500')}</button></div>
    <svg class="wave" viewBox="0 0 224 50" role="slider" tabindex="0" aria-label="Intensity" aria-valuemin="0" aria-valuemax="100"><defs><clipPath id="lit"><rect y="-10" height="70"/></clipPath></defs>
      <rect y="17.5" width="224" height="15" rx="7.5" fill="currentColor" opacity=".1"/><g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path class="faint"/><path class="lit" clip-path="url(#lit)"/></g><rect class="thumb" fill="#fff" filter="drop-shadow(0 1px 1.5px #0003)"/></svg>
    <div class="dial" role="slider" tabindex="0" aria-label="Grain" aria-valuemin="0" aria-valuemax="100"><div class="face"><i></i></div><svg viewBox="0 0 70 70">${Array.from({ length: 20 }, (_, i) => `<circle cx="35" cy="3" r="2.500" fill="currentColor" transform="rotate(${i * 18} 35 35)"/>`).join('')}<rect class="hand" x="31" y="-5" width="8" height="16" rx="4" fill="#fff" filter="drop-shadow(0 1px 1px #0003)"/></svg></div>`;
  stage.append(ed);
  const board = $('.pad', ed), wave = $('.wave', ed), dial = $('.dial', ed), row = $('.row', ed), plus = $('.plus', ed), less = $('.less', ed);
  const knobs = [2, 1, 0].map(i => {
    const el = document.createElement('div');
    el.className = i ? 'knob' : 'knob main';
    el.dataset.i = i;
    if (!i) { el.tabIndex = 0; el.setAttribute('role', 'slider'); el.setAttribute('aria-label', 'Color. Arrow keys change its hue and strength'); }
    board.append(el);
    return el;
  }).reverse();

  const isNight = () => (pad.mode === 'auto' ? system.matches : pad.mode === 'dark');
  const paintColours = () => {
    const night = isNight(), now = look(), theme = layers(night, now), noise = now.count ? pad.noise : 0, side = theme.inky ? 1 : 0;
    paint.style.background = theme.image;
    stage.classList.toggle('inky', theme.inky);
    grain.style.opacity = noise * strength[pad.texture][side];
    grain.style.mixBlendMode = !side ? 'multiply' : pad.texture === 'grain' ? 'hard-light' : 'screen';
    // The card: the theme, faint, over the page blurred behind it.
    const veil = night ? 'rgb(84 84 85 / .8)' : 'rgb(235 233 225 / .77)';
    ed.style.background = `linear-gradient(${veil},${veil}),${theme.image}`;
    knobs.forEach((el, i) => {
      el.style.display = i < now.count ? '' : 'none';
      if (i >= now.count) return;
      const [h, r] = now.spots[i], a = h * Math.PI / 180;
      el.style.left = `${170 + r * Math.cos(a)}px`;
      el.style.top = `${170 + r * Math.sin(a)}px`;
      el.style.background = css(now.colours[i]);
    });
  };
  const render = () => {
    const night = isNight(), on = pad.key.length > 0, noise = on ? pad.noise : 0;
    grain.style.display = noise ? '' : 'none';
    grain.style.backgroundImage = texture(pad.texture);
    ed.classList.toggle('night', night);
    paintColours();
    if (on) { knobs[0].setAttribute('aria-valuenow', Math.round(wrap(knobSpots()[0][0]))); knobs[0].setAttribute('aria-valuetext', pad.key[0]); }
    $('.tip', ed).style.display = on ? 'none' : '';
    $$('[data-mode]', ed).forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === pad.mode));
    less.disabled = !on;
    plus.disabled = !on || pad.key.length > 2 || isGrey(pad.key[0]);

    row.style.translate = `${-265.5 * page}px`;
    $$('.sw', row).forEach(b => (b.tabIndex = b.dataset.at[0] == page ? 0 : -1));
    $$('.turn', ed).forEach(b => (b.disabled = !pages[page + +b.dataset.by]));

    const v = pad.intensity, x = 10.5 + 203 * v;
    let d = '';
    for (let px = 0; px <= 203; px++) d += `${px ? 'L' : 'M'}${px + 10.5} ${(25 - (on ? 14.25 * v : 7) * Math.sin(px / 203 * Math.PI * 14)).toFixed(2)}`;
    const [faint, lit, thumb] = ['.faint', '.lit', '.thumb'].map(s => $(s, wave));
    faint.setAttribute('d', d); lit.setAttribute('d', d);
    faint.setAttribute('opacity', night ? .25 : .12); lit.setAttribute('opacity', night ? .75 : .36);
    $('#lit rect', wave).setAttribute('width', x);
    lit.style.display = thumb.style.display = on ? '' : 'none';
    const grow = wave.matches('.held, :hover') ? 1.1 : 1, w = (11.5 + 14 * v) * grow, h = (40.5 + 12.7 * v) * grow;
    for (const [k, n] of Object.entries({ x: x - w / 2, y: 25 - h / 2, width: w, height: h, rx: w / 2 })) thumb.setAttribute(k, n);
    wave.setAttribute('aria-valuenow', Math.round(v * 100));

    $$('circle', dial).forEach((c, i) => c.setAttribute('opacity', noise && i / 20 <= noise + .001 ? .55 : .18));
    const hand = $('.hand', dial), face = $('.face i', dial);
    hand.setAttribute('transform', `rotate(${pad.noise * 360} 35 35)`);
    hand.style.display = on ? '' : 'none';
    face.style.display = noise ? '' : 'none';
    face.parentElement.style.backgroundColor = noise ? '#0000001f' : '';
    face.style.background = `${texture(pad.texture)} 0 0/${96 * faceScale[pad.texture]}px`;
    face.style.opacity = .15 + .6 * noise;
    dial.setAttribute('aria-valuenow', Math.round(pad.noise * 100));
    dial.setAttribute('aria-valuetext', `${Math.round(pad.noise * 100)}%, ${pad.texture}`);
    [wave, dial].forEach(el => { el.classList.toggle('off', !on); el.setAttribute('aria-disabled', !on); });
  };
  let queued = 0;
  const change = patch => { if (patch?.key) { stop(); trip = null; } Object.assign(pad, patch); queued ||= requestAnimationFrame(() => { queued = 0; render(); }); };

  // From the theme on show to another one
  const goTo = (patch, ms) => {
    const from = look();
    show = false;
    Object.assign(pad, patch);
    trip = calm || !from.count ? null : { from, to: settled(), start: performance.now(), ms };
    render();
    const mine = trip, step = () => {
      if (!mine || trip !== mine) return;
      if (performance.now() - mine.start >= mine.ms) trip = null;
      paintColours();
      if (trip) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // Left alone, the colours never rest: the loop from the old arc.net, timed off a recording of it. Every three seconds
  // the knobs shoot once and a half round the wheel while the window runs through the rainbow, then drift half way back
  // as it goes round again slowly. Touching the colours ends the show.
  const LOOP = 3000;
  const topHues = [356, 399, 459, 512, 563, 636, 731, 764, 784, 807, 832, 848, 857, 866, 872, 892, 912, 925, 937, 956, 977, 989, 997, 1007, 1020, 1032, 1046, 1057, 1065, 1072];
  const lowHues = [320, 360, 416, 478, 551, 623, 694, 739, 759, 769, 778, 789, 801, 819, 847, 871, 889, 900, 910, 923, 939, 955, 963, 973, 982, 992, 1005, 1018, 1029, 1038];
  const hueAt = (list, p) => {
    const f = p * 30 - .5, i = Math.floor(f), t = f - i, h = n => list[(n + 30) % 30] + 720 * Math.floor(n / 30);
    const [a, b, c, d] = [h(i - 1), h(i), h(i + 1), h(i + 2)];
    return b + t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))) / 2;
  };
  const curve = (x1, y1, x2, y2) => x => {
    let lo = 0, hi = 1, m = x;
    const at = (a, b) => 3 * m * (1 - m) * ((1 - m) * a + m * b) + m ** 3;
    for (let n = 0; n < 16; n++) { if (at(x1, x2) < x) lo = m; else hi = m; m = (lo + hi) / 2; }
    return at(y1, y2);
  };
  const rush = curve(.33, 0, .18, .92), drift = curve(.82, -.08, .67, 1.06), TURN = .452;
  const hsb = (h, sat, v) => [5, 3, 1].map(n => { const k = (n + wrap(h) / 60) % 6; return v - v * sat * clamp(Math.min(k, 4 - k)); });
  let show = !calm, inView = false, phase = .6, fade = -1.4, last = 0, running = false;
  const live = () => {
    const way = 21.5 + (phase < TURN ? 540 * rush(phase / TURN) : 540 - 180 * drift((phase - TURN) / (1 - TURN)));
    const top = hsb(hueAt(topHues, phase), .48, .99), low = hsb(hueAt(lowHues, phase), .6, .87);
    const spots = [0, 50, -50].map(o => {
      const a = (way + o) * Math.PI / 180, x = 93 * Math.cos(a) - 4, y = 93 * Math.sin(a) + 18;
      return [Math.atan2(y, x) * 180 / Math.PI, Math.hypot(x, y)];
    });
    return { colours: [top, low, top], spots, third: 0, lean: 1, count: 3, live: true };
  };
  const run = now => {
    running = show && inView;
    if (!running) return;
    const dt = Math.min(now - last, 50);
    last = now;
    // Held by the pointer, it waits
    if (!board.classList.contains('drag')) { phase = (phase + dt / LOOP) % 1; fade = Math.min(fade + dt / 500, 1); paintColours(); }
    requestAnimationFrame(run);
  };
  const play = () => { if (running || !show || !inView) return; running = true; last = performance.now(); requestAnimationFrame(run); };
  const stop = () => {
    if (!show) return;
    if (fade > 0) Object.assign(pad, { key: look().colours.map(toHex), held: null });
    show = false;
  };

  // Pointers, in the editor's own points whatever its size on screen
  const spot = (e, el, size) => { const b = el.getBoundingClientRect(), k = size / b.width; return [(e.clientX - b.left) * k, (e.clientY - b.top) * k]; };
  const hold = (el, { start, move, end }) => {
    let id = null;
    const finish = e => { if (e.pointerId === id) { id = null; end?.(e); } };
    el.addEventListener('pointerdown', e => {
      if (e.button || (id !== null && id !== e.pointerId) || start(e) === false) return;
      id = e.pointerId;
      el.setPointerCapture(id);
    });
    el.addEventListener('pointermove', e => e.pointerId === id && (letGo(e) ? finish(e) : move(e)));
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => el.addEventListener(type, finish));
  };

  ed.addEventListener('dragstart', e => e.preventDefault());

  const steer = (i, h, s) => {
    const p = pad.key.length ? place() : { b: .95 }, n = Math.max(pad.key.length, 1);
    const b = pad.key.length && isGrey(pad.key[0]) ? Math.max(p.b, .2) : p.b;
    const held = { h: h - offsets(pad.wheel, n)[i], s: clamp(s, .1), b };
    change({ held, key: around(held, n, pad.wheel) });
  };
  const steerTo = (i, [x, y]) => steer(i, Math.atan2(y - 170, x - 170) * 180 / Math.PI, 1 - Math.hypot(x - 170, y - 170) / RIM);
  let grab = null;
  hold(board, {
    start(e) {
      if (e.target.closest('button, input')) return false;
      const knob = e.target.closest('.knob');
      grab = { i: knob ? +knob.dataset.i : 0, from: spot(e, board, 340), moved: false, onKnob: !!knob };
      if (e.pointerType !== 'touch') e.preventDefault();
      // A finger on the bare pad may be about to scroll: its tap counts when it lifts.
      if (!knob && e.pointerType !== 'touch') { grab.moved = true; steerTo(0, grab.from); }
      board.classList.add('drag');
      knobs[grab.i].classList.add('held');
    },
    move(e) {
      const p = spot(e, board, 340);
      if (!grab.moved && Math.hypot(p[0] - grab.from[0], p[1] - grab.from[1]) < 3) return;
      grab.moved = true;
      steerTo(grab.i, p);
    },
    end(e) {
      if (e.type === 'pointerup' && !grab.moved && !grab.onKnob) steerTo(0, spot(e, board, 340));
      board.classList.remove('drag');
      knobs.forEach(k => k.classList.remove('held'));
    },
  });
  knobs[0].addEventListener('keydown', e => {
    const step = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, .04], ArrowDown: [0, -.04] }[e.key];
    if (!step || !pad.key.length) return;
    e.preventDefault();
    const p = place();
    steer(0, p.h + step[0], p.s + step[1]);
  });

  const slide = e => change({ intensity: clamp((spot(e, wave, 224)[0] - 10.5) / 203) });
  hold(wave, {
    start(e) { wave.classList.add('held'); slide(e); },
    move: slide,
    end() { wave.classList.remove('held'); change(); },
  });
  ['pointerenter', 'pointerleave'].forEach(type => wave.addEventListener(type, () => change()));

  let onFace = false;
  const turn = e => {
    if (onFace) return;
    const [x, y] = spot(e, dial, 70), a = wrap(Math.atan2(y - 35, x - 35) * 180 / Math.PI + 90);
    change({ noise: Math.round(a / 18) / 20 });
  };
  const nextTexture = () => {
    if (!pad.noise) return change({ noise: .8, texture: 'grain' });
    const i = textures.indexOf(pad.texture);
    change(i === 3 ? { noise: 0 } : { texture: textures[i + 1] });
  };
  const inFace = e => { const [x, y] = spot(e, dial, 70); return Math.hypot(x - 35, y - 35) <= 20.5; };
  hold(dial, {
    start(e) { onFace = inFace(e); turn(e); },
    move: turn,
    end(e) { if (onFace && e.type === 'pointerup' && inFace(e)) nextTexture(); },
  });
  const keys = (el, prop, step) => el.addEventListener('keydown', e => {
    const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (by && pad.key.length) { e.preventDefault(); change({ [prop]: Math.round(clamp(pad[prop] + by * step) * 100) / 100 }); }
  });
  keys(wave, 'intensity', .05);
  keys(dial, 'noise', .05);
  dial.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && pad.key.length) { e.preventDefault(); nextTexture(); } });
  [...knobs, wave, dial].forEach(el => el.addEventListener('touchmove', e => e.cancelable && el !== wave && e.preventDefault(), { passive: false }));

  $$('[data-mode]', ed).forEach(b => b.addEventListener('click', () => change({ mode: b.dataset.mode })));
  row.addEventListener('click', e => {
    const b = e.target.closest('.sw');
    if (!b) return;
    const [p, i] = b.dataset.at.split(',');
    goTo({ key: [...pages[p][i]], wheel: p === '1' ? 'near' : 'across', held: null }, 500);
  });
  $$('.turn', ed).forEach(b => b.addEventListener('click', () => { page = clamp(page + +b.dataset.by, 0, pages.length - 1); change(); }));
  plus.addEventListener('click', () => {
    stop();
    const wheel = pad.key.length === 1 ? 'across' : pad.wheel;
    change({ wheel, key: [pad.key[0], ...around(place(), pad.key.length + 1, wheel).slice(1)] });
  });
  less.addEventListener('click', () => {
    stop();
    change({ key: pad.key.length < 2 ? [] : [pad.key[0], ...around(place(), pad.key.length - 1, pad.wheel).slice(1)] });
  });
  system.addEventListener('change', () => change());

  // On a phone the card takes --pop of the width it has (set in style.css)
  const fit = () => {
    const across = stage.clientWidth, wide = matchMedia('(min-width: 641px)').matches;
    const k = wide ? across / 1400 : across * (parseFloat(getComputedStyle(stage).getPropertyValue('--pop')) || .7651) / 355;
    stage.style.setProperty('--k', k);
    stage.style.setProperty('--e', wide ? Math.max(k, .7) : k);
  };
  new ResizeObserver(fit).observe(stage);

  render();
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    play();
  }, { threshold: .3 }).observe(stage);
  // Add ?ajustar to the address to set the phone crops by hand.
  if (location.search === '?ajustar') import('./ajustar.js').then(tool => tool.default());
  // It opens as in Cra, springing out from the sidebar.
  if (!calm) {
    ed.classList.add('wait');
    new IntersectionObserver(([entry], io) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      ed.classList.add('pop');
      ed.classList.remove('wait');
      setTimeout(() => ed.classList.remove('pop'), 700);
    }, { threshold: .3 }).observe(stage);
  }
})($('.tryit'));

// The icons: as the pointer comes over a block its icon moves, once, and gets to the end of it even if the pointer has left
const stir = e => {
  const over = e.target.closest?.('.show,.more-card,.chip,.things li');
  if (!over || calm || over.classList.contains('stirred') || over.contains(e.relatedTarget)) return;
  over.classList.add('stirred');
  Promise.allSettled($$('.ico svg *', over).flatMap(part => part.getAnimations()).map(move => move.finished)).then(() => over.classList.remove('stirred'));
};
['pointerover', 'focusin'].forEach(type => document.addEventListener(type, stir));

// The little things, and the questions, open and close at the pace of their length, and turn back midway if asked to
const folding = new WeakMap();
document.addEventListener('click', e => {
  const fold = e.target.closest?.('.groups summary')?.parentElement;
  if (!fold || calm) return;
  e.preventDefault();
  const was = folding.get(fold), from = fold.offsetHeight, opening = !fold.open || fold.classList.contains('closing');
  was?.cancel();
  fold.open = true;
  fold.classList.toggle('closing', !opening);
  const edge = fold.offsetHeight - fold.clientHeight, to = opening ? fold.offsetHeight : $('summary', fold).offsetHeight + edge;
  const time = Math.min(620, 300 + Math.abs(to - from) * .7), set = { duration: time, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'both' };
  const run = fold.animate([{ height: `${from}px` }, { height: `${to}px` }], set);
  folding.set(fold, run);
  run.onfinish = () => {
    if (!opening) { fold.open = false; fold.classList.remove('closing'); }
    run.cancel();
    folding.delete(fold);
  };
});
