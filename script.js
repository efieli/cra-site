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

// Spaces: switch by dot, and on its own while in view until someone takes over.
const win = $('#spaces');
const dots = $$('.dots button', win);
const panes = $$('.pane', win);
const scenes = $$('.scene', win);
let current = 0;
let timer;
const show = i => {
  current = i;
  [panes, scenes].forEach(set => set.forEach((el, n) => el.classList.toggle('on', n === i)));
  dots.forEach((d, n) => d.setAttribute('aria-pressed', n === i));
  win.style.setProperty('--tint', panes[i].dataset.tint);
};
let taken = calm;
dots.forEach((d, i) => d.addEventListener('click', () => {
  taken = true;
  clearInterval(timer);
  show(i);
}));
new IntersectionObserver(([entry]) => {
  clearInterval(timer);
  if (entry.isIntersecting && !taken) timer = setInterval(() => show((current + 1) % panes.length), 3500);
}, { threshold: 0.4 }).observe(win);

// Theme picker: drag the pad, use the arrow keys, or pick a swatch.
const stage = $('.themed');
const themeWin = $('#themewin');
const pad = $('#pad');
const knob = $('#knob');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
let x = 0.6;
let y = 0.5;
const paint = () => {
  const hue = Math.round(x * 360 + 129) % 360;
  themeWin.style.setProperty('--h', hue);
  themeWin.style.setProperty('--l', `${Math.round(84 - y * 20)}%`);
  pad.style.setProperty('--h', hue);
  pad.style.setProperty('--x', `${12 + x * 76}%`);
  pad.style.setProperty('--y', `${28 + y * 44}%`);
  knob.setAttribute('aria-valuenow', hue);
};
const fromPointer = e => {
  const b = pad.getBoundingClientRect();
  x = clamp(((e.clientX - b.x) / b.width - 0.12) / 0.76, 0, 1);
  y = clamp(((e.clientY - b.y) / b.height - 0.28) / 0.44, 0, 1);
  paint();
};
pad.addEventListener('pointerdown', e => {
  pad.setPointerCapture(e.pointerId);
  fromPointer(e);
});
pad.addEventListener('pointermove', e => pad.hasPointerCapture(e.pointerId) && fromPointer(e));
knob.addEventListener('keydown', e => {
  const step = { ArrowLeft: [-0.03, 0], ArrowRight: [0.03, 0], ArrowUp: [0, -0.08], ArrowDown: [0, 0.08] }[e.key];
  if (!step) return;
  e.preventDefault();
  x = clamp(x + step[0], 0, 1);
  y = clamp(y + step[1], 0, 1);
  paint();
});
[['Rose', 345], ['Coral', 12], ['Amber', 40], ['Mint', 145], ['Sky', 205], ['Blue', 235], ['Violet', 270]].forEach(([name, hue]) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.ariaLabel = name;
  b.style.background = `hsl(${hue} 65% 72%)`;
  b.addEventListener('click', () => {
    x = ((hue - 129 + 360) % 360) / 360;
    paint();
  });
  $('#sw').append(b);
});
const grain = $('#grain');
const setGrain = () => stage.style.setProperty('--grain', grain.value / 180);
grain.addEventListener('input', setGrain);
setGrain();
paint();
