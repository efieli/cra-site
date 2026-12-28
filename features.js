// The features page: every feature once, and the four places that show them. The question at the top, the grid of icons,
// the ones Arc never had, and the Peek that opens over the page, as links do in Cra.
const MORE = 'https://crabrowser.app/features#';
// Clips recorded for this site sit in assets/; the others still come from Cra's own.
const MEDIA = window.MEDIA || (path => path.startsWith('assets/') ? path : `https://crabrowser.app/${path}`);

// name, one line, what else to know, keys, clip [file, width, height], icon.
// In the icons, .a to .d are the parts that move when the pointer is over the block (see style.css).
const FEATURES = {
  spaces: ['Spaces', 'A place for work, a place for you.', ['Each has its own pinned tabs, colour and icon.', 'Swipe across the sidebar to move between them.'], '⌃ 1–9', ['assets/features/spaces.mp4', 1520, 968],
    '<rect class="a soft" x="2.5" y="5" width="11" height="14" rx="4.5"/><path class="b" d="M17.3 7.4v9.2M21.4 9.8v4.4"/>'],
  'command-bar': ['Command Bar', 'One bar for everything.', ['Finds tabs, archive, history and every action.', 'Remembers what you pick, so it climbs to the top.'], '⌘ T', ['assets/features/command-bar.mp4', 1520, 968],
    '<rect class="soft" x="2" y="6.5" width="20" height="11" rx="5.5"/><path class="a" d="M6.7 12h5.8"/><path class="b" d="M17 10.4v3.2"/>'],
  'split-view': ['Split View', 'Up to four pages in one tab.', ['Drag the gaps to resize.', 'Side by side, stacked, or two by two.'], '⌃ ⇧ =', ['assets/features/split-view.mp4', 1520, 968],
    '<rect class="a soft" x="2.5" y="4.5" width="8" height="15" rx="3.6"/><rect class="b soft" x="13.5" y="4.5" width="8" height="15" rx="3.6"/>'],
  'little-windows': ['Little Windows', 'Links from other apps open small.', ['Close it and the page goes to the archive.', '⌘O keeps it, in the space you’re in.'], '⌥ ⌘ N', ['assets/features/little-windows.mp4', 1520, 968],
    '<rect x="2.2" y="3.2" width="19.6" height="17.6" rx="5.8" opacity=".45"/><g class="a"><rect class="soft" x="6.8" y="7.4" width="12" height="10.4" rx="4"/><path d="M10.8 11.6v.01M14.8 11.6v.01"/><path class="fine" d="M11.6 14.2c.7.7 1.7.7 2.4 0"/></g>'],
  peek: ['Peek', 'Read a link without leaving the page.', ['The card grows out of the link you clicked, and closes back into it.', 'Escape or a click outside sends it away.'], '⇧ click', ['assets/features/peek.mp4', 1520, 968],
    '<path d="M5.3 19a3.2 3.2 0 0 1-3.2-3.2V8.2A3.2 3.2 0 0 1 5.3 5M18.7 5a3.2 3.2 0 0 1 3.2 3.2v7.6a3.2 3.2 0 0 1-3.2 3.2" opacity=".45"/><g class="a"><rect class="soft" x="6.8" y="2.8" width="10.4" height="18.4" rx="4.6"/><path d="M10.3 10.6v.01M13.7 10.6v.01"/><path class="fine" d="M10.8 13.4c.7.7 1.7.7 2.4 0"/></g>'],
  boosts: ['Boosts', 'Make any site look your way.', ['Change its colours, fonts and size.', 'Zap away the parts you never want to see.'], '', ['assets/features/boosts.mp4', 1520, 968],
    '<g class="a"><path class="soft" d="M14.4 5a2.7 2.7 0 0 1 3.8 0l.8.8a2.7 2.7 0 0 1 0 3.8l-8.2 8.2-5 1.5a.900.9 0 0 1-1.1-1.1l1.5-5z"/><path d="M12.3 7.3l4.4 4.4"/></g><path class="b" d="M5.2 3v3.6M3.4 4.8H7M19.4 16.7v3.6M17.6 18.5h3.6"/>'],
  'tidy-tabs': ['Tidy Tabs', 'One click sorts loose tabs into groups.', ['Appears once Today holds six tabs.', 'Done by your Mac’s own Apple Intelligence.'], '', ['releases/0.1.31/tidy-tabs.mp4', 520, 860],
    '<rect class="a soft" x="2.5" y="2.8" width="13" height="4.2" rx="2.1"/><rect class="b soft" x="8.5" y="9.9" width="13" height="4.2" rx="2.1"/><rect class="c soft" x="2.5" y="17" width="10" height="4.2" rx="2.1"/>'],
  today: ['Auto-archive', 'Old tabs put themselves away.', ['You choose when, from 12 hours to 30 days.', 'Nothing is lost: search it any time.'], '⌘ Y', ['assets/features/archive.mp4', 1520, 968],
    '<rect class="a soft" x="2.4" y="3.8" width="19.2" height="5.6" rx="2.8"/><path d="M4.6 9.7v6.3a4.2 4.2 0 0 0 4.2 4.2h6.4a4.2 4.2 0 0 0 4.2-4.2V9.7"/><path class="b" d="M10.2 13.8h3.6"/>'],

  'live-folders': ['Live folders', 'Your GitHub pull requests, always up to date.', ['Fills itself with open requests and reviews.', 'Uses the account you’re signed in to in that space.'], '', ['releases/0.1.14/live-folders.mp4', 1520, 968],
    '<path class="a soft" d="M8 10V5.8a2.4 2.4 0 0 1 2.4-2.4h3.2A2.4 2.4 0 0 1 16 5.8V10"/><path class="solid" d="M2.6 11a3.4 3.4 0 0 1 3.4-3.4h1.5c.9 0 1.7.4 2.2 1.1l.3.4c.5.7 1.3 1.1 2.2 1.1H18a3.4 3.4 0 0 1 3.4 3.4v3.2a3.4 3.4 0 0 1-3.4 3.4H6a3.4 3.4 0 0 1-3.4-3.4z"/>'],
  pip: ['Picture in Picture', 'Leave a video and it follows you.', ['It pops out by itself when you switch tabs.', 'Back to Tab returns to its page.'], '', ['features/pip.mp4', 1120, 970],
    '<rect class="soft" x="2" y="4" width="20" height="16" rx="5.6"/><rect class="a fill" x="11.2" y="11" width="7.6" height="6" rx="2.7"/>'],
  'now-playing': ['Now playing', 'Your music, at the foot of the sidebar.', ['See every tab that’s playing.', 'Play, skip or change the volume from there.'], '', ['releases/0.1.23/now-playing.mp4', 520, 640],
    '<path class="a fat" d="M4.3 10.4v3.2"/><path class="b fat" d="M9.4 6v12"/><path class="c fat" d="M14.6 8.6v6.8"/><path class="d fat" d="M19.7 10.6v2.8"/>'],
  easels: ['Easels', 'A canvas for whatever you find.', ['Pictures, notes, shapes and arrows.', 'Send a capture straight to one.'], '⌃ ⇧ E', ['releases/0.1.35/easel-tools.mp4', 1520, 1382],
    '<rect class="soft" x="2.4" y="3.4" width="19.2" height="17.2" rx="5.8"/><path class="a" d="M6.5 15c2-7 4-7 4.5-3s2.5 4 3.5 0 2-3 3-1.5" pathLength="1"/>'],
  capture: ['Capture', 'Click any part of a page to keep it.', ['Or drag a region of your own.', 'Then copy it, save it or draw on it.'], '⇧ ⌘ 2', ['releases/0.1.30/capture.mp4', 1520, 968],
    '<path class="a" d="M2.8 8.3V7.3A4.5 4.5 0 0 1 7.3 2.8h1"/><path class="b" d="M15.7 2.8h1a4.5 4.5 0 0 1 4.5 4.5v1"/><path class="c" d="M21.2 15.7v1a4.5 4.5 0 0 1-4.5 4.5h-1"/><path class="d" d="M8.3 21.2h-1a4.5 4.5 0 0 1-4.5-4.5v-1"/><circle class="e soft" cx="12" cy="12" r="3.7"/>'],
  reader: ['Reader', 'Just the article. Nothing else.', ['No ads, no menus.', 'Pick the font, size, width and colour.'], '⌥ ⌘ R', ['assets/features/reader.mp4', 1520, 968],
    '<path class="a" d="M4.5 5.3h15"/><path class="b" d="M4.5 9.8h15"/><path class="c" d="M4.5 14.3h15"/><path class="d" d="M4.5 18.8h7.5"/>'],
  'air-traffic-control': ['Air Traffic Control', 'Every link lands in the right space.', ['Send Meet to work and the rest to a Little Window.', 'Your Arc routes come along when you import.'], '', ['releases/0.1.10/air-traffic-control.png', 1520, 994],
    '<g class="a"><path class="soft" d="M18.9 3.2L4.3 8.5c-1.7.6-1.7 2.9-.1 3.6l4.7 2.1c.4.2.7.5.9.9l2.1 4.7c.7 1.6 3 1.6 3.6-.1l5.3-14.6c.400-1.2-.7-2.3-1.9-1.9z"/><path d="M9.5 14.5l3.7-3.7"/></g>'],
  profiles: ['Profiles', 'Keep work and personal sign‑ins apart.', ['Give any space a profile of its own.', 'Cookies and extensions stay separate too.'], '', ['releases/0.1.11/profiles.png', 1520, 994],
    '<g class="a"><circle class="soft" cx="9" cy="7.8" r="3.9"/><path class="soft" d="M2.3 18.2c0-2.7 3-4.2 6.7-4.2s6.7 1.5 6.7 4.2c0 1.5-1.1 2.3-2.5 2.3H4.8c-1.4 0-2.5-.8-2.5-2.3z"/></g><path class="b" d="M16.2 4.4a3.7 3.7 0 0 1 0 6.8M19 14.6c1.7.7 2.7 2 2.7 3.6 0 .9-.4 1.6-1.1 2"/>'],
  'ask-on-page': ['Ask on Page', 'Ask the page a question.', ['Answers come with quotes you can jump to.', 'It runs on your Mac. Nothing leaves it.'], '⌘ F', ['releases/0.1.42/ask-on-page.mp4', 1520, 968],
    '<g class="a"><circle class="soft" cx="10.5" cy="10.5" r="8"/><path d="M16.5 16.5l4.3 4.3"/></g><path class="b" d="M8.4 8.9a2.2 2.2 0 1 1 3 2.1c-.6.2-.9.6-.9 1.2M10.5 14.7v.01"/>'],
  'site-search': ['Site Search', 'Type “youtube”, press Tab, search YouTube.', ['Works with GitHub, Wikipedia, Reddit and more.', 'The bar takes the colour of the site.'], 'Tab', ['assets/features/site-search.mp4', 1520, 968],
    '<path class="a" d="M2.8 12h11.4M10.3 7.2l3.9 3.9a1.3 1.3 0 0 1 0 1.8l-3.9 3.9"/><path class="b fat" d="M20.3 7v10"/>'],
  translate: ['Translate', 'Read any page in your language.', ['One button in the toolbar.', 'Translated on your Mac, on macOS 15 and later.'], '', ['releases/0.1.38/translate.mp4', 1520, 968],
    '<path class="a" d="M2.6 18.6l3.5-9.9c.3-.9 1.5-.9 1.8 0l3.5 9.9M4 15.2h6"/><path class="b" d="M13.2 7.8h8.4M17.4 5.2v2.6M19.9 8c-.7 4-3 7.3-6.2 9.5M14.8 11.3c1.1 2.7 3.3 4.9 6.2 6.3"/>'],
  library: ['Library', 'Everything you saved, one swipe away.', ['Media, downloads, easels, boosts and archived tabs.', 'Swipe past your first space to open it.'], '⇧ ⌘ L', ['features/library.mp4', 1520, 968],
    '<rect class="soft" x="2" y="4" width="4.2" height="16" rx="2.1"/><rect class="soft" x="9" y="4" width="4.2" height="16" rx="2.1"/><g class="a"><rect class="soft" x="16.6" y="4.2" width="4.2" height="15.6" rx="2.1" transform="rotate(-10)"/></g>'],

  'web-apps': ['Websites as apps', 'Any site, in its own window and your Dock.', ['Type “install app” in the command bar.', 'Links to other sites open back in Cra.'], '', ['releases/0.1.64/web-apps.mp4', 1520, 968],
    '<g class="a"><rect class="soft" x="5.2" y="1.8" width="13.6" height="13.2" rx="5"/><path d="M9.9 7.5v.01M14.1 7.5v.01"/><path class="fine" d="M10.7 10.4c.8.7 1.8.7 2.6 0"/></g><path d="M4 21.5h16"/><path class="b" d="M12 18.2v.01"/>'],
  'dark-websites': ['Dark websites', 'Bright pages, drawn dark.', ['For sites that never made a dark mode.', 'The ones that did keep their own.'], '', ['assets/features/dark-websites.mp4', 1520, 968],
    '<g class="a"><path class="soft" d="M10.8 3.5a8.7 8.7 0 1 0 9.7 9.7c.1-.9-.9-1.4-1.6-.900a6 6 0 0 1-7.9-.900 6 6 0 0 1 .7-6.3c.5-.7 0-1.7-.9-1.6z"/><path class="fine" d="M6.3 13.3c.5.7 1.5.7 2 0"/></g><path class="b" d="M18 3v4M16 5h4"/>'],
  'sidebar-right': ['Sidebar on the right', 'The whole layout, in a mirror.', ['Settings ▸ General ▸ Sidebar on the right.', 'Drag its edge to make it wider.'], '', ['assets/features/sidebar-right.mp4', 1520, 968],
    '<rect class="soft" x="2" y="4" width="20" height="16" rx="5.6"/><rect class="a fill" x="14.2" y="7.2" width="4.6" height="9.6" rx="2.2"/>'],
  'rss-live-folders': ['RSS live folders', 'New posts, waiting in the sidebar.', ['Paste a site and Cra finds its feed.', 'Choose how many posts it keeps.'], '', ['releases/0.1.60/rss-folder.mp4', 1520, 968],
    '<circle class="fill" cx="5.7" cy="18.3" r="2.5"/><path class="a" d="M4.2 11a8.8 8.8 0 0 1 8.8 8.8"/><path class="b" d="M4.2 4.2a15.6 15.6 0 0 1 15.6 15.6"/>'],
  'notify-me': ['Notify Me', 'Know when a page changes.', ['A price, a date, a ticket: say what to watch.', 'Cra checks it in the background.'], '', ['releases/0.1.65/notify-me.mp4', 1520, 968],
    '<g class="a"><path class="soft" d="M12 2.8a6.4 6.4 0 0 0-6.4 6.4v2.5c0 .9-.3 1.7-.8 2.4l-.5.7c-.9 1.2 0 2.9 1.5 2.9h12.4c1.5 0 2.4-1.7 1.5-2.9l-.5-.7c-.5-.7-.8-1.5-.8-2.4V9.2A6.4 6.4 0 0 0 12 2.8z"/><path d="M9.9 10v.01M14.1 10v.01"/><path class="fine" d="M10.7 12.9c.8.7 1.8.7 2.6 0"/><path class="b" d="M10 21c1.1.9 2.9.9 4 0"/></g>'],
  'tab-colors': ['A colour for a tab', 'Find the one you need at a glance.', ['Right-click a tab and pick its colour.', 'Turn it on in Settings ▸ Design ▸ Sidebar.'], '', ['assets/features/tab-colors.mp4', 1520, 968],
    '<rect x="2" y="2.3" width="20" height="4" rx="2" opacity=".45"/><rect class="a fill" x="1" y="9" width="22" height="6" rx="3"/><rect x="2" y="17.7" width="20" height="4" rx="2" opacity=".45"/>'],
};
// What people loved in Arc, three rows of four, each with the new things it leads to, the closest one first
const LOVED = {
  spaces: ['tab-colors', 'sidebar-right'], 'command-bar': ['web-apps', 'notify-me'], 'split-view': ['sidebar-right', 'dark-websites'], peek: ['dark-websites', 'web-apps'],
  'little-windows': ['web-apps', 'notify-me'], boosts: ['dark-websites', 'tab-colors'], 'tidy-tabs': ['tab-colors', 'rss-live-folders'], easels: ['notify-me', 'tab-colors'],
  pip: ['sidebar-right', 'web-apps'], 'now-playing': ['web-apps', 'sidebar-right'], 'live-folders': ['rss-live-folders', 'notify-me'], today: ['notify-me', 'rss-live-folders'],
};
const ASK = Object.keys(LOVED);
const EXTRAS = ['live-folders', 'pip', 'now-playing', 'easels', 'capture', 'reader', 'air-traffic-control', 'profiles', 'ask-on-page', 'site-search', 'translate', 'library'];
const NOT_IN_ARC = ['web-apps', 'dark-websites', 'notify-me', 'rss-live-folders', 'tab-colors', 'sidebar-right'];

const icon = id => `<span class="ico" data-ico="${id}" aria-hidden="true"><svg viewBox="0 0 24 24">${FEATURES[id][5]}</svg></span>`;
const keycaps = keys => keys && keys.split(' ').map(key => `<kbd>${key}</kbd>`).join('');
const clipOf = (id, whole) => {
  const [name, , , , [file, w, h]] = FEATURES[id];
  const media = file.endsWith('.png')
    ? `<img src="${MEDIA(file)}" alt="${name} in Cra’s settings" loading="lazy">`
    : `<video src="${MEDIA(file)}" muted loop playsinline controls preload="none"${file.startsWith('assets/') ? ` poster="${MEDIA(file.replace('.mp4', '.jpg'))}"` : ''} aria-label="${name} in Cra"></video>`;
  return `<div class="clip" style="aspect-ratio:${whole ? `${w}/${h}` : '1520/968'}${!whole && id === 'now-playing' ? ';--y:-93' : ''}">${media}</div>`;
};
const row = id => `<li><button type="button" class="more-card" data-peek="${id}">${icon(id)}<span><b>${FEATURES[id][0]}</b>${FEATURES[id][1]}</span></button></li>`;
// An oval seal on the corner of a clip: a sticker from assets/selos, with the paper it is printed on behind it
const SEAL = window.SEAL || (file => `assets/selos/${file}.svg`);
const PAPER = { like: ['#8f95f5', '#e9eaff', '#fff', '#d5d8ff'], might: ['#a87d1f', '#fdf0cf', '#fff', '#f0ddab'], not: ['#b1353a', '#ffe3e0', '#fff', '#f5cbc8'] };
let seals = 0;
const seal = (file, words) => {
  const n = ++seals, look = file.split('-')[0], oval = 'cx="80" cy="65" rx="77.75" ry="61.75"';
  return `<svg class="badge peels" viewBox="0 0 160 130" role="img" aria-label="${words}" data-tilt="${look === 'might' ? -9 : 9}">
    <defs><clipPath id="kept${n}s"><rect x="-400" y="-300" width="400" height="600" transform="translate(300 65)"/></clipPath>
      <linearGradient id="back${n}s" gradientUnits="userSpaceOnUse">${PAPER[look].map((color, i) => `<stop offset="${[0, .25, .55, 1][i]}" stop-color="${color}"/>`).join('')}</linearGradient></defs>
    <g transform="rotate(${look === 'might' ? -9 : 9} 80 65)"><g clip-path="url(#kept${n}s)"><image href="${SEAL(file)}" x="2" y="3" width="156" height="124"/></g>
      <g class="flap" style="display:none"><g clip-path="url(#kept${n}s)"><ellipse ${oval} fill="url(#back${n}s)"/></g></g><ellipse ${oval} class="grip"/></g></svg>`;
};
const sealOf = (id, liked) => liked ? seal('like', 'You love') : NOT_IN_ARC.includes(id) ? seal('not-in-arc', 'Only in Cra, not in Arc') : might(id);
const might = id => seal(`might-${id}`, `You might love ${FEATURES[id][0]}`);
const card = (id, badge = '', lead = '') => `<li class="show">${clipOf(id)}${badge}<button type="button" class="more-card" data-peek="${id}">${icon(id)}<span><b>${FEATURES[id][0]}</b>${lead}${FEATURES[id][1]}</span></button></li>`;

// The links in the page work without this script; with it, they are buttons that open here.
$$('a[data-peek]').forEach(link => {
  const button = Object.assign(document.createElement('button'), { type: 'button', className: link.className, innerHTML: link.innerHTML });
  Object.assign(button.dataset, link.dataset);
  button.setAttribute('aria-label', link.getAttribute('aria-label') || link.textContent);
  link.replaceWith(button);
});
$('#extras').innerHTML = EXTRAS.map(row).join('');
$('#not-in-arc').innerHTML = NOT_IN_ARC.map(id => card(id, seal('not-in-arc', 'Only in Cra, not in Arc'))).join('');
clips($('#not-in-arc'));
peel($('#not-in-arc'));

// The title over what Arc never had says it two ways, in turn, while it is on screen and nobody points at it
(() => {
  const title = $('.turns'), lines = $$('span', title).map(line => line.textContent), say = document.createElement('span');
  let seen = false, now = 0;
  // The two lines stay, unseen, to hold the room the taller one needs
  title.setAttribute('aria-label', lines.join(' '));
  title.classList.add('live');
  say.className = 'say';
  say.textContent = lines[0];
  title.append(say);
  const swap = scramble(say);
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; }).observe(title);
  if (!calm) setInterval(() => seen && !title.matches(':hover') && swap(lines[now = (now + 1) % lines.length]), 4500);
})();

let picks = [];
// The question. What you pick moves to the top of the page, each beside something Arc never had, chosen by it.
(() => {
  const form = $('#ask'), out = $('#picks'), again = $('#again'), KEY = 'cra-picks';
  try { picks = JSON.parse(localStorage.getItem(KEY) || '[]').filter(id => ASK.includes(id)); } catch {}
  form.innerHTML = ASK.map(id => `<button type="button" class="chip" data-id="${id}">${icon(id)}${FEATURES[id][0]}</button>`).join('');
  const show = () => {
    const used = new Set(), html = picks.map(id => {
      const pal = [...LOVED[id], ...NOT_IN_ARC].find(other => !used.has(other));
      used.add(pal);
      // With more picks than new things, the last ones sit side by side
      return card(id, seal('like', 'You love')) + (pal ? card(pal, seal('not-in-arc', 'Only in Cra, not in Arc'), `Loved ${FEATURES[id][0]}? `) : '');
    });
    out.innerHTML = html.join('');
    out.hidden = again.hidden = !picks.length;
    clips(out);
    peel(out);
    $$('.chip', form).forEach(chip => chip.setAttribute('aria-pressed', picks.includes(chip.dataset.id)));
    $('#count').textContent = picks.length ? `${picks.length} picked. See what’s new for you below.` : '';
    try { localStorage.setItem(KEY, JSON.stringify(picks)); } catch {}
  };
  form.addEventListener('click', e => {
    const id = e.target.closest('.chip')?.dataset.id;
    if (!id) return;
    // The latest pick goes first
    picks = picks.includes(id) ? picks.filter(other => other !== id) : [id, ...picks];
    show();
  });
  again.addEventListener('click', () => { picks = []; show(); $('.chip', form).focus({ preventScroll: true }); });
  show();
})();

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

const SHARE = svg('<path d="M8 10V2M5 4.500L8 1.500l3 3M4.500 7H3v7.500h10V7h-1.500"/>');
const page = (id, tip) => {
  const [name, line, facts, keys] = FEATURES[id];
  return `<div class="peek-page"><div class="peek-show"><div class="peek-frame">${clipOf(id, true)}${sealOf(id, picks.includes(id))}</div></div>
    <div class="peek-text"><div class="peek-head"><h2 id="peek-name">${name}</h2><button type="button" class="share" data-share="${id}">${SHARE}<span role="status">Share</span></button></div><p class="peek-line">${line}</p>
      <ul>${facts.map(fact => `<li>${fact}</li>`).join('')}</ul>
      ${keys ? `<p class="peek-keys">${keycaps(keys)}</p>` : ''}
    </div>
    <div class="peek-tip"><p>${tip}</p></div>
    <div class="peek-foot"><cra-smile></cra-smile></div></div>`;
};
// The clip takes its own shape, whatever it is, and plays
// In a Peek the sticker comes off and goes wherever it is dropped. It leaves the clip, which would cut it, for the page around it.
const loose = box => {
  const page = $('.peek-page', box), sticker = $('.badge', box), grip = $('.grip', sticker);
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
  const media = $('.clip video,.clip img', box), clip = $('.clip', box), frame = clip.parentElement;
  const shape = (w, h) => { clip.style.aspectRatio = `${w}/${h}`; frame.style.width = `min(100%,${tall * w / h}vh)`; };
  shape(...clip.style.aspectRatio.split('/').map(Number));
  media.addEventListener(media.tagName === 'VIDEO' ? 'loadedmetadata' : 'load', () =>
    shape(media.videoWidth || media.naturalWidth, media.videoHeight || media.naturalHeight), { once: true });
  peel(box);
  loose(box);
  clips(box);
};

// Peek: the card grows out of what you clicked, on Cra's spring, and closes by zooming
// out, whole, to the middle of it. The page behind fades to 30 %
// and draws back 9px on every side.
const Peek = (() => {
  const peek = document.createElement('dialog');
  peek.className = 'peek';
  peek.setAttribute('aria-labelledby', 'peek-name');
  document.body.append(peek);
  let from = null, closing = false, veiling = null;

  const veil = on => {
    const w = innerWidth, h = innerHeight, below = document.body.offsetHeight - scrollY - h, go = on ? backSpring : openSpring;
    veiling?.cancel();
    root.classList.add('peeking');
    const look = p => ({
      opacity: calm ? 1 - .7 * p : 1 - .7 * p, transformOrigin: `${w / 2}px ${scrollY + h / 2}px`,
      transform: calm ? 'none' : `scale(${1 - 18 / w * p},${1 - 18 / h * p})`, clipPath: `inset(${scrollY}px 0 ${Math.max(0, below)}px round ${10 * p}px)`,
    });
    const frames = Array.from({ length: 25 }, (_, i) => { const p = i === 24 ? 1 : go(i / 60); return look(on ? p : 1 - p); });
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
    const back = (at, size) => size / 2 + (at - size / 2) * size / (size - 18), small = { width: card.width * .03, height: card.height * .03 };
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

  const fill = id => {
    peek.classList.remove('whole');
    peek.innerHTML = `<div class="peek-shadow"></div><div class="peek-card" tabindex="-1" autofocus>
      ${bar(`crabrowser.app/features#${id}`, `<button type="button" data-close aria-label="Close">${svg(CROSS)}</button>`, `<button type="button" data-again aria-label="Reload">${RELOAD}</button>`)}
      ${page(id, 'You’re in a Peek. In Cra, <kbd>⇧</kbd><kbd>click</kbd> any link to open one.')}<div class="peek-pic"></div></div>
      <div class="peek-side"><button type="button" data-close aria-label="Close" title="Close">${svg(CROSS)}</button>
        <button type="button" data-expand aria-label="Expand" title="Expand">${svg('<path d="M3 7V3h4M3 3l4 4M13 9v4H9M13 13L9 9"/>')}</button>
        <button type="button" data-add="${id}" aria-label="Add to Split View" title="Add to Split View">${svg(SPLIT)}</button></div>`;
    wake(peek, 38);
    // An arrow to the clip: beside it, or above it where there is no room beside
    calm || $('.peek-frame', peek).insertAdjacentHTML('beforeend', `<span class="peek-hint see" aria-hidden="true"><span>${hovers ? 'Click' : 'Tap'} the ${$('.clip video', peek) ? 'video' : 'picture'} <br>to see it bigger</span>${arrow('over', 89)}${arrow('down', 46)}</span>`);
    const show = $('.peek-show', peek), frame = $('.peek-frame', peek);
    if (!calm) {
      ripple(frame);
      new ResizeObserver(() => show.classList.toggle('above', frame.offsetLeft < 140)).observe(show);
      show.classList.toggle('above', frame.offsetLeft < 140);
    }
  };
  const open = (id, source) => {
    if (closing) return;
    const fresh = !peek.open;
    fill(id);
    if (!fresh) { $('.peek-card', peek).focus(); return; }
    from = source;
    veil(true);
    peek.showModal();
    if (calm) return void $('.peek-card', peek).animate([{ opacity: 0 }, {}], 150);
    picture().animate([{ opacity: 1 }, { opacity: 0 }], { duration: 75, easing: 'cubic-bezier(0,0,.58,1)' });
    travel(.37, t => t === Infinity ? [1, 1] : [openSpring(t), openSpring(t - .014)]);
    $('.peek-side', peek).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 60, delay: 75, fill: 'backwards', easing: 'ease-out' });
  };
  const gone = () => { closing = false; peek.close(); peek.innerHTML = ''; };
  const shut = now => {
    if (!peek.open || closing) return;
    if (now === true) { veiling?.cancel(); root.classList.remove('peeking'); return gone(); }
    veil(false);
    closing = true;
    if (calm) { $('.peek-card', peek).animate([{}, { opacity: 0 }], 150); return void setTimeout(gone, 140); }
    // It leaves at once and slows down all the way to the link, melting once it is small
    const time = .3, melt = { duration: time * 1000, fill: 'forwards' }, fade = [{ opacity: 1 }, { opacity: 1, offset: .4, easing: 'ease-out' }, { opacity: 0 }];
    $('.peek-side', peek).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 80, fill: 'forwards' });
    $('.peek-card', peek).animate(fade, melt);
    $('.peek-shadow', peek).animate(fade, melt);
    travel(time, t => { const p = 1 - closeCurve(t / time); return [p, p]; }, true).run.onfinish = gone;
  };
  // Expand: the page takes the whole window at once, swells to 101.4 % and settles
  const expand = () => {
    peek.classList.add('whole');
    // Its buttons are gone from the side now, so an arrow shows where the one that closes it went
    $('.peek-show', peek).insertAdjacentHTML('beforeend', `<span class="peek-hint" data-close aria-hidden="true">Click here to close the Peek${arrow('up', 58)}</span>`);
    ripple($('.peek-hint[data-close]', peek));
    calm || $('.peek-card', peek).animate([{ scale: 1, easing: 'ease-out' }, { scale: 1.014, offset: .46, easing: 'ease-in-out' }, { scale: 1 }], 240);
    $('.peek-bar [data-close]', peek).focus();
  };
  peek.addEventListener('click', e => {
    const hit = s => e.target.closest(s);
    if (e.target === peek || hit('[data-close]')) shut();
    else if (hit('[data-expand]')) expand();
    else if (hit('[data-again]')) { const v = $('video', peek); if (v) v.currentTime = 0; }
    else if (hit('[data-add]')) { const id = hit('[data-add]').dataset.add; shut(true); Split.open(id, from); }
  });
  // Escape closes the clip on top first, then this
  peek.addEventListener('cancel', e => { e.preventDefault(); $('.solo[open]') || shut(); });
  return { open };
})();

// A clip clicked inside a Peek, or a pane, opens in a Peek of its own: the clip alone, as large as the window lets it be.
const Solo = (() => {
  const solo = document.createElement('dialog');
  solo.className = 'peek solo';
  document.body.append(solo);
  let from = null, closing = false;
  const zoom = (r, scale) => { const c = $('.solo-card', solo), o = c.parentElement.getBoundingClientRect();
    return `translate(${r.left + r.width / 2 - o.left - o.width / 2}px,${r.top + r.height / 2 - o.top - o.height / 2}px) scale(${scale})`; };
  const open = clip => {
    const old = $('video', clip), copy = clip.cloneNode(true), r = clip.getBoundingClientRect(), [w, h] = clip.style.aspectRatio.split('/').map(Number);
    from = clip;
    $('.hold', copy)?.remove();
    solo.setAttribute('aria-label', (old || $('img', clip)).getAttribute(old ? 'aria-label' : 'alt'));
    solo.innerHTML = `<div class="solo-veil"></div><div class="solo-box" style="--ratio:${w / h}"><div class="solo-card" tabindex="-1" autofocus></div>
      <div class="peek-side"><button type="button" data-close aria-label="Close" title="Close">${svg(CROSS)}</button></div></div>`;
    $('.solo-card', solo).append(copy);
    // It goes on from the moment the small one had reached, which waits meanwhile
    const video = $('video', copy);
    if (video) {
      const at = old.currentTime;
      video.addEventListener('loadedmetadata', () => { video.currentTime = at; }, { once: true });
      video.preload = 'auto';
      old.pause();
    }
    solo.showModal();
    clips(solo);
    $('.solo-veil', solo).animate([{ opacity: 0 }, {}], 200);
    if (calm) return;
    const start = r.width / $('.solo-card', solo).offsetWidth;
    $('.solo-card', solo).animate(Array.from({ length: 45 }, (_, i) => { const p = i === 44 ? 1 : openSpring(i / 120);
      const o = $('.solo-box', solo).getBoundingClientRect(), far = 1 - p;
      return { transform: `translate(${(r.left + r.width / 2 - o.left - o.width / 2) * far}px,${(r.top + r.height / 2 - o.top - o.height / 2) * far}px) scale(${start + (1 - start) * p})` }; }), 370);
    $('.peek-side', solo).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 60, delay: 75, fill: 'backwards' });
  };
  const gone = () => {
    closing = false;
    solo.close();
    solo.innerHTML = '';
    if (from?.isConnected && !$('.hold.paused', from)) $('video', from)?.play().catch(() => {});
  };
  const shut = () => {
    if (!solo.open || closing) return;
    closing = true;
    const time = calm ? 140 : 300, set = { duration: time, fill: 'forwards' }, card = $('.solo-card', solo);
    $('.solo-veil', solo).animate([{}, { opacity: 0 }], set);
    $('.peek-side', solo).animate([{}, { opacity: 0 }], { duration: 80, fill: 'forwards' });
    if (!calm) card.animate([{ transform: getComputedStyle(card).transform }, { transform: zoom(from.getBoundingClientRect(), .03) }], { ...set, easing: 'cubic-bezier(.16,1,.3,1)' });
    card.animate([{ opacity: 1 }, { opacity: 1, offset: .4, easing: 'ease-out' }, { opacity: 0 }], set).onfinish = gone;
  };
  solo.addEventListener('click', e => { if (!e.target.closest('.solo-card') || e.target.closest('[data-close]')) shut(); });
  solo.addEventListener('cancel', e => { e.preventDefault(); shut(); });
  return { open };
})();

// Split View: the second pane glides in while this page, still running, draws back into the first.
const Split = (() => {
  const GAP = 6, BAR = 32;
  // The page's own rules for small screens, asked about its pane instead of the window
  const rules = [...document.styleSheets].flatMap(sheet => { try { return [...sheet.cssRules]; } catch { return []; } })
    .filter(rule => /^\(max-width: ?\d+px\)$/.test(rule.media?.mediaText)).map(rule => ({ rule, was: rule.media.mediaText, max: parseInt(rule.media.mediaText.match(/\d+/)) }));
  const fit = width => rules.forEach(({ rule, was, max }) => {
    const want = !width ? was : width <= max ? 'all' : 'not all';
    if (rule.media.mediaText !== want) rule.media.mediaText = want;
  });

  let on = false, share = .5, across = false, moving = null, from = null, past = [], here = 0;
  const one = document.createElement('div'), two = document.createElement('aside'), gap = document.createElement('div');
  one.className = 'pane one'; two.className = 'pane two'; gap.className = 'gap';
  two.tabIndex = -1; gap.tabIndex = 0;
  two.setAttribute('aria-labelledby', 'peek-name');
  gap.setAttribute('role', 'separator');
  gap.setAttribute('aria-label', 'Resize the panes');
  one.innerHTML = bar('Cra features', `<button type="button" data-turn aria-label="Side by side or stacked" title="Side by side or stacked">${svg(SPLIT)}</button><button type="button" data-end aria-label="Close Split View">${svg(CROSS)}</button>`);

  const box = (el, x, y, w, h) => Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
  const place = () => {
    const W = innerWidth, H = innerHeight, long = (across ? H : W) - 3 * GAP, a = Math.round(long * share), b = long - a;
    const w1 = across ? W - 2 * GAP : a, h1 = across ? a : H - 2 * GAP;
    fit(w1);
    Object.assign(document.body.style, { width: `${w1}px`, paddingBottom: `${H - GAP - h1}px` });
    box(one, GAP, GAP, w1, h1);
    if (across) box(two, GAP, 2 * GAP + a, W - 2 * GAP, b); else box(two, 2 * GAP + a, GAP, b, H - 2 * GAP);
    // The whole length of the gap can be dragged, and a little of the pages on either side
    if (across) box(gap, GAP, GAP + a - 6, W - 2 * GAP, GAP + 12); else box(gap, GAP + a - 6, GAP, GAP + 12, H - 2 * GAP);
    gap.classList.toggle('across', across);
    gap.setAttribute('aria-orientation', across ? 'horizontal' : 'vertical');
    gap.setAttribute('aria-valuenow', Math.round(share * 100));
  };
  // The page reflows; what you were reading stays where it was
  const keep = change => {
    const eye = innerHeight * .3, spot = $$('main>section,footer').find(el => el.getBoundingClientRect().bottom > eye) || $('footer');
    const r = spot.getBoundingClientRect(), part = (eye - r.top) / r.height;
    change();
    const n = spot.getBoundingClientRect();
    scrollTo({ top: scrollY + n.top + n.height * part - innerHeight * .3, behavior: 'instant' });
  };
  // The browser draws the page before and after as two pictures, so nothing reflows on the way: they travel together,
  // one melting into the other, while the second pane comes in from its side or leaves by it
  const glide = (coming, change) => {
    moving?.skipTransition();
    if (calm || !document.startViewTransition || document.hidden) return change();
    two.style.viewTransitionName = 'pane';
    const run = moving = document.startViewTransition(change), drawn = [];
    run.ready.then(() => {
      const W = innerWidth, H = innerHeight, long = (across ? H : W) - 3 * GAP, a = Math.round(long * share);
      const w = across ? W - 2 * GAP : a, h = across ? a : H - 2 * GAP;
      // How far the middle of the window is from the middle of the pane, which is where the page's own middle goes
      const dx = (W - w) / 2 - GAP, side = GAP + dx, far = across ? `0 ${H - 2 * GAP - a}px` : `${W - 2 * GAP - a}px 0`;
      const whole = [{ translate: '0 0', clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { translate: `${-dx}px 0`, clipPath: `inset(${GAP}px ${side}px ${H - GAP - h}px ${side}px round 8px)` }];
      const cut = `inset(${GAP}px ${W - GAP - w}px ${H - GAP - h}px ${GAP}px round 8px)`, narrow = [{ translate: `${dx}px 0`, clipPath: cut }, { translate: '0 0', clipPath: cut }];
      const time = coming ? 460 : 360, ease = 'cubic-bezier(.3,.75,.1,1)', set = { duration: time, easing: ease, fill: 'both' };
      const draw = (part, frames, more) => drawn.push(root.animate(frames, { ...set, pseudoElement: `::view-transition-${part}`, ...more }));
      draw('old(root)', coming ? whole : [...narrow].reverse());
      draw('new(root)', coming ? narrow : [...whole].reverse());
      draw('new(root)', [{ opacity: 0 }, { opacity: 1 }], { duration: 110, easing: 'linear' });
      draw('group(pane)', coming ? [{ translate: far }, { translate: '0 0' }] : [{ translate: '0 0' }, { translate: far }]);
    }).catch(() => {});
    run.finished.finally(() => {
      drawn.forEach(a => a.cancel());
      if (moving === run) { moving = null; two.style.viewTransitionName = ''; }
    });
  };

  const show = () => {
    const id = past[here];
    two.innerHTML = bar(`crabrowser.app/features#${id}`, `<button type="button" data-end aria-label="Close this pane">${svg(CROSS)}</button>`)
      + page(id, 'You’re in a Split View. Two pages, one tab: scroll each one, and drag the gap to resize.');
    $('[data-go="-1"]', two).disabled = !here;
    $('[data-go="1"]', two).disabled = here === past.length - 1;
    wake(two, 38);
    // The pane is already up: the page in it goes, leaving it white, and the next one loads in from the top down
    if (two.isConnected && !calm) load();
  };
  const load = () => {
    let at = 180;
    const come = (el, frames, duration, next) => { if (el) { el.animate(frames, { duration, delay: at, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.2,1)' }); at += next; } };
    const rise = [{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }];
    come($('.peek-show', two), [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], 320, 140);
    come($('.peek-frame .clip', two), rise, 320, 110);
    come($('.badge', two), [{ opacity: 0, scale: .5 }, { opacity: 1, scale: 1 }], 260, 70);
    [...$$('.peek-head,.peek-line,.peek-text li,.peek-keys', two)].forEach(el => come(el, rise, 280, 65));
    come($('.peek-tip', two), [{ opacity: 0 }, { opacity: 1 }], 220, 80);
    come($('.peek-foot', two), [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], 240, 0);
  };
  const go = id => { past = [...past.slice(0, here + 1), id]; here = past.length - 1; show(); };
  const open = (id, source) => {
    if (on) return go(id);
    on = true;
    from = source;
    share = .5;
    across = innerWidth < 700;
    past = [];
    go(id);
    const spot = source?.closest('section');
    glide(true, () => {
      keep(() => { root.classList.add('splitting'); place(); });
      // Asked for from its own part of the page, that part comes to the top of the pane
      if (spot?.id === 'split-view') scrollTo({ top: scrollY + spot.getBoundingClientRect().top - GAP - BAR - 40 + (across ? 30 : 0), behavior: 'instant' });
      document.body.append(one, gap, two);
      two.focus({ preventScroll: true });
    });
  };
  const end = () => {
    if (!on) return;
    on = false;
    glide(false, () => {
      one.remove(); two.remove(); gap.remove();
      keep(() => { root.classList.remove('splitting'); fit(0); Object.assign(document.body.style, { width: '', paddingBottom: '' }); });
      two.innerHTML = '';
      from?.isConnected && from.focus({ preventScroll: true });
    });
  };
  const resize = to => {
    const long = (across ? innerHeight : innerWidth) - 3 * GAP, least = Math.min(220, long * .35) / long;
    share = Math.min(Math.max(to, least), 1 - least);
    // Let go near the middle, it finds it
    if (Math.abs(share - .5) * long < 12) share = .5;
    keep(() => place());
  };
  let due = 0;
  gap.addEventListener('pointerdown', e => { gap.setPointerCapture(e.pointerId); e.preventDefault(); });
  gap.addEventListener('pointermove', e => {
    if (!gap.hasPointerCapture(e.pointerId)) return;
    cancelAnimationFrame(due);
    due = requestAnimationFrame(() => resize(((across ? e.clientY : e.clientX) - 1.5 * GAP) / ((across ? innerHeight : innerWidth) - 3 * GAP)));
  });
  gap.addEventListener('dblclick', () => resize(.5));
  gap.addEventListener('keydown', e => {
    const by = { ArrowLeft: -.05, ArrowUp: -.05, ArrowRight: .05, ArrowDown: .05 }[e.key];
    if (by) { e.preventDefault(); resize(share + by); }
  });
  document.addEventListener('click', e => {
    if (!on) return;
    const move = e.target.closest?.('.two [data-go]');
    if (move) { here += +move.dataset.go; show(); two.focus({ preventScroll: true }); }
    else if (e.target.closest?.('[data-end]')) end();
    else if (e.target.closest?.('[data-turn]')) keep(() => { across = !across; place(); });
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && on && !$('dialog[open]')) end(); });
  addEventListener('resize', () => on && keep(() => place()));
  return { open, get on() { return on; } };
})();

// A clip opens what it shows, as the link beside it does; the one at the top of the page shows Spaces
const shown = clip => $('[data-peek]', clip.closest('.show,figure,section'))?.dataset.peek || 'spaces';
document.addEventListener('click', e => {
  const link = e.target.closest?.('[data-peek]'), clip = !link && !e.target.closest?.('.hold') && e.target.closest?.('main .clip');
  const inside = !link && !e.target.closest?.('.hold,.badge') && (e.target.closest?.('.peek-frame .clip') || $('.clip', e.target.closest?.('.see')?.parentElement || document.createElement('i')));
  if (inside && !$('video', inside)?.controls) return Solo.open(inside);
  // With reduced motion a clip keeps the player's controls, and a click is theirs
  if (!link && (!clip || $('video', clip)?.controls)) return;
  const id = link ? link.dataset.peek : shown(clip), from = link || clip;
  // With the window split, everything opens in the second pane
  if (Split.on || link && 'split' in link.dataset) Split.open(id, from); else Peek.open(id, from);
});

// Share: the link opens this page with the same Peek on it. A phone shows its own share sheet; elsewhere the link is copied.
const HOME = window.HOME || location.href.split(/[?#]/)[0];
const copy = async text => {
  try { await navigator.clipboard.writeText(text); return true; } catch {}
  const field = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
  field.style.cssText = 'position:fixed;opacity:0';
  // Inside the dialog, or it can't be selected while that is open
  ($('dialog[open]') || document.body).append(field);
  field.select();
  const done = document.execCommand('copy');
  field.remove();
  return done;
};
document.addEventListener('click', async e => {
  const button = e.target.closest?.('[data-share]');
  if (!button) return;
  const id = button.dataset.share, url = `${HOME}#peek/${id}`, label = $('span', button);
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { return await navigator.share({ title: `${FEATURES[id][0]} in Cra`, url }); } catch (error) { if (error.name === 'AbortError') return; }
  }
  const done = await copy(url);
  button.focus({ preventScroll: true });
  if (!done) return void prompt('Copy this link', url);
  label.textContent = 'Link copied';
  button.classList.add('done');
  clearTimeout(button.timer);
  button.timer = setTimeout(() => { label.textContent = 'Share'; button.classList.remove('done'); }, 2000);
});
const arrive = () => {
  const id = location.hash.match(/^#peek\/([\w-]+)$/)?.[1];
  if (!id || !Object.hasOwn(FEATURES, id)) return;
  // The address is the plain page again, so a reload after closing doesn't open it once more
  history.replaceState(history.state, '', location.pathname + location.search);
  if (Split.on) return Split.open(id);
  const link = $(`main [data-peek="${id}"]`);
  link?.scrollIntoView({ block: 'center', behavior: 'instant' });
  Peek.open(id, link);
};
addEventListener('hashchange', arrive);
arrive();
