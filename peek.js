// Peek, as Cra opens one, for any page of this site: a card over the page, the clip in it on its own, and the way from one to the next.
// Peek and Split View work here as they do in Cra. Sizes, springs and times are the app's own, from PeekLayout.swift,
// SplitPaneLayout.swift and PeekControlLook.swift in github.com/crabrowser/cra.
const spring = (response, damping) => t => {
  const w = 2 * Math.PI / response, wd = w * Math.sqrt(1 - damping * damping);
  return t <= 0 ? 0 : 1 - Math.exp(-damping * w * t) * (Math.cos(wd * t) + damping * w / wd * Math.sin(wd * t));
};
const curve = (x1, y1, x2, y2) => u => {
  if (u <= 0 || u >= 1) return Math.min(Math.max(u, 0), 1);
  const at = (t, a, b) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  let lo = 0, hi = 1, t = u;
  for (let i = 0; i < 24; i++) { t = (lo + hi) / 2; if (at(t, x1, x2) < u) lo = t; else hi = t; }
  return at(t, y1, y2);
};
const openSpring = spring(.245, .865), backSpring = spring(.225, .895), closeCurve = curve(.16, 1, .3, 1), easeOut = curve(0, 0, .58, 1);
const root = document.documentElement;

const svg = path => `<svg viewBox="0 0 16 16" aria-hidden="true">${path}</svg>`;
const SPLIT = '<rect x="1.500" y="3" width="13" height="10" rx="1.800"/><path d="M8 3v10"/>', CROSS = '<path d="M3.500 3.500l9 9M12.500 3.500l-9 9"/>';
const BACK = svg('<path d="M13.500 8h-11M7 3.500L2.500 8 7 12.500"/>'), FORTH = svg('<path d="M2.500 8h11M9 3.500L13.500 8 9 12.500"/>');
const RELOAD = svg('<path d="M13 8a5 5 0 1 1-1.500-3.600M11.800 1.800v2.900H8.900"/>');
const CHAIN = svg('<path d="M6.800 9.200a2.600 2.600 0 0 0 3.700 0l2.300-2.300a2.600 2.600 0 0 0-3.700-3.700l-.9.900M9.200 6.800a2.600 2.600 0 0 0-3.700 0L3.200 9.100a2.600 2.600 0 0 0 3.700 3.700l.9-.9"/>');
const bar = (address, right, middle = '') => `<div class="peek-bar"><button type="button" data-go="-1" aria-label="Back" disabled>${BACK}</button><button type="button" data-go="1" aria-label="Forward" disabled>${FORTH}</button>${middle}
  <div class="addr">${CHAIN}<span>${address}</span></div><div class="right">${right}</div></div>`;

// The clip takes its own shape, whatever it is, and plays
// In a Peek the sticker comes off and goes wherever it is dropped. It leaves the clip, which would cut it, for the page around it.
const loose = box => {
  const page = box.closest('.peek-page') || $('.peek-page', box), sticker = $('.badge', box);
  if (!sticker) return;
  const grip = $('.grip', sticker);
  let hold = null;
  const move = e => {
    const r = page.getBoundingClientRect(), { w, h } = hold;
    const x = Math.min(Math.max(e.clientX - r.left - hold.x, -w * .15), r.width - w * .85);
    const y = Math.min(Math.max(e.clientY - r.top - hold.y, -h * .15), r.height - h * .85) + page.scrollTop;
    Object.assign(sticker.style, { left: `${x / r.width * 100}%`, top: `${Math.min(y, hold.floor - h)}px`, right: 'auto' });
  };
  grip.addEventListener('pointerdown', e => {
    if (e.button) return;
    e.preventDefault();
    const s = sticker.getBoundingClientRect();
    hold = { x: e.clientX - s.left, y: e.clientY - s.top, w: s.width, h: s.height, floor: page.scrollHeight };
    if (sticker.parentElement !== page) page.append(sticker);
    move(e);
    grip.setPointerCapture(e.pointerId);
    sticker.classList.add('held');
  });
  grip.addEventListener('pointermove', e => hold && move(e));
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => grip.addEventListener(type, () => { hold = null; sticker.classList.remove('held'); }));
};
const wake = (box, tall) => {
  const clip = $('.peek-frame .clip', box);
  if (!clip) return;
  const media = $('video,img', clip), frame = clip.parentElement, plan = planOf(media);
  // With a painting, the whole of the blue is the painting, as the desktop of a computer, and the window of Cra lies on it
  if (plan) {
    frame.parentElement.classList.add('desk', ...(plan.bg.tone === 'dark' ? ['dusk'] : []));
    frame.parentElement.style.setProperty('--tall', `${tall}vh`);
  }
  const shape = (w, h) => { clip.style.aspectRatio = `${w}/${h}`; if (!plan) frame.style.width = `min(100%,${tall * w / h}vh)`; };
  shape(...clip.style.aspectRatio.split('/').map(Number));
  media.addEventListener(media.tagName === 'VIDEO' ? 'loadedmetadata' : 'load', () =>
    shape(media.videoWidth || media.naturalWidth, media.videoHeight || media.naturalHeight), { once: true });
  peel(box);
  loose(box);
  clips(box);
};
// The browser's own way back, a mouse's back button too, undoes what was opened, one step at a time, and its way forward does it
// again. Each step says how. What is closed on the page itself takes its steps out of the browser's list with `drop`.
const Trail = (() => {
  const steps = [];
  let at = 0, dropping = 0, owed = [];
  if (history.state?.trail) history.replaceState(null, '');
  const note = n => history.pushState({ trail: n }, '');
  const settle = () => { clearTimeout(dropping); dropping = 0; owed.forEach(note); owed = []; };
  addEventListener('popstate', e => {
    if (dropping) return settle();
    const to = e.state?.trail || 0;
    if (to > at && !steps[to - 1]) return;
    while (at > to) steps[--at]?.undo();
    while (at < to) steps[at++].redo();
  });
  return {
    push(step) {
      steps.length = at;
      steps.push(step);
      at++;
      if (dropping) owed.push(at); else note(at);
    },
    drop(n) {
      if (!n) return;
      at -= n;
      const late = Math.min(n, owed.length);
      owed.length -= late;
      if (n === late) return;
      history.go(late - n);
      dropping = setTimeout(settle, 700);
    },
  };
})();

// One finger pulling something up or down until it closes. `grab(event)` says whether it can be pulled at all, and then which
// way (1 down, -1 up); `parts()` are what moves with the finger, and `let_go()` closes it from where it is.
const pull = (box, { grab, parts, let_go, moved }) => {
  let hold = null;
  const put = (y, back) => parts().forEach(el => {
    el.style.transition = back ? 'transform .3s cubic-bezier(.2,.9,.3,1)' : '';
    el.style.transform = y ? `translateY(${y}px)` : back ? 'translateY(0px)' : '';
  });
  box.addEventListener('touchstart', e => {
    if (hold?.on) { put(0, true); moved?.(0); }
    const can = e.touches.length === 1 && !zoomed && grab(e), { clientX: x, clientY: y } = e.touches[0];
    hold = can ? { can, x, y, on: false, dy: 0, last: y, at: e.timeStamp, speed: 0 } : null;
  }, { passive: true });
  box.addEventListener('touchmove', e => {
    if (!hold || zoomed) return;
    const { clientX: x, clientY: y } = e.touches[0], dx = x - hold.x, dy = y - hold.y;
    if (!hold.on) {
      if (!dx && !dy) return;
      // The first move decides whose finger it is: the page's own scroll, or this
      if (!e.cancelable || Math.abs(dx) > Math.abs(dy) || !hold.can(Math.sign(dy))) { hold = null; return; }
      hold.on = true;
    }
    e.preventDefault();
    const time = e.timeStamp - hold.at;
    if (time > 0) { hold.speed = .6 * (y - hold.last) / time + .4 * hold.speed; hold.last = y; hold.at = e.timeStamp; }
    hold.dy = dy;
    // It gives a little less the further it goes
    const far = Math.sign(dy) * 420 * (1 - Math.exp(-Math.abs(dy) / 420));
    put(far);
    moved?.(far);
  }, { passive: false });
  ['touchend', 'touchcancel'].forEach(type => box.addEventListener(type, e => {
    const was = hold;
    hold = null;
    if (!was?.on) return;
    const far = Math.abs(was.dy), fast = e.timeStamp - was.at < 80 && was.speed * Math.sign(was.dy) > .5;
    if (type === 'touchend' && (far > 120 || far > 36 && fast)) return let_go();
    put(0, true);
    moved?.(0);
  }));
};

// Peek: the card grows out of what you clicked, on Cra's spring, and closes by zooming
// out, whole, to the middle of it. The page behind fades to 30 %
// and draws back 9px on every side.
// `page(id)` is what it shows, `order()` the ones before and after it, `address(id)` its address;
// `ready(page, id)` can bring the page to life, and `split(id, from)`, if there is one, gives it a Split View button.
const makePeek = ({ page, order, address, ready, split }) => {
  const peek = document.createElement('dialog');
  peek.className = 'peek';
  peek.setAttribute('aria-labelledby', 'peek-name');
  document.body.append(peek);
  let from = null, closing = false, veiling = null, deep = 0; // how many steps back lead out of it

  // How far back the page behind is, from 0 to 1
  let far = 0, scrub = null;
  const look = p => {
    const w = innerWidth, h = innerHeight, below = document.body.offsetHeight - scrollY - h;
    return {
      opacity: 1 - .7 * p, transformOrigin: `${w / 2}px ${scrollY + h / 2}px`,
      transform: calm ? 'none' : `scale(${1 - 18 / w * p},${1 - 18 / h * p})`, clipPath: `inset(${scrollY}px 0 ${Math.max(0, below)}px round ${Math.max(0, 10 * p)}px)`,
    };
  };
  // As a finger pulls the card away the page behind comes back with it, as far as the finger has gone; let go, and it leaves again
  const thin = y => {
    if (y) {
      if (!scrub) { scrub = document.body.animate([look(1), look(0)], { duration: 1000, fill: 'both' }); scrub.pause(); veiling?.cancel(); }
      far = 1 - Math.min(Math.abs(y) / 260, .92);
      scrub.currentTime = (1 - far) * 1000;
    } else if (scrub) {
      veiling = document.body.animate([look(far), look(1)], { duration: 300, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'forwards' });
      scrub.cancel();
      scrub = null;
      far = 1;
    }
  };
  const veil = on => {
    const go = on ? backSpring : openSpring;
    veiling?.cancel();
    scrub?.cancel();
    scrub = null;
    root.classList.add('peeking');
    if (on) far = 1;
    const frames = Array.from({ length: 25 }, (_, i) => { const p = i === 24 ? 1 : go(i / 60); return look(on ? p : far * (1 - p)); });
    const run = veiling = document.body.animate(frames, { duration: 400, fill: 'forwards' });
    if (!on) run.onfinish = () => { run.cancel(); root.classList.remove('peeking'); };
  };

  // One way or the other between the link and the card: `at` says how far along, in width and in height, at each moment
  const travel = (seconds, at, keep) => {
    const cardEl = $('.peek-card', peek), side = $('.peek-side', peek), col = side.offsetLeft;
    const card = { left: cardEl.offsetLeft, top: cardEl.offsetTop, width: cardEl.offsetWidth, height: cardEl.offsetHeight };
    // Closed before it had finished opening, it leaves from the size it had reached
    const full = keep ? cardEl.getBoundingClientRect() : card;
    const r = from?.isConnected && from.getBoundingClientRect();
    // On the way out the page behind is still drawn back, so the link is measured where it will be once that is undone
    const back = (at, size) => size / 2 + (at - size / 2) * size / (size - 18 * far), small = { width: card.width * .03, height: card.height * .03 };
    const src = r && r.width ? keep ? { left: back(r.left + r.width / 2, innerWidth) - small.width / 2, top: back(r.top + r.height / 2, innerHeight) - small.height / 2, ...small } : r : { left: card.left + card.width / 2 - 10, top: card.top + card.height / 2 - 10, width: 20, height: 20 };
    const n = Math.round(seconds * 120), moves = { card: [], shadow: [], side: [] };
    for (let i = 0; i <= n; i++) {
      const [p, q] = i === n ? at(Infinity) : at(i / 120);
      const w = src.width + (full.width - src.width) * p, h = src.height + (full.height - src.height) * q;
      const x = src.left + src.width / 2 + (full.left + full.width / 2 - src.left - src.width / 2) * p - w / 2 - card.left;
      const y = src.top + src.height / 2 + (full.top + full.height / 2 - src.top - src.height / 2) * p - h / 2 - card.top;
      const s = w / card.width, round = Math.min(8, w / 2, h / 2), dx = col - card.left;
      moves.card.push({ transform: `translate(${x}px,${y}px) scale(${s})`, clipPath: `inset(0 0 ${Math.max(0, card.height - h / s)}px round ${round / s}px)` });
      moves.shadow.push({ transform: `translate(${x}px,${y}px)`, width: `${w}px`, height: `${h}px`, right: 'auto', bottom: 'auto' });
      moves.side.push({ transform: `translate(${x + dx * s - dx}px,${y}px) scale(${s})` });
    }
    const time = { duration: seconds * 1000, fill: keep ? 'forwards' : 'none' };
    side.animate(moves.side, time);
    $('.peek-shadow', peek).animate(moves.shadow, time);
    return { run: cardEl.animate(moves.card, time), src, card };
  };
  // The picture of the link that the card starts and ends as
  const picture = () => {
    const pic = $('.peek-pic', peek), r = from?.isConnected && from.getBoundingClientRect(), wide = $('.peek-card', peek).offsetWidth;
    pic.innerHTML = '';
    if (!r?.width) return pic;
    const copy = from.cloneNode(true);
    copy.removeAttribute('data-peek');
    copy.inert = true;
    Object.assign(copy.style, { width: `${r.width}px`, height: `${r.height}px`, transform: `scale(${wide / r.width})` });
    pic.append(copy);
    return pic;
  };

  let now = null, turned = 0;
  const around = way => { const ids = order(), at = ids.indexOf(now); return ids[(at + way + ids.length) % ids.length]; };
  // What the frame around the page says about it
  const label = id => {
    now = id;
    $('.addr span', peek).textContent = address(id);
    if (split) $('[data-add]', peek).dataset.add = id;
  };
  const dress = (box, id) => { wake(box, 51.3); ready?.(box, id); };
  const fill = id => {
    peek.classList.remove('whole');
    peek.innerHTML = `<div class="peek-shadow"></div><div class="peek-card" tabindex="-1" autofocus>
      ${bar('', `<button type="button" data-close aria-label="Close">${svg(CROSS)}</button>`, `<button type="button" data-again aria-label="Reload">${RELOAD}</button>`)}
      ${page(id)}<div class="peek-pic"></div></div>
      <div class="peek-side"><button type="button" data-close aria-label="Close" title="Close">${svg(CROSS)}</button>
        <button type="button" data-expand aria-label="Expand" title="Expand">${svg('<path d="M3 7V3h4M3 3l4 4M13 9v4H9M13 13L9 9"/>')}</button>
        ${split ? `<button type="button" data-add aria-label="Add to Split View" title="Add to Split View">${svg(SPLIT)}</button>` : ''}</div>`;
    label(id);
    dress($('.peek-page', peek), id);
  };
  // The page beside this one comes in from its side as this one leaves by the other
  const go = (id, way = 1) => {
    const was = now;
    if (!move(id, way)) return;
    deep++;
    Trail.push({ undo: () => { deep--; move(was, -way); }, redo: () => { deep++; move(id, way); } });
  };
  const move = (id, way) => {
    if (!peek.open || closing || id === now) return false;
    $$('.going', peek).forEach(page => page.remove());
    const old = $('.peek-page', peek), inside = old.contains(document.activeElement);
    old.insertAdjacentHTML('afterend', page(id));
    const next = old.nextElementSibling;
    old.classList.add('going');
    old.inert = true;
    $$('[id]', old).forEach(el => el.removeAttribute('id'));
    $$('video', old).forEach(video => reel(video).pause());
    label(id);
    dress(next, id);
    if (inside) $('.peek-card', peek).focus();
    if (calm) { old.remove(); return true; }
    const set = { duration: 420, easing: 'cubic-bezier(.3,.75,.1,1)', fill: 'forwards' };
    next.animate([{ translate: `${way * 100}% 0` }, { translate: '0 0' }], { ...set, fill: 'none' });
    old.animate([{ translate: '0 0' }, { translate: `${way * -100}% 0` }], set).onfinish = () => old.remove();
    return true;
  };
  const turn = way => go(around(way), way);
  // What it shows has come in late
  const renew = id => {
    if (!peek.open || closing || id !== now) return;
    const old = $('.peek-page:not(.going)', peek);
    old.insertAdjacentHTML('afterend', page(id));
    dress(old.nextElementSibling, id);
    old.remove();
  };
  const open = (id, source) => {
    if (closing) return;
    if (peek.open) return go(id);
    raise(id, source);
    Trail.push({ undo: () => shut(false, true), redo: () => closing || peek.open || raise(id, source) });
  };
  const raise = (id, source) => {
    deep = 1;
    fill(id);
    from = source;
    veil(true);
    peek.showModal();
    if (calm) return void $('.peek-card', peek).animate([{ opacity: 0 }, {}], 150);
    picture().animate([{ opacity: 1 }, { opacity: 0 }], { duration: 75, easing: 'cubic-bezier(0,0,.58,1)' });
    travel(.37, t => t === Infinity ? [1, 1] : [openSpring(t), openSpring(t - .014)]);
    $$('.peek-side', peek).forEach(el => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 60, delay: 75, fill: 'backwards', easing: 'ease-out' }));
  };
  const gone = () => { closing = false; peek.close(); peek.innerHTML = ''; };
  const shut = (now, back) => {
    if (!peek.open || closing) return;
    if (!back) Trail.drop(deep);
    deep = 0;
    if (now === true) { veiling?.cancel(); root.classList.remove('peeking'); return gone(); }
    veil(false);
    closing = true;
    if (calm) { $('.peek-card', peek).animate([{}, { opacity: 0 }], 150); return void setTimeout(gone, 140); }
    // It leaves at once and slows down all the way to the link, melting once it is small
    const time = .3, melt = { duration: time * 1000, fill: 'forwards' }, fade = [{ opacity: 1 }, { opacity: 1, offset: .4, easing: 'ease-out' }, { opacity: 0 }];
    $$('.peek-side', peek).forEach(el => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 80, fill: 'forwards' }));
    $('.peek-card', peek).animate(fade, melt);
    $('.peek-shadow', peek).animate(fade, melt);
    travel(time, t => { const p = 1 - closeCurve(t / time); return [p, p]; }, true).run.onfinish = gone;
  };
  // Expand: the page takes the whole window at once, swells to 101.4 % and settles
  const expand = () => {
    peek.classList.add('whole');
    // Its buttons are gone from the side now, so an arrow shows where the one that closes it went
    $('.peek-page:not(.going) .peek-show', peek).insertAdjacentHTML('beforeend', `<span class="peek-hint" data-close aria-hidden="true">${hovers ? 'Click' : 'Tap'} here to close the Peek${arrow('up', 58)}</span>`);
    ripple($('.peek-hint[data-close]', peek));
    calm || $('.peek-card', peek).animate([{ scale: 1, easing: 'ease-out' }, { scale: 1.014, offset: .46, easing: 'ease-in-out' }, { scale: 1 }], 240);
    $('.peek-bar [data-close]', peek).focus();
  };
  peek.addEventListener('click', e => {
    const hit = s => e.target.closest(s);
    if (e.target === peek || hit('[data-close]')) shut();
    else if (hit('[data-expand]')) expand();
    else if (hit('[data-again]')) { const v = $('.peek-page:not(.going) video', peek); if (v) reel(v).seek(0); }
    else if (hit('[data-add]')) { const id = hit('[data-add]').dataset.add; shut(true); split(id, from); }
  });
  // Escape closes the clip on top first, then this
  peek.addEventListener('cancel', e => { e.preventDefault(); $('.solo[open]') || shut(); });
  // Nothing on screen says so: the arrow keys and a swipe of two fingers on a trackpad go to the next one too
  peek.addEventListener('keydown', e => {
    const way = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!way || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.target.closest('input,textarea')) return;
    e.preventDefault();
    turn(way);
  });
  let pushed = 0, rest = 0, spent = false;
  peek.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    clearTimeout(rest);
    rest = setTimeout(() => { pushed = 0; spent = false; }, 160);
    pushed += e.deltaX;
    // One push is one page, however long it glides on
    if (!spent && Math.abs(pushed) > 60) { spent = true; turn(Math.sign(pushed)); }
  }, { passive: false });
  // On a phone, a page already at its top that is pulled down, or at its end and pulled up, takes the Peek with it, and lets
  // go of it: closed. Its bar pulls it from anywhere.
  pull(peek, {
    grab: e => {
      if (closing || e.target.closest('.badge,.cmd,input,.peek-side')) return null;
      const page = $('.peek-page:not(.going)', peek);
      return e.target.closest('.peek-bar') ? () => true : way => way > 0 ? page.scrollTop <= 0 : page.scrollTop + page.clientHeight >= page.scrollHeight - 1;
    },
    parts: () => $$('.peek-card,.peek-shadow,.peek-side', peek),
    moved: thin,
    let_go: () => shut(),
  });
  return { open, go, turn, renew, expand, shut, get now() { return now; } };
};
// What shows of a clip, of all that can cover it
const shows = clip => {
  const c = clip.getBoundingClientRect();
  let top = Math.max(c.top, 0), bottom = Math.min(c.bottom, innerHeight);
  for (let el = clip.parentElement; el && el !== document.body; el = el.parentElement) {
    if (el.matches('.peek-show')) bottom = Math.min(bottom, el.getBoundingClientRect().bottom - 9);
    if (getComputedStyle(el).overflowY === 'visible') continue;
    const box = el.getBoundingClientRect();
    top = Math.max(top, box.top); bottom = Math.min(bottom, box.bottom);
  }
  if (!clip.closest('.peek')) top = Math.max(top, $('.top').getBoundingClientRect().bottom);
  return { top, bottom, left: c.left, right: c.right, c };
};

// Where the wave of the blue cuts what shows of a clip: how far from the left it starts, and how far down it is
const shoreOf = (clip, bottom) => {
  const sea = clip.closest('.peek-show')?.getBoundingClientRect();
  if (sea) return Math.abs(sea.bottom - 9 - bottom) < 1 ? [sea.left, sea.bottom - 10] : null;
  // At the top of a page it is the wave of the ticker below
  const band = !clip.closest('.peek,.pane') && $('.ticker')?.getBoundingClientRect();
  return band && Math.abs(band.top - bottom) < 1 ? [band.left, band.top - 9] : null;
};
// And the wave under the menu lies over a clip that has gone below it: the same one, for when the clip is above the page
const brimOf = clip => {
  const menu = $('.top'), y = menu.getBoundingClientRect().bottom;
  if (clip.closest('.peek,.pane') || clip.getBoundingClientRect().top > y + 9 || getComputedStyle(menu, '::after').opacity < .5) return null;
  const brim = document.createElement('i');
  brim.className = 'brim';
  brim.style.top = `${y - 1}px`;
  return brim;
};

// The sticker on a clip goes behind it as the clip grows. Once the clip is back it comes out from behind, past the side, or small
// over the top where the side has no room, and lies over it again. One dropped elsewhere shrinks and pops back.
const tuck = clip => {
  const page = clip.closest('.peek-page'), el = $('.badge', page || clip.closest('.show') || clip), BACK = 'translate(-46px,46px) rotate(-24deg) scale(.6)';
  if (!el || calm) return null;
  el.getAnimations().forEach(move => move.cancel());
  const c = clip.getBoundingClientRect(), b = el.getBoundingClientRect(), home = el.parentElement === clip.parentElement;
  if (b.right < c.left || b.left > c.right || b.top > c.bottom || b.bottom < c.top) return null;
  const walls = page?.getBoundingClientRect() || { right: innerWidth, top: $('.top').getBoundingClientRect().bottom }, side = c.right - b.left + 4;
  const past = !home ? null : walls.right - b.right > side ? `translate(${side}px,-4px) rotate(16deg)` : c.top - walls.top > b.height * .4 + 4 ? `translate(0,${c.top - b.top - b.height * .7 - 3}px) rotate(12deg) scale(.4)` : null;
  const away = el.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .7 }, { transform: home ? BACK : 'scale(.4)', opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' });
  return () => {
    const frame = el.parentElement;
    if (past) frame.style.isolation = 'isolate';
    el.animate(past ? [
      { transform: BACK, zIndex: -1, easing: 'cubic-bezier(.3,.7,.4,1)' },
      { transform: past, zIndex: -1, offset: .52, easing: 'step-end' },
      { transform: past, zIndex: 2, offset: .53, easing: 'cubic-bezier(.4,0,.3,1.25)' },
      { transform: 'none', zIndex: 2 },
    ] : [{ transform: 'scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], past ? 620 : { duration: 300, easing: 'cubic-bezier(.3,1.6,.5,1)' }).finished.catch(() => {}).then(() => { frame.style.isolation = ''; });
    away.cancel();
  };
};
// What moves as one picture: the clip itself where a camera goes over it, the video or the picture in it otherwise
const framed = clip => $('video', clip)?.cam ? clip : $('video,img', clip);
const painted = () => Promise.race([new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))), new Promise(done => setTimeout(done, 80))]);

// A clip clicked inside a Peek, or a pane, opens in a Peek of its own: the clip alone, as large as the window lets it be.
const Solo = (() => {
  const solo = document.createElement('dialog');
  solo.className = 'peek solo';
  document.body.append(solo);
  let from = null, closing = false, stuck = null;
  // How the card lies exactly over the clip it came from: its picture on that picture, cut to what shows of it.
  // Nothing, if none of it shows.
  const over = clip => {
    const o = $('.solo-box', solo).getBoundingClientRect(), r = framed(clip).getBoundingClientRect(), scale = r.width / o.width;
    let { top, bottom, left, right, c } = shows(clip);
    // Where the wave of the blue cuts it, the stage is cut in the same wave
    const floor = shoreOf(clip, bottom);
    if (floor) bottom = Math.min(floor[1] + 10, c.bottom);
    if (!clip.isConnected || !r.width || bottom - top < 8) return null;
    const round = parseFloat(getComputedStyle(clip).borderTopLeftRadius), up = top > c.top + 1 ? 0 : round, down = bottom < c.bottom - 1 ? 0 : round;
    return {
      floor,
      x: r.left + r.width / 2 - o.left - o.width / 2, y: r.top + r.height / 2 - o.top - o.height / 2, scale,
      cut: `inset(${[top - r.top, r.right - right, r.bottom - bottom, left - r.left].map(n => `${n / scale}px`).join(' ')} round ${[up, up, down, down].map(n => `${n / scale}px`).join(' ')})`,
    };
  };
  const WHOLE = 'inset(0px 0px 0px 0px round 16px 16px 16px 16px)';
  const sink = ({ floor }, set, back) => {
    if (!floor) return;
    const stage = $('.solo-stage', solo), way = [{ '--floor': `${floor[1]}px` }, { '--floor': `${innerHeight + 10}px` }];
    stage.style.setProperty('--shore', `${floor[0]}px`);
    stage.classList.add('waved');
    stage.animate(back ? way.reverse() : way, set).onfinish = () => back || stage.classList.remove('waved');
  };
  const open = (clip, again) => {
    if (solo.open || !clip.isConnected) return;
    if (again !== true) Trail.push({ undo: () => shut(true), redo: () => open(clip, true) });
    const old = $('video', clip), copy = clip.cloneNode(true), [w, h] = clip.style.aspectRatio.split('/').map(Number);
    from = clip;
    // On a phone a clip can be cropped to its middle; here it is whole
    copy.removeAttribute('data-clip');
    $('.hold', copy)?.remove();
    solo.setAttribute('aria-label', (old || $('img', clip)).getAttribute(old ? 'aria-label' : 'alt'));
    solo.innerHTML = `<div class="solo-veil"></div><div class="solo-stage"><div class="solo-box" style="--ratio:${w / h}"><div class="solo-card" tabindex="-1" autofocus></div>
      <div class="peek-side"><button type="button" data-close aria-label="Close" title="Close">${svg(CROSS)}</button></div></div></div>`;
    $('.solo-card', solo).append(copy);
    // It plays from the start, while the small one waits
    const video = $('video', copy);
    if (video) {
      video.preload = 'auto';
      reel(old).pause();
      old.along?.(video);
    }
    solo.showModal();
    clips(solo);
    $('.solo-veil', solo).animate([{ opacity: 0 }, {}], 200);
    if (calm) return;
    const at = over(clip), card = $('.solo-card', solo);
    if (at) {
      card.animate(Array.from({ length: 45 }, (_, i) => { const p = i === 44 ? 1 : openSpring(i / 120), far = 1 - p;
        return { transform: `translate(${at.x * far}px,${at.y * far}px) scale(${at.scale + (1 - at.scale) * p})` }; }), 370);
      copy.animate([{ clipPath: at.cut }, { clipPath: WHOLE }], { duration: 220, easing: 'ease-out' });
      card.animate([{ boxShadow: '0 0 0 1px #0a0a5a00,0 24px 80px #0a0a5a00' }, {}], 260);
      sink(at, { duration: 220, easing: 'ease-out' });
      const brim = brimOf(clip);
      if (brim) { $('.solo-stage', solo).append(brim); brim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 70, fill: 'forwards' }); }
      // There is one clip: while it is large, its place is empty
      clip.classList.add('away');
      stuck = tuck(clip);
    }
    $('.peek-side', solo).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 60, delay: 75, fill: 'backwards' });
  };
  const gone = async landed => {
    // The small one is there, on the same picture, before the big one goes
    const small = from && $('video', from);
    if (landed && small?.seeking) await Promise.race([new Promise(done => small.addEventListener('seeked', done, { once: true })), new Promise(done => setTimeout(done, 300))]);
    from?.classList.remove('away', 'landing');
    if (landed) await painted();
    closing = false;
    solo.close();
    solo.innerHTML = '';
    stuck?.();
    stuck = null;
    if (from?.isConnected && !$('.hold.paused', from)) { const v = $('video', from); if (v?.rest) v.rest(); else if (v) reel(v).play(); }
  };
  const shut = back => {
    if (!solo.open || closing) return;
    if (back !== true) Trail.drop(1);
    closing = true;
    const card = $('.solo-card', solo), at = !calm && over(from), set = { duration: at ? 380 : 140, fill: 'forwards' }, big = $('video', solo), small = $('video', from);
    $('.solo-veil', solo).animate([{}, { opacity: 0 }], set);
    $('.peek-side', solo).animate([{}, { opacity: 0 }], { duration: 80, fill: 'forwards' });
    if (!at) return void (card.animate([{}, { opacity: 0 }], set).onfinish = () => gone());
    // The small one waits at the same moment, so nothing changes as the big one lands on it
    if (big && small) { reel(big).pause(); reel(small).seek(reel(big).time()); }
    const land = { ...set, easing: 'cubic-bezier(.16,1,.3,1)' };
    from.classList.add('landing');
    card.animate([{}, { boxShadow: '0 0 0 1px #0a0a5a00,0 24px 80px #0a0a5a00' }], { duration: 140, fill: 'forwards' });
    $('.clip', card).animate([{ clipPath: WHOLE }, { clipPath: at.cut }], land);
    sink(at, land, true);
    $('.brim', solo)?.animate([{ opacity: 0 }, { opacity: 0, offset: .35 }, { opacity: 1, offset: .7 }, { opacity: 1 }], set);
    card.animate([{ transform: getComputedStyle(card).transform }, { transform: `translate(${at.x}px,${at.y}px) scale(${at.scale})` }], land).onfinish = () => gone(true);
  };
  // A click anywhere closes it, on the clip too, unless the player's own controls are there
  solo.addEventListener('click', e => { if (!e.target.closest('.hold') && !(e.target.closest('.solo-card') && $('video', solo)?.controls)) shut(); });
  solo.addEventListener('cancel', e => { e.preventDefault(); shut(); });
  // On a phone, pulled up or down it closes too
  pull(solo, {
    grab: e => !closing && !e.target.closest('button') && (() => true),
    parts: () => $$('.solo-card,.peek-side', solo),
    moved: y => { $('.solo-veil', solo).style.opacity = 1 - Math.min(Math.abs(y) / 420, .6); },
    let_go: () => shut(),
  });
  return { open };
})();

// The small clips among the news of a release open on their own at a click. The one at the top of a Peek is large already.
document.addEventListener('click', e => {
  // On a phone it is held instead (Loupe)
  if (!hovers) return;
  const inside = !e.target.closest?.('[data-peek],.hold,.badge') && e.target.closest?.('.peek-news .clip');
  // With reduced motion a clip keeps the player's controls, and a click is theirs
  if (inside && !$('video', inside)?.controls) Solo.open(inside);
});

// Press a clip and keep pressing: it comes closer, around the finger, and shows what is under it as the finger goes over it.
// Let go and it goes back. Under a finger it would be hidden by it, so on a phone it is framed at the top of the screen instead, as
// tall as half of it, and the finger, free to go down out of the way, moves it from side to side. What is shown is the clip itself, drawn as it plays, so there is nothing to load.
(() => {
  const WAIT = { mouse: 380 }, clamp = (n, a, b) => Math.min(Math.max(n, a), b);
  let wait = null, now = null, ended = -1e9;
  const start = ({ clip, x, y, touch }) => {
    const media = $('video,img', clip), still = media.tagName === 'IMG', nw = still ? media.naturalWidth : media.videoWidth, nh = still ? media.naturalHeight : media.videoHeight;
    const s = shows(clip), shore = shoreOf(clip, s.bottom);
    const cam = media.cam;
    let r = framed(clip).getBoundingClientRect();
    if (shore) s.bottom = Math.min(shore[1] + 10, s.c.bottom);
    if (!r.width || s.bottom - s.top < 8) return;
    // A picture covers its box from the top; this is all of it, with what the box cuts off
    if (still && nw) { const k = Math.max(r.width / nw, r.height / nh); r = { left: r.left + (r.width - nw * k) / 2, top: r.top, width: nw * k, height: nh * k }; }
    const box = document.createElement('div'), canvas = document.createElement('canvas');
    // On a phone: where the frame is, and how large the clip is in it
    const W = innerWidth, H = innerHeight, TOP = 10, SIDE = 8, room = W - 2 * SIDE;
    const zoom = touch ? Math.max(H * .5 * r.width / r.height, room) / r.width : clamp(1.9 * W / r.width, 1.7, 2.6), high = Math.min(r.height * zoom, H * .6);
    const wide = Math.min(nw || 1520, Math.round(r.width * zoom * devicePixelRatio));
    box.className = 'loupe';
    box.innerHTML = '<div class="solo-veil"></div><div class="solo-stage"></div>';
    canvas.width = wide;
    canvas.height = Math.round(wide * r.height / r.width);
    Object.assign(canvas.style, { width: `${r.width}px`, height: `${r.height}px`, backgroundImage: media.poster && !cam ? `url("${media.poster}")` : '' });
    const stage = box.lastChild;
    if (shore) { stage.classList.add('waved'); stage.style.setProperty('--shore', `${shore[0]}px`); }
    stage.append(canvas);
    const brim = brimOf(clip);
    if (brim) stage.append(brim);
    ($$('dialog[open]').pop() || document.body).append(box);
    zoomed = true;
    // There is one clip: while it is large, its place is empty
    const back = tuck(clip);
    clip.classList.remove('landing');
    clip.classList.add('away');
    const pen = canvas.getContext('2d'), round = parseFloat(getComputedStyle(clip).borderTopLeftRadius) || 0;
    const px = clamp((x - r.left) / r.width, 0, 1), py = clamp((y - r.top) / r.height, 0, 1);
    const cut = [s.top - r.top, r.left + r.width - s.right, r.top + r.height - s.bottom, s.left - r.left].map(n => Math.max(0, n));
    // From where it was pressed, each way to the edge of what shows is each way to the edge of the whole clip
    const reach = (at, from, a, b, part) => at < from ? part * (at - a) / Math.max(1, from - a) : part + (1 - part) * (at - from) / Math.max(1, b - from);
    const extra = [r.width * zoom - room, r.height * zoom - high], first = [(px * r.width * zoom - room / 2) / extra[0], (py * r.height * zoom - high / 2) / extra[1]].map(n => clamp(n || 0, 0, 1));
    const aim = touch ? (ax, ay) => [reach(ax, x, 28, W - 28, first[0]), reach(ay, y, s.top, H - 60, first[1])].map(n => clamp(n, 0, 1)) : (ax, ay) => { const fx = clamp(ax, s.left, s.right), fy = clamp(ay, s.top, s.bottom); return [fx, fy, reach(fx, x, s.left, s.right, px), reach(fy, y, s.top, s.bottom, py)].map((n, i) => i > 1 ? clamp(n, 0, 1) : n); };
    const it = now = { to: aim(x, y), at: null, p: 0, off: 0, move(ax, ay) { this.to = aim(ax, ay); }, end() { if (this.off) return; this.off = performance.now(); this.was = this.p; zoomed = false; ended = this.off; now = null; clip.classList.add('landing'); } };
    it.at = [...it.to];
    const born = performance.now(), veil = box.firstChild;
    let over = false;
    const frame = () => {
      const t = performance.now();
      if (it.off) { const u = calm ? 1 : (t - it.off) / 300; it.p = it.was * (1 - closeCurve(u)); if (u >= 1) over = true; }
      else it.p = calm ? 1 : openSpring((t - born) / 1000);
      it.at = it.at.map((n, i) => n + (it.to[i] - n) * (calm ? 1 : .28));
      const p = it.p, scale = 1 + (zoom - 1) * p, [fx, fy, qx, qy] = it.at, mix = (a, b) => a + (b - a) * p;
      const [left, top] = touch ? [SIDE - extra[0] * fx, TOP - extra[1] * fy] : [fx - qx * r.width * scale, fy - qy * r.height * scale];
      // Taller than its frame, it is cut to it
      const edge = touch ? [extra[1] * fy, 0, extra[1] * (1 - fy), 0].map(n => n / zoom) : [0, 0, 0, 0];
      if (cam) cam.shoot(pen, canvas.width, canvas.height);
      else if (nw && (still || media.readyState > 1)) pen.drawImage(media, 0, 0, canvas.width, canvas.height);
      canvas.style.transform = `translate(${mix(r.left, left)}px,${mix(r.top, top)}px) scale(${scale})`;
      canvas.style.clipPath = `inset(${cut.map((n, i) => `${Math.max(0, mix(n, edge[i]))}px`).join(' ')} round ${mix(round, 16 / scale)}px)`;
      veil.style.opacity = clamp(p, 0, 1);
      if (shore) stage.style.setProperty('--floor', `${mix(shore[1], H + 10)}px`);
      if (brim) brim.style.opacity = clamp(1 - p / .12, 0, 1);
      if (!over) return requestAnimationFrame(frame);
      // The one in the page is there before this one goes
      clip.classList.remove('away', 'landing');
      painted().then(() => { box.remove(); back?.(); media.rest?.(); });
    };
    frame();
  };
  const stop = () => { clearTimeout(wait?.timer); wait = null; now?.end(); };
  document.addEventListener('pointerdown', e => {
    stop();
    const clip = !e.button && e.isPrimary && !e.target.closest?.('.hold,.badge,button,a,.peek-frame') && e.target.closest?.('.clip');
    if (!clip || $('video', clip)?.controls) return;
    wait = { clip, x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch' };
    wait.timer = setTimeout(() => { const it = wait; wait = null; if (it && clip.isConnected) start(it); }, WAIT[e.pointerType] || 260);
  });
  document.addEventListener('pointermove', e => {
    if (now) return now.move(e.clientX, e.clientY);
    // Moved before that, it is a scroll or a pull
    if (wait && Math.hypot(e.clientX - wait.x, e.clientY - wait.y) > 9) stop();
  });
  ['pointerup', 'pointercancel'].forEach(type => document.addEventListener(type, stop));
  addEventListener('blur', stop);
  // Letting go is not a click, and holding asks for no menu
  document.addEventListener('click', e => { if (performance.now() - ended < 350) { e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('contextmenu', e => { if (!hovers && e.target.closest?.('.clip')) e.preventDefault(); });
  document.addEventListener('dragstart', e => { if (e.target.closest?.('.clip')) e.preventDefault(); });
})();
