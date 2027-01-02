const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// A mouse let go outside the window never says so: it just comes back with no button down.
const letGo = e => e.pointerType === 'mouse' && !e.buttons;

// Clips always run at the speed the site gives them, whatever a browser extension that speeds up videos asks for.
// Those that work inside the page find a speed that cannot be set; those that work from outside have theirs undone at once.
// Their buttons are hidden in style.css. The site itself sets a speed with tempo(video, rate).
const tempo = (() => {
  const clip = HTMLMediaElement.prototype, own = ['defaultPlaybackRate', 'playbackRate'], native = own.map(name => Object.getOwnPropertyDescriptor(clip, name));
  if (!native.every(rate => rate?.set && rate.configurable)) return (video, rate) => own.forEach(name => { video[name] = rate; });
  const rates = new WeakMap(), undone = new WeakMap();
  const keep = video => native.forEach(({ get, set }) => { const rate = rates.get(video) || 1; if (Math.abs(get.call(video) - rate) > .001) set.call(video, rate); });
  own.forEach((name, i) => Object.defineProperty(clip, name, { ...native[i], set() {} }));
  const check = e => {
    const video = e.target;
    if (!(video instanceof HTMLMediaElement)) return;
    if (e.type === 'ratechange') e.stopImmediatePropagation();
    if (Math.abs(native[1].get.call(video) - (rates.get(video) || 1)) < .001) return;
    // An extension that insists is answered at once up to 250 times a second, and then more slowly, so the two never keep the browser busy
    const now = performance.now(), last = (undone.get(video) || []).filter(time => now - time < 1000);
    undone.set(video, [...last, now]);
    last.length < 250 ? keep(video) : setTimeout(keep, 200, video);
  };
  ['ratechange', 'loadedmetadata', 'play', 'playing'].forEach(type => addEventListener(type, check, true));
  return (video, rate) => { rates.set(video, rate); keep(video); };
})();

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
  // With a finger, what comes in from the edge of the screen has to be taken as it lands. The page then no longer scrolls or follows a link by
  // itself from there, so that is done here
  let touch = null;
  rail.addEventListener('touchstart', e => {
    touch = null;
    if (calm || e.touches.length > 1) return;
    const { clientX: x, clientY: y } = e.touches[0], edge = Math.min(x, innerWidth - x) < 32 && e.cancelable;
    touch = { x, y, last: y, edge, way: '' };
    if (edge) e.preventDefault();
  }, { passive: false });
  rail.addEventListener('touchmove', e => {
    if (!touch) return;
    const { clientX: x, clientY: y } = e.touches[0], far = [Math.abs(x - touch.x), Math.abs(y - touch.y)];
    if (!touch.way && Math.max(...far) > 4) touch.way = far[0] >= far[1] ? 'side' : 'down';
    if (e.cancelable && (touch.edge || touch.way === 'side')) e.preventDefault();
    if (touch.edge && touch.way === 'down') { scrollBy({ top: touch.last - y, behavior: 'instant' }); if (hold && !hold.on) { hold = null; rail.classList.replace('held', 'gliding'); glide(performance.now()); } }
    touch.last = y;
  }, { passive: false });
  rail.addEventListener('touchend', e => { if (touch?.edge && !touch.way) e.target.closest('a')?.click(); touch = null; });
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
// Let go of, a clip fades from the picture it was on to its beginning, and waits there
const melt = (video, film) => {
  const box = video.parentElement, start = film.start || 0;
  film.pause();
  $('.melt', box)?.remove();
  if (video.readyState < 2 || !box.offsetWidth) return film.seek(start);
  const last = document.createElement('canvas'), pen = last.getContext('2d'), { cam } = video, on = cam ? box : video;
  last.className = cam ? 'melt' : 'melt back';
  last.width = Math.round(on.offsetWidth * devicePixelRatio);
  last.height = Math.round(on.offsetHeight * devicePixelRatio);
  if (cam) cam.shoot(pen, last.width, last.height); else pen.drawImage(video, 0, 0, last.width, last.height);
  video.after(last);
  let gone = false;
  const go = () => {
    if (gone) return;
    gone = true;
    last.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => last.remove();
  };
  // The beginning is there before what covers it goes
  video.addEventListener('seeked', go, { once: true });
  setTimeout(go, 600);
  film.seek(start);
};
// Clips: each one plays while it is on screen, and has a button to hold it still. With reduced motion they keep the
// player's own controls and wait to be started.
const hovers = matchMedia('(hover: hover) and (pointer: fine)').matches;
// While a clip is held to be seen closer (peek.js), the finger moves the clip and not the page
let zoomed = false;
const pointer = [-1, -1];
['pointermove', 'pointerdown', 'pointerup'].forEach(type => addEventListener(type, e => { pointer[0] = e.clientX; pointer[1] = e.clientY; }, { passive: true, capture: true }));
const steady = root => $$('.clip', root).forEach(clip => {
  // Extensions for video speed, Cra's own among them, leave alone what is called a preview: no button, no keys
  clip.classList.add('preview');
  clip.addEventListener('touchmove', e => zoomed && e.cancelable && e.preventDefault(), { passive: false });
});
const clips = root => steady(root) || calm || $$('.clip video', root).forEach(video => {
  const button = document.createElement('button');
  let held = false, seen = false, resting = false;
  camera(video, true);
  const film = reel(video);
  // With a mouse, a clip plays while the pointer is over its part of the page. Without one, while it is on screen.
  // One opened on purpose, in a Peek or a split, plays at once.
  const zone = hovers && !video.closest('.peek,.pane') && (video.closest('.show,figure') || video.closest('section'));
  const update = () => {
    if (seen && !held) film.play();
    else if (zone && !held && film.time() > (film.start || 0) + .1) melt(video, film);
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
