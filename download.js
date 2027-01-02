// On an iPhone or iPad the big button is the one for it
if (/iPhone|iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) {
  const button = $('#get');
  button.href = 'https://apps.apple.com/app/id6834101298';
  $('use', button).setAttribute('href', '#phone');
  $('span', button).textContent = 'Get Cra in the App Store';
  $('#needs').textContent = 'iOS 17 and later. The Mac one is on your Mac.';
}

// Cra is still to come to Windows and Linux: the big button says so
if (/^(windows|linux)$/.test(window.craSystem)) {
  const button = $('#get'), windows = window.craSystem === 'windows';
  button.removeAttribute('href'); button.setAttribute('aria-disabled', 'true');
  $('svg', button).outerHTML = windows ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 5.300l7.800-1.100v7.300H3zM11.900 4l9.100-1.300v8.800h-9.100zM3 12.600h7.800v7.300L3 18.800zM11.900 12.600H21v8.800L11.900 20.100z"/></svg>' : '';
  $('span', button).textContent = `Coming soon to ${windows ? 'Windows' : 'Linux'}`;
  $('#needs').textContent = 'For now, Cra is on Mac and iPhone.';
}

// On an Intel Mac the big button is the one for it, and the small one the other
window.macArch?.then(arch => {
  if (arch !== 'intel') return; const other = $('.also a');
  $('#get').href = window.macDmg('intel'); $('#needs').textContent = 'Intel, macOS 14 and later'; other.href = window.macDmg('arm'); $('b', other).textContent = 'Apple silicon';
});

// The line for Homebrew is copied by a click
const brew = $('#brew'), line = brew.innerHTML;
let back;
brew.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('brew install --cask cra'); } catch { return; }
  brew.textContent = 'Copied. The Terminal knows the rest.';
  clearTimeout(back);
  back = setTimeout(() => { brew.innerHTML = line; }, 2400);
});

// Cra's icons wait behind the one on show. They fan out under the pointer, the first stays in front until the
// pointer goes off it to a side, then come the others, one by one, and a click keeps the one in front. Without one, the icon that was there comes back.
{
  const fan = $('#fan'), name = $('output', fan), first = $('.app-icon', fan);
  const ICONS = ['Candy', 'Segments', 'Mono', 'Hologram', 'Neon', 'Landscape', 'Schoolbook', 'Violet', 'Midnight', 'Arcade', 'Fluted Glass', 'Colorful', 'Canary', 'Early Birds', 'Original'];
  const N = ICONS.length, SIDE = (N - 1) / 2;
  const cards = ICONS.map((title, i) => {
    let el = first;
    if (i) {
      el = document.createElement('span');
      el.className = 'app-icon';
      el.innerHTML = `<img src="assets/icons/${title.toLowerCase().replace(' ', '-')}.jpg" alt="" width="330" height="330" draggable="false">`;
      name.before(el);
    }
    // The order of a pile can only change at once. A copy of each icon lies over the whole pile, unseen, and fades in as its
    // icon comes to the front and out as it goes back.
    const over = el.cloneNode(true);
    over.classList.add('over');
    name.before(over);
    return { el, over, slot: 0, x: 0, y: 0, turn: 0, size: i ? .9 : 1 };
  });
  let from = 0, was = false, held = false, chosen = 0, front = 0, open = false, at = 0, step = 44, frame = 0, last = 0;
  const deal = () => cards.forEach((card, i) => { card.slot = (i - chosen + SIDE + N) % N - SIDE; });
  const tick = now => {
    const ease = calm ? 1 : 1 - Math.exp(-13 * Math.min((now - last) / 1000, .05));
    last = now;
    let moving = false;
    cards.forEach((card, i) => {
      const far = card.slot - at, near = Math.exp(-far * far / 1.2);
      const goal = open
        ? { x: card.slot * step + step * .8 * Math.tanh(far), y: card.slot ** 2 * .45 * (1 - near) - 8 * near, turn: card.slot * 2 * (1 - near), size: .6 + .46 * near }
        : { x: 0, y: 0, turn: 0, size: i === front ? 1 : .9 };
      for (const k in goal) {
        const gap = goal[k] - card[k];
        if (Math.abs(gap) > (k === 'size' ? .001 : .05)) { card[k] += gap * ease; moving = true; } else card[k] = goal[k];
      }
      card.over.style.transform = card.el.style.transform = `translate(${card.x.toFixed(2)}px,${card.y.toFixed(2)}px) rotate(${card.turn.toFixed(2)}deg) scale(${card.size.toFixed(4)})`;
      card.el.style.zIndex = i === front ? 40 : 30 - Math.round(Math.abs(far) * 2);
    });
    // At rest the ones behind are not there at all
    if (!moving && !open) cards.forEach((card, i) => { card.over.style.visibility = card.el.style.visibility = i === front ? '' : 'hidden'; });
    frame = moving ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  const show = i => {
    front = i;
    cards.forEach((card, n) => [card.el, card.over].forEach(el => el.classList.toggle('front', n === i)));
    name.textContent = ICONS[i];
    fan.setAttribute('aria-valuenow', i + 1);
    fan.setAttribute('aria-valuetext', ICONS[i]);
  };
  const pick = slot => {
    show(cards.findIndex(card => card.slot === slot));
    name.style.left = `calc(50% + ${slot * step}px)`;
  };
  const point = x => {
    const box = fan.getBoundingClientRect();
    // All of the first icon is its own, wherever the pointer came in. The others share what is left on each side.
    const off = x - box.left - box.width / 2, own = Math.min(55, step * 1.5), past = Math.abs(off) - own;
    at = past <= 0 || held ? 0 : Math.sign(off) * Math.min(.51 + past * (SIDE - .51) / (SIDE * step - own), SIDE);
    pick(Math.round(at));
    wake();
  };
  const spread = () => {
    if (open) return;
    open = true;
    step = Math.min(44, (document.documentElement.clientWidth - 130) / (N - 1));
    fan.style.setProperty('--half', `${SIDE * step + 66}px`);
    deal();
    cards.forEach(card => { card.over.style.visibility = card.el.style.visibility = ''; });
    fan.classList.add('open');
  };
  const gather = keep => {
    if (!open) return;
    if (keep === true) chosen = front; else show(chosen);
    open = held = false; at = 0; fan.classList.remove('open'); wake();
  };
  deal();
  show(0);
  cards.forEach((card, i) => { if (i) card.over.style.visibility = card.el.style.visibility = 'hidden'; });
  fan.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { spread(); point(e.clientX); } });
  fan.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    was = open;
    held = !open;
    from = e.clientX;
    spread();
    point(e.clientX);
    fan.setPointerCapture(e.pointerId);
  });
  fan.addEventListener('pointermove', e => { if (Math.abs(e.clientX - from) > 8) held = false; if (open) point(e.clientX); });
  // A finger that only taps leaves them open, for a drag or a second tap to pick from. A tap elsewhere puts them away.
  fan.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') gather(); });
  fan.addEventListener('pointercancel', () => gather());
  // A click picks the one under the pointer there and then; a finger that dragged picks as it lifts
  fan.addEventListener('pointerup', e => {
    if (e.pointerType !== 'mouse') { if (was || Math.abs(e.clientX - from) > 8) gather(true); return; }
    if (e.button) return;
    const put = open;
    spread();
    point(e.clientX);
    if (put) gather(true);
  });
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && !fan.contains(e.target)) gather(); });
  fan.addEventListener('keydown', e => {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (e.key === 'Escape' || e.key === 'Enter') return gather(e.key === 'Enter');
    if (!by) return;
    e.preventDefault();
    spread();
    at = Math.min(Math.max(Math.round(at) + by, -SIDE), SIDE);
    pick(at);
    wake();
  });
  fan.addEventListener('blur', () => gather());
}

// The title says it a few ways, in turn, letter by letter, while nobody points at it
{
  const title = $('.get h1'), lines = $$('span', title).map(line => line.textContent), say = document.createElement('span');
  let now = 0;
  title.setAttribute('aria-label', lines[0].replace('\n', ' '));
  title.classList.add('live');
  say.className = 'say';
  say.textContent = lines[0];
  title.append(say);
  const swap = scramble(say);
  if (!calm) setInterval(() => !document.hidden && !title.matches(':hover') && swap(lines[now = (now + 1) % lines.length]), 4500);
}
