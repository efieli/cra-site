// The privacy page: the part being read is marked in its contents, and Cra's one switch can be tried.
(() => {
  const links = $$('.toc a'), parts = links.map(link => $(link.hash));
  const mark = () => {
    // The last part whose title has come up under the header; at the foot of the page, the last of all
    const end = scrollY + innerHeight >= document.documentElement.scrollHeight - $('footer').offsetHeight + 40;
    const at = end ? parts.length - 1 : Math.max(0, parts.findLastIndex(part => part.getBoundingClientRect().top < 170));
    links.forEach((link, i) => i === at ? link.setAttribute('aria-current', 'true') : link.removeAttribute('aria-current'));
  };
  addEventListener('scroll', mark, { passive: true });
  addEventListener('resize', mark);
  mark();
  new ResizeObserver(mark).observe($('.pv'));

  const flip = $('.flip'), own = $('.own'), quiet = $('.quiet'), said = quiet.innerHTML;
  // The words are struck out one line after the other
  $$('tbody tr', own).forEach((row, i) => {
    row.style.setProperty('--i', i);
    $$('td', row).forEach(cell => { cell.innerHTML = `<span class="line">${cell.innerHTML}</span>`; });
  });
  flip.addEventListener('click', () => {
    const on = flip.getAttribute('aria-checked') !== 'true';
    flip.setAttribute('aria-checked', on);
    own.classList.toggle('off', !on);
    quiet.innerHTML = on ? said : 'And that’s that. Cra says nothing about itself, and updates keep coming.';
  });
})();
