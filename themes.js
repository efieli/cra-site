// Themes: Cra's theme editor over a real window. The sums (the P3 colour wheel, the Oklab gradient, the third colour
// laid from the top down, the grain) are the ones in Cra's own SpaceColorWheel, SpaceGradient and NoiseTexture.
window.themeEditor = stage => {
  if (!stage) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, letGo = e => e.pointerType === 'mouse' && !e.buttons;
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
  let kept = null; // the theme as it was, while the ball goes round with it
  const pad = { key: ['#FBABBC', '#F6CAAA', '#FBABEB'], wheel: 'near', held: null, intensity: .934, noise: .3, texture: 'grain', mode: 'light' };
  let page = 1;

  // What is on show: three colours and their places on the wheel, and how much of the third one is in. Between two
  // themes it is a blend: colours cross in Oklab, knobs travel round the wheel the short way.
  const settled = () => {
    const key = pad.key.map(parse), spots = kept?.spots || knobSpots(), fill = list => [0, 1, 2].map(i => list[i] ?? list[0]);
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
    const over = [], stops = Array.from({ length: 9 }, (_, i) => shade(mix(under, fromOklab(mix(from, to, i / 8)), solid)));
    const base = stops.map((rgb, i) => `${css(rgb)} ${i * 9.5}%`);
    const out = [`linear-gradient(${135 + 45 * (now.lean ?? 0)}deg, ${base})`];
    if (!empty && now.third) {
      const rgb = shade(colours[2]).map(v => Math.round(clamp(v) * 255));
      out.unshift(`linear-gradient(${Array.from({ length: 9 }, (_, i) => {
        const r = .92 * (i / 8) ** .7, much = now.third * solid * r / (1 - r + solid * r);
        over.push([rgb.map(v => v / 255), much]);
        return `rgb(${rgb.join(' ')} / ${much.toFixed(4)})`;
      })})`);
    }
    return { image: out.join(','), stops, over, inky: night || (!now.live && luminance(stops[0]) < .46) };
  };

  // The same theme for the sidebar of the site (thread.js): light or dark words, whichever read better on it, and under them a
  // veil of black or white where neither would reach 4.5 to 1
  const contrast = (a, b) => { const [x, y] = [a, b].map(rgb => luminance(rgb.map(v => lin(clamp(v)))) + .05); return x > y ? x / y : y / x; };
  const forSite = theme => {
    const all = theme.stops.flatMap(s => theme.over.length ? [0, 4, 8].map(i => mix(s, ...theme.over[i])) : [s]), pale = [1, 1, 1], dark = [.09, .08, .13];
    const worst = (on, to, part) => Math.min(...all.map(s => contrast(on, mix(s, to, part)))), on = worst(pale, pale, 0) > worst(dark, dark, 0) ? pale : dark, to = on === pale ? [0, 0, 0] : [1, 1, 1];
    let part = 0; while (part < 1 && worst(on, to, part) < 4.5) part += .05;
    // The star of the sidebar: its gold, as much deeper or lighter as it takes to be seen everywhere on the theme (3 to 1)
    const gold = [.973, .835, .345], seen = c => Math.min(...all.map(s => contrast(c, mix(s, to, part)))), ends = [fromOklab([.42, .05, .09]), [1, .98, .88]];
    let star = on, step = 9; for (const end of ends) for (let i = 0; i <= 8; i++) { const c = fromOklab(mix(oklab(gold), oklab(end), i / 8)); if (seen(c) >= 3) { if (i < step) { step = i; star = c; } break; } }
    const veil = `rgb(${to.map(v => v * 255).join(' ')} / ${part.toFixed(2)})`;
    return { image: `linear-gradient(${veil},${veil}),${theme.image}`, flat: css(mix(theme.stops[2], to, part)), on: css(on), star: css(star) };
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
  const ed = document.createElement('div'), lit = 'lit' + document.querySelectorAll('.ed').length; // the page may have more than one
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
    <svg class="wave" viewBox="0 0 224 50" role="slider" tabindex="0" aria-label="Intensity" aria-valuemin="0" aria-valuemax="100"><defs><clipPath id="${lit}"><rect y="-10" height="70"/></clipPath></defs>
      <rect y="17.5" width="224" height="15" rx="7.5" fill="currentColor" opacity=".1"/><g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path class="faint"/><path class="lit" clip-path="url(#${lit})"/></g><rect class="thumb" fill="#fff" filter="drop-shadow(0 1px 1.5px #0003)"/></svg>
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
    if (mine && !kept) stage.wheel.site?.(now.count ? { ...forSite(theme), pad: { ...pad, key: [...pad.key] } } : null);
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
    $('clipPath rect', wave).setAttribute('width', x);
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
  let queued = 0, mine = false; // `mine`: somebody has chosen something here. The ball does not count
  const change = patch => { if (patch && !kept) mine = true; if (patch?.key) { stop(); trip = null; } Object.assign(pad, patch); queued ||= requestAnimationFrame(() => { queued = 0; render(); }); };

  // From the theme on show to another one
  const goTo = (patch, ms) => {
    const from = look();
    show = false; mine = true;
    Object.assign(pad, patch);
    trip = calm || !from.count ? null : { from, to: settled(), start: performance.now(), ms };
    render();
    const own = trip, step = () => {
      if (!own || trip !== own) return;
      if (performance.now() - own.start >= own.ms) trip = null;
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
  let show = !calm && !stage.hasAttribute('data-quiet'), inView = false, phase = .6, fade = -1.4, last = 0, running = false;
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
  // A finger on a control is the control's from the start: the browser does not take it for its own swipe back or forward, or a
  // scroll. On the bare pad only a sideways one is, so that the page can still be scrolled from there
  [...knobs, wave, dial].forEach(el => ['touchstart', 'touchmove'].forEach(type => el.addEventListener(type, e => e.cancelable && e.preventDefault(), { passive: false })));
  let finger = null;
  board.addEventListener('touchstart', e => { finger = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  board.addEventListener('touchmove', e => { const t = e.touches[0]; if (e.cancelable && Math.abs(t.clientX - finger[0]) > Math.abs(t.clientY - finger[1])) e.preventDefault(); }, { passive: false });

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
    stage.style.setProperty('--e', wide ? Math.max(k, parseFloat(getComputedStyle(stage).getPropertyValue('--least')) || .7) : k);
  };
  new ResizeObserver(fit).observe(stage); fit();

  // For whoever takes the first colour round the wheel from outside (thread.js)
  stage.wheel = {
    knob: knobs[0], card: ed,
    get ready() { return pad.key.length > 0 && !board.classList.contains('drag'); },
    get spot() { return [7.5 + parseFloat(knobs[0].style.left), 9 + parseFloat(knobs[0].style.top)]; }, // in the card's own points
    begin() { stop(); trip = null; kept = null; kept = { key: [...pad.key], held: pad.held, from: knobSpots(), all: pad.key.map(padHSB) }; },
    turn(by) { if (!kept) return; kept.spots = kept.from.map(([h, r]) => [h + by, r]); change({ held: null, key: kept.all.map(p => padHex({ ...p, h: p.h + by })) }); cancelAnimationFrame(queued); queued = 0; render(); }, // at once: the ball is right on top of it. Each colour goes round from its own place
    end(back = true) { if (kept && back) change({ key: kept.key, held: kept.held }); kept = null; },
    // `site` is called with the theme for the sidebar whenever somebody changes it (null: no colour left); `wear` puts back one chosen
    // before, `forget` lets the sidebar have its own colour again until the next change
    site: null, wear(was, quiet) { show = false; trip = null; kept = null; Object.assign(pad, was); mine = !quiet; render(); }, forget() { mine = false; },
    // At rest in the colours of the site: its own and the ones beside it on the wheel, with no show before the ball comes
    home(hex) { const held = padHSB(hex); this.wear({ key: around(held, 3, 'near'), wheel: 'near', held, intensity: .934, noise: .3, texture: 'grain', mode: 'light' }, true); },
  };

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
};
window.themeEditor(document.querySelector('.tryit'));
