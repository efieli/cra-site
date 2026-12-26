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
