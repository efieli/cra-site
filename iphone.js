// Cra for iPhone. Every phone on the page works: the first answers a question, three can be pinched, flicked and cleaned of
// ads, and the last pins a page to a space on the Mac beside it.
const clampTo = (n, lo, hi) => Math.min(Math.max(n, lo), hi), pause = time => new Promise(go => setTimeout(go, calm ? 0 : time));
const inSight = (el, then, much = .5) => new IntersectionObserver(([entry], io) => { if (entry.isIntersecting) { io.disconnect(); then(); } }, { threshold: much }).observe(el);
const unit = phone => phone.getBoundingClientRect().width / 421;

// ---- A question, the reading, a page
(phone => {
  const ASKS = [
    { ask: 'how do you press flowers', pics: ['lilies', 'gerbera'], from: [['Pressed flower craft', 'en.wikipedia.org'], ['Herbarium', 'en.wikipedia.org'], ['Flower preservation', 'en.wikipedia.org']], title: 'How to Press Flowers',
      keys: [['🌤️', 'Pick them dry', 'Damp petals turn brown.'], ['📖', 'Add something heavy', 'Two sheets of paper inside your biggest book.'], ['⏳', 'Forget about them', 'Two to four weeks is about right.']], more: ['No time?', 'A warm iron without steam does it in minutes. Keep paper between it and the petals.'] },
    { ask: 'why did van gogh paint irises', pics: ['irises', 'blossom'], from: [['Irises', 'metmuseum.org'], ['Irises (painting)', 'en.wikipedia.org'], ['Vincent van Gogh', 'en.wikipedia.org']], title: 'Why Van Gogh Painted Irises',
      keys: [['💐', 'A farewell bouquet', 'He painted this one in May 1890, just before he left the asylum in Saint‑Rémy.'], ['🎨', 'For the colours', 'He wanted violet flowers against a pink wall.'], ['🫥', 'The pink got away', 'It faded. The wall looks almost white today.']], more: ['Where to see it', 'At The Met in New York. Bring no flowers, they have some.'] },
    { ask: 'what are black-eyed susans', pics: ['susans', 'daisies'], from: [['Rudbeckia hirta', 'en.wikipedia.org'], ['Rudbeckia', 'en.wikipedia.org'], ['Asteraceae', 'en.wikipedia.org']], title: 'Black‑Eyed Susans',
      keys: [['🌻', 'A sunflower’s cousin', 'Same family, smaller ego.'], ['🌎', 'North American', 'Prairies and roadsides are home.'], ['☀️', 'Easy to please', 'Sun, and not much else, all summer long.']], more: ['And who is Susan?', 'She’s in an old English ballad, saying goodbye to Sweet William.'] },
  ];
  const page = $('.i-scroll', phone), typed = $('.i-typed', phone), rows = $$('.i-row', phone), told = $('#told'), stack = $('.i-stack i+i img', phone);
  const glass = $('.i-row svg', phone).outerHTML, keys = Object.fromEntries($$('[data-key]', phone).map(key => [key.dataset.key, key]));
  let turn = 0;
  const show = view => { phone.dataset.view = view; $$('.i-view', phone).forEach(one => { one.inert = !one.classList.contains(`i-${view}`); }); };
  const write = ({ ask, pics, from, title, keys, more }) => {
    page.innerHTML = [`<div class="i-cap">${glass}${ask}</div>`, `<div class="i-pics">${pics.map(pic => `<img src="assets/iphone/${pic}.webp" alt="">`).join('')}</div>`, `<p class="i-read">Read ${from.length} web pages</p>`,
      `<div class="i-srcs">${from.map(([name, site]) => `<span>${name}<em>${site}</em></span>`).join('')}</div>`, `<h4>${title}</h4>`,
      ...keys.map(([mark, name, text]) => `<div class="i-key"><span>${mark}</span><p><b>${name}</b> — ${text}</p></div>`), `<h4>${more[0]}</h4>`, `<p>${more[1]}</p>`].join('');
    [...page.children].forEach((el, i) => el.style.setProperty('--i', i));
    page.scrollTop = 0;
    stack.src = `assets/iphone/${pics[0]}.webp`;
  };
  const type = async (text, mine) => {
    typed.textContent = '';
    for (const letter of text) {
      typed.textContent += letter;
      const key = keys[letter];
      key?.classList.add('hit');
      await pause(46 + Math.random() * 38);
      key?.classList.remove('hit');
      if (mine !== turn) return;
    }
  };
  const answer = async (i, slowly) => {
    const mine = ++turn, one = ASKS[i], had = phone.contains(document.activeElement);
    if (slowly) { await type(one.ask, mine); if (mine !== turn) return; await pause(350); if (mine !== turn) return; } else typed.textContent = one.ask;
    rows[i].classList.add('picked');
    await pause(320);
    rows[i].classList.remove('picked');
    if (mine !== turn) return;
    $('.i-asked', phone).textContent = one.ask;
    $('.i-sites', phone).innerHTML = one.from.map(([, site], n) => `<span style="--i:${n}">${site}</span>`).join('');
    told.textContent = 'Reading the web…';
    show('reading');
    await pause(2500);
    if (mine !== turn) return;
    write(one);
    show('answer');
    if (had && !slowly) page.focus({ preventScroll: true });
    told.textContent = `${one.title}. ${one.keys.map(([, name, text]) => `${name}: ${text}`).join(' ')}`;
  };
  rows.forEach((row, i) => row.addEventListener('click', () => answer(i)));
  $('button.i-plus', phone).addEventListener('click', () => { turn++; typed.textContent = ''; show('search'); if (phone.matches(':focus-within')) rows[0].focus({ preventScroll: true }); });
  if (calm) { write(ASKS[0]); show('answer'); return; }
  show('search');
  inSight(phone, () => setTimeout(() => { if (!turn) answer(0, true); }, 1300), .3);
})($('#ask'));

// ---- Pinch a page: two fingers, a trackpad, a drag towards its middle, or the button
(phone => {
  const button = $('[data-do=pinch]');
  let p = 0, from = 0, start = 0, one = null, rest = 0;
  const set = (to, ease) => { p = clampTo(to, 0, 1); phone.classList.toggle('easing', !!ease); phone.style.setProperty('--p', p); };
  const settle = open => { set(open, true); button.textContent = open ? 'Unfold it' : 'Pinch it for me'; };
  const toggle = () => settle(p > .5 ? 0 : 1);
  const spread = ({ touches: [a, b] }) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  phone.addEventListener('touchstart', e => { if (e.touches.length === 2) { e.preventDefault(); one = null; start = spread(e); from = p; } }, { passive: false });
  phone.addEventListener('touchmove', e => { if (e.touches.length === 2 && start) { e.preventDefault(); set(from + (1 - spread(e) / start) * 1.5); } }, { passive: false });
  phone.addEventListener('touchend', () => { if (start) { start = 0; settle(p > (from ? .75 : .25) ? 1 : 0); } });
  // A pinch on a trackpad reaches a page as a wheel with ctrl held
  phone.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); set(p + e.deltaY * .012); clearTimeout(rest); rest = setTimeout(() => settle(Math.round(p)), 160); }, { passive: false });
  const far = e => { const r = phone.getBoundingClientRect(); return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) / r.width; };
  phone.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button) { e.preventDefault(); one = { far: far(e), from: p, moved: false }; phone.setPointerCapture(e.pointerId); } });
  phone.addEventListener('pointermove', e => { if (!one) return; const by = one.far - far(e); if (Math.abs(by) > .03) one.moved = true; if (one.moved) set(one.from + by * 2); });
  phone.addEventListener('pointerup', () => { if (!one) return; const { moved, from } = one; one = null; if (moved) settle(p > (from ? .75 : .25) ? 1 : 0); else toggle(); });
  phone.addEventListener('pointercancel', () => { if (one) { one = null; settle(Math.round(p)); } });
  $('.i-by span', phone).addEventListener('pointerdown', e => { e.stopPropagation(); settle(0); });
  button.addEventListener('click', toggle);
  // One finger is enough for a tap. Safari's click doesn't say it came from one, so that is noted as it lands
  let finger = false;
  phone.addEventListener('pointerdown', e => { finger = e.pointerType === 'touch' && e.isPrimary && !e.target.closest('.i-by span'); }, true);
  phone.addEventListener('click', () => { if (finger) toggle(); finger = false; });
  // Shown once, by two fingertips
  const demo = async () => {
    if (calm || p) return;
    const u = unit(phone), [a, b] = $$('.i-tip', phone), go = (tip, x, y, to, up) => { tip.style.left = `${x * u}px`; tip.style.top = `${y * u}px`; return tip.animate([{ opacity: 0, transform: 'scale(1.5)' }, { opacity: 1, transform: 'none', offset: .25 }, { opacity: 1, transform: `translate(${to * u}px,${up * u}px)`, offset: .8 }, { opacity: 0, transform: `translate(${to * u}px,${up * u}px) scale(1.4)` }], { duration: 1300, easing: 'ease-in-out' }).finished; };
    go(a, 120, 640, 62, -130); go(b, 280, 300, -62, 130);
    await pause(620);
    if (!p && !one && !start) settle(1);
  };
  inSight(phone, () => setTimeout(demo, 900), .6);
})($('#pinch'));

// ---- The tabs: the row follows the finger sideways, a card goes up and away
(phone => {
  const box = $('.i-tabs', phone), all = $$('.i-tab', phone);
  let row = [...all], at = row.length - 1, to = at, v = 0, frame = 0, last = 0, hold = null, lifted = null, up = 0, awake = false;
  // The card in front is 83 points in; the older ones lie under it, to its left, and the newer ones wait on the right
  const place = d => d <= 0 ? 83 + d * 62 + Math.max(0, -d - 1) * 34 : 83 + d * 292;
  const draw = () => {
    const u = unit(phone);
    row.forEach((card, i) => {
      const d = i - at, y = card === lifted ? up : 0;
      card.style.transform = `translate(${place(d) * u}px,${y * u}px) scale(${1 - clampTo(-d, 0, 3) * .035})`;
      card.style.zIndex = i;
      card.firstElementChild.style.opacity = clampTo(1 - Math.abs(d) * 2.2, 0, 1);
    });
    phone.classList.toggle('empty', !row.length);
  };
  const tick = now => {
    let left = Math.min((now - last) / 1000, .05);
    last = now;
    for (; left > 0; left -= .008) { const dt = Math.min(left, .008); v += ((to - at) * 260 - v * 30) * dt; at += v * dt; }
    if (!hold && lifted) { up += (0 - up) * .25; if (Math.abs(up) < .5) lifted = null; }
    draw();
    frame = !hold && !lifted && Math.abs(to - at) < .001 && Math.abs(v) < .01 ? 0 : requestAnimationFrame(tick);
  };
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  const thrown = card => {
    const u = unit(phone), i = row.indexOf(card);
    if (i < 0) return;
    lifted = null;
    const x = place(i - at) * u;
    row.splice(i, 1);
    card.style.zIndex = 99;
    card.animate([{ transform: `translate(${x}px,${up * u}px)` }, { transform: `translate(${x}px,${-900 * u}px) rotate(${Math.random() * 10 - 5}deg)` }], { duration: calm ? 1 : 380, easing: 'cubic-bezier(.3,0,.7,.8)', fill: 'forwards' });
    up = 0;
    to = clampTo(Math.round(at) - (i <= Math.round(at) ? 1 : 0), 0, Math.max(0, row.length - 1));
    if (i <= at) at -= .55;
    button.textContent = row.length ? 'Throw one for me' : 'Bring them back';
    wake();
  };
  const back = () => { all.forEach(card => card.getAnimations().forEach(run => run.cancel())); row = [...all]; at = -1.2; to = row.length - 1; v = 0; button.textContent = 'Throw one for me'; wake(); };
  phone.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('button') || !row.length) return;
    const card = e.target.closest('.i-tab');
    hold = { id: e.pointerId, x: e.clientX, y: e.clientY, at, card, way: '', px: e.clientX, py: e.clientY, t: e.timeStamp, sx: 0, sy: 0 };
    if (e.pointerType === 'mouse') { e.preventDefault(); phone.setPointerCapture(e.pointerId); }
  });
  phone.addEventListener('pointermove', e => {
    if (!hold || e.pointerId !== hold.id) return;
    const u = unit(phone), dx = (e.clientX - hold.x) / u, dy = (e.clientY - hold.y) / u, dt = Math.max(1, e.timeStamp - hold.t);
    hold.sx = (e.clientX - hold.px) / u / dt; hold.sy = (e.clientY - hold.py) / u / dt; hold.px = e.clientX; hold.py = e.clientY; hold.t = e.timeStamp;
    if (!hold.way && Math.hypot(dx, dy) > 7) { hold.way = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; if (hold.way === 'y' && hold.card) { lifted = hold.card; } }
    if (hold.way === 'x') { to = at = clampTo(hold.at - dx / 210, -.35, row.length - .65); v = 0; }
    if (hold.way === 'y' && lifted) up = dy < 0 ? dy : dy * .25;
    draw();
  });
  const drop = e => {
    if (!hold || e.pointerId !== hold.id) return;
    const { way, card, sx, sy } = hold, i = row.indexOf(card);
    hold = null;
    if (way !== 'y') rouse(true);
    if (way === 'x') to = clampTo(Math.round(at - sx * .9), 0, row.length - 1);
    else if (way === 'y' && lifted && e.type === 'pointerup' && (up < -120 || up < -30 && sy < -.7)) return thrown(lifted);
    else if (!way && i >= 0) to = i;
    wake();
  };
  ['pointerup', 'pointercancel'].forEach(type => phone.addEventListener(type, drop));
  // On a touch screen the page scrolls over the cards until the row is tapped or swiped; from then on a finger that goes
  // up on a card takes the card with it
  let first = null;
  phone.addEventListener('touchstart', e => { first = awake && e.target.closest('.i-tab .i-card') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  phone.addEventListener('touchmove', e => { if (first && e.cancelable) e.preventDefault(); }, { passive: false });
  phone.style.touchAction = 'pan-y';
  const rouse = on => { awake = on; $$('.i-card', box).forEach(card => { card.style.touchAction = on ? 'none' : ''; }); };
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) rouse(false); }).observe(phone);
  const button = $('[data-do=flick]');
  button.addEventListener('click', () => { if (!row.length) return back(); at = to = Math.round(to); up = -20; thrown(row[to]); });
  $('.i-none button', phone).addEventListener('click', back);
  new ResizeObserver(draw).observe(phone);
  if (!calm) { at = to = 1; inSight(phone, () => setTimeout(() => { to = row.length - 1; wake(); }, 500), .5); }
  draw();
})($('#flick'));

// ---- The same page with its ads, and without
(phone => {
  const button = $('[data-do=ads]'), count = $('.i-blocked i', phone);
  let run = 0;
  const clean = async () => {
    const mine = ++run;
    phone.classList.remove('dirty');
    button.textContent = 'Show me what I’m missing';
    for (let n = calm ? 9 : 0; n <= 9; n++) { if (mine !== run) return; count.textContent = n; await pause(70); }
  };
  const dirty = () => { run++; phone.classList.add('dirty'); button.textContent = 'Make it stop'; };
  button.addEventListener('click', () => phone.classList.contains('dirty') ? clean() : dirty());
  phone.addEventListener('click', () => phone.classList.contains('dirty') && clean());
  if (calm) return;
  dirty();
  inSight(phone, () => setTimeout(() => phone.classList.contains('dirty') && clean(), 1700), .6);
})($('#ads'));

// ---- Pinned on the phone, there on the Mac
(phone => {
  const mac = $('#both .mv-win'), slot = $('.pinned-here', mac), dots = $$('.dot', mac), buttons = $$('[data-space]', phone);
  let now = -1, turn = 0;
  const pin = async (i, button) => {
    const mine = ++turn, off = i === now;
    now = off ? -1 : i;
    buttons.forEach((one, n) => one.setAttribute('aria-pressed', n === now));
    dots.forEach(dot => dot.classList.remove('has', 'got'));
    if (now !== 0) slot.classList.remove('in', 'lit');
    if (off) return;
    if (!calm) {
      const goal = (i ? dots[i] : $('.mv-side hr', mac)).getBoundingClientRect(), a = button.getBoundingClientRect(), card = document.createElement('div');
      card.className = 'courier';
      card.innerHTML = '<img src="assets/iphone/susans.webp" alt="">Black-eyed Susans';
      document.body.append(card);
      const x = a.left, y = a.top, tx = (i ? goal.left - 40 : goal.left), ty = goal.top - (i ? 6 : 34), high = Math.min(y, ty) - 90;
      const frames = Array.from({ length: 15 }, (_, n) => { const t = n / 14, r = 1 - t; return { transform: `translate(${r * r * x + 2 * r * t * (x + tx) / 2 + t * t * tx}px,${r * r * y + 2 * r * t * high + t * t * ty}px) rotate(${Math.sin(t * Math.PI) * -7}deg) scale(${1 - (i ? .6 : .25) * t})`, opacity: n === 14 ? 0 : 1 }; });
      await card.animate(frames, { duration: 850, easing: 'cubic-bezier(.45,.05,.35,1)' }).finished.catch(() => {});
      card.remove();
      if (mine !== turn) return;
    }
    if (i) dots[i].classList.add('got', 'has');
    else { slot.classList.add('in', 'lit'); setTimeout(() => slot.classList.remove('lit'), 1400); }
  };
  buttons.forEach((button, i) => button.addEventListener('click', () => pin(i, button)));
  if (calm) return pin(0);
  inSight(phone, () => setTimeout(() => { if (!turn) pin(0, buttons[0]); }, 1100), .7);
})($('#pin'));
