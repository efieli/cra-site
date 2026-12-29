// Move from Arc: the boxes in the hero open one after the other and what is in them flies to its place in the window. A click
// opens the one it is on. Without this script, or with reduced motion, everything is in its place already.
(room => {
  if (!room || calm) return;
  const boxes = $$('.box', room), told = $('#told'), moved = $('.moved', room), side = $('.mv-side', room);
  const ORDER = ['spaces', 'colours', 'today', 'favorites', 'pinned', 'folders', 'split'];
  const boxOf = name => boxes.find(box => box.dataset.box === name), closed = () => ORDER.map(boxOf).filter(box => !box.classList.contains('open'));
  const wait = time => new Promise(go => setTimeout(go, time));
  const middle = el => { const { left, top, width, height } = el.getBoundingClientRect(); return [left + width / 2, top + height / 2]; };

  // From the box to its place, over the top of an arc
  const fly = (el, [x, y], delay) => {
    const [a, b] = middle(el), dx = x - a, dy = y - b, up = Math.min(dy, 0) - 70 - Math.abs(dx) * .08;
    const at = (t, turn, size) => ({ transform: `translate(${dx * (1 - t)}px,${dy * (1 - t) ** 2 + up * 2 * t * (1 - t)}px) rotate(${turn}deg) scale(${size})` });
    const frames = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return { ...at(t, (dx > 0 ? 16 : -16) * Math.sin(t * Math.PI), .55 + .6 * Math.sin(t * Math.PI * .72)), opacity: Math.min(1, t * 6) }; });
    frames[12] = { transform: 'none', opacity: 1 };
    el.classList.add('flying');
    const run = el.animate(frames, { duration: 760, delay, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'backwards' });
    return run.finished.catch(() => {}).then(() => {
      el.classList.remove('flying');
      return el.animate([{ scale: '1.09 .9' }, { scale: '.97 1.04' }, { scale: 1 }], { duration: 260, easing: 'ease-out' }).finished;
    }).catch(() => {});
  };

  const unpack = async box => {
    if (box.classList.contains('open')) return;
    const name = box.dataset.box, from = middle(box), hasFocus = box === document.activeElement;
    box.classList.add('open');
    box.disabled = true;
    told.textContent = `${box.textContent} moved in.`;
    await wait(170);
    const flights = name === 'colours' ? [paint(from)] : $$(`.slot[data-from=${name}]`, room).map((slot, i) => { slot.classList.add('in'); return fly(slot.firstElementChild, from, i * 80); });
    if (name === 'today') setTimeout(() => box.classList.contains('open') && room.classList.add('home'), 620);
    await wait(330);
    // Empty, the box folds flat, and the ones on it come down
    const tall = box.offsetHeight, gap = getComputedStyle(box).marginBottom;
    await box.animate([{ height: `${tall}px`, marginBottom: gap }, { height: 0, marginBottom: 0, opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.5,0,.3,1.25)', fill: 'forwards' }).finished.catch(() => {});
    box.classList.add('gone');
    await Promise.all(flights);
    if (boxes.every(box => box.classList.contains('gone')) && moved.hidden) {
      moved.hidden = false;
      told.textContent = 'All moved in.';
      if (hasFocus) $('button', moved).focus({ preventScroll: true });
    }
  };
  // The colour is a drop of paint that spreads where it lands
  const paint = ([x, y]) => {
    const { width, height } = $('.mv-in', room).getBoundingClientRect(), drop = document.createElement('i'), sheet = $('.mv-colour', room);
    drop.className = 'drop';
    side.append(drop);
    return fly(drop, [x, y], 0).then(() => {
      drop.remove();
      room.classList.add('painted');
      return sheet.animate([{ clipPath: 'circle(0 at 13% 45%)' }, { clipPath: `circle(${Math.hypot(width, height)}px at 13% 45%)` }], { duration: 620, easing: 'cubic-bezier(.3,.6,.3,1)' }).finished;
    }).catch(() => {});
  };

  // Left alone they open by themselves, while they can be seen
  let seen = false, next = 0;
  const later = time => { clearTimeout(next); next = setTimeout(() => { const box = closed()[0]; if (!box || !seen || document.hidden) return box && later(600); unpack(box); later(1150); }, time); };
  const pack = () => {
    boxes.forEach(box => { box.classList.remove('open', 'gone'); box.disabled = false; box.getAnimations().forEach(run => run.cancel()); });
    $$('.slot', room).forEach(slot => slot.classList.remove('in'));
    room.classList.remove('painted', 'home');
    moved.hidden = true;
  };
  room.classList.add('live');
  pack();
  boxes.forEach(box => box.addEventListener('click', () => { unpack(box); later(2600); }));
  $('#repack').addEventListener('click', () => {
    pack();
    boxes.forEach((box, i) => box.animate([{ translate: '0 -60px', opacity: 0 }, { translate: 0, opacity: 1 }], { duration: 420, delay: (i % 4) * 70, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' }));
    boxes[0].focus({ preventScroll: true });
    later(2600);
  });
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; }, { threshold: .3 }).observe(room);
  later(1500);
})($('#move'));
