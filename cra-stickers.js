// The version's stickers: one oval with the wave of the site's dividers for an edge, in several colours, letterings and words, some
// with a light texture. `CraStickers.art(id, version)` draws one, `used` lists them in the order
// What's New goes through them, one to a release.
const CraStickers = (() => {
  const V = customElements.get('cra-version'), CREAM = '#fffcec', BLUE = '#3139fb';
  const { sin, cos, PI, min, max, abs, hypot, floor } = Math;
  let n = 0;

  // The divider's wave, 17 long and 4 high, bent round a shape in a whole number of turns
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const along = (d, many) => { probe.setAttribute('d', d); const long = probe.getTotalLength(); return Array.from({ length: many }, (_, i) => { const p = probe.getPointAtLength(long * i / many); return [p.x, p.y]; }); };
  const waved = (d, turn = 17.4, high = 2) => {
    probe.setAttribute('d', d);
    const turns = Math.round(probe.getTotalLength() / turn), many = turns * 14, at = along(d, many);
    return 'M' + at.map(([x, y], i) => {
      const a = at[(i + many - 3) % many], b = at[(i + 3) % many], tx = b[0] - a[0], ty = b[1] - a[1], l = hypot(tx, ty) || 1, out = high * cos(2 * PI * i / 14);
      return `${(x + ty / l * out).toFixed(2)} ${(y - tx / l * out).toFixed(2)}`;
    }).join('L') + 'Z';
  };
  let path;
  const outline = () => path ||= waved('M155 65a75 59 0 1 1-150 0a75 59 0 1 1 150 0z');

  // ---- Textures, drawn once each. `ink` is how much white (or black, below 0) lies on a point,
  // `paint` draws on top; both measure in the sticker's 160 by 130.
  const rand = (x, y = 0, s = 0) => { const v = sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - floor(v); };
  const soft = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const noise = (x, y, s = 0) => { const i = floor(x), j = floor(y), u = soft(x - i), v = soft(y - j); return mix(mix(rand(i, j, s), rand(i + 1, j, s), u), mix(rand(i, j + 1, s), rand(i + 1, j + 1, s), u), v); };
  const cloud = (x, y, s = 0) => noise(x, y, s) * .55 + noise(x * 2.1, y * 2.1, s + 1) * .28 + noise(x * 4.3, y * 4.3, s + 2) * .17;
  const hairs = (many, long, colors, wide = .3) => c => { for (let i = 0; i < many; i++) { const x = rand(i, 1) * 160, y = rand(i, 2) * 130, a = rand(i, 3) * 7, l = long * (.5 + rand(i, 4)), b = a + (rand(i, 5) - .5) * 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + cos(a) * l / 2, y + sin(a) * l / 2, x + cos(b) * l, y + sin(b) * l); c.lineWidth = wide; c.strokeStyle = colors[i % colors.length]; c.stroke(); } };
  const TEXTURES = {
    fibres: { ink: (x, y) => (cloud(x / 16, y / 16) - .5) * .3, paint: hairs(300, 7, ['#3139fb66', '#5a3a0044', '#ffffffaa']) },
    linen: { ink: (x, y) => sin(x * 2 * PI / 1.5) * .15 * (.4 + noise(x * .7, y * .12)) + sin(y * 2 * PI / 1.5) * .15 * (.4 + noise(x * .12, y * .7, 3)) + (noise(x * .1, y * 1.4, 5) > .82 ? .12 : 0) - (noise(x * 1.4, y * .1, 7) > .84 ? .12 : 0) },
  };
  const skins = {};
  const skin = name => skins[name] ||= (() => {
    const Q = 2, W = 160 * Q, H = 130 * Q, sheet = document.createElement('canvas'), c = sheet.getContext('2d'), { ink, paint } = TEXTURES[name];
    sheet.width = W; sheet.height = H;
    const image = c.createImageData(W, H), d = image.data;
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
      const t = ink(x / Q, y / Q) + (rand(x, y, 3) - .5) * .07;
      d[i] = d[i + 1] = d[i + 2] = t > 0 ? 255 : 0; d[i + 3] = min(.8, abs(t)) * 255;
    }
    c.putImageData(image, 0, 0);
    if (paint) { c.scale(Q, Q); paint(c); }
    // A short address for it, since each sticker names it
    const raw = atob(sheet.toDataURL('image/webp', .9).split(',')[1]);
    return URL.createObjectURL(new Blob([Uint8Array.from(raw, one => one.charCodeAt(0))]));
  })();

  // ---- Badly stuck: the creases that ran in from the edge, a pleat where the paper went over itself, air left under it and
  // the paper's own waves, lit from the top left. `puffy` is the air that is patted out once it is on.
  const relief = {};
  const creased = (seed, puffy) => relief[`${seed}${puffy}`] ||= (() => {
    const Q = 4, W = 160 * Q, H = 130 * Q, at = n => rand(n, seed, puffy ? 9 : 4), high = new Float32Array(W * H);
    const folds = puffy ? [] : Array.from({ length: 7 }, (_, i) => {
      // From a point of the rim, inwards; the first is the pleat
      const a = (i / 7 + at(i) * .1) * 2 * PI + seed, x = 80 + cos(a) * 77, y = 65 + sin(a) * 61, to = Math.atan2(65 - y, 80 - x) + (at(i + 10) - .5) * 1.3;
      return { x, y, c: cos(to), s: sin(to), long: (i ? 20 + at(i + 20) * 34 : 52), wide: i ? 1 + at(i + 30) * 1.5 : 3.4, up: i ? 1.5 + at(i + 40) * 1.4 : 4.2, bend: (at(i + 50) - .5) * .016, pleat: !i };
    });
    const domes = Array.from({ length: puffy ? 9 : 5 }, (_, i) => {
      const a = at(i + 60) * 7, far = .3 + at(i + 70) * .5, r = puffy ? 6 + at(i + 80) * 9 : 2.600 + at(i + 80) * 4;
      return { x: 80 + cos(a) * 77 * far, y: 65 + sin(a) * 61 * far, r, thin: .55 + at(i + 90) * .4, turn: at(i + 100) * 3, up: r * (puffy ? .3 : .34) };
    });
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
      const px = x / Q, py = y / Q;
      let h = puffy ? 0 : cloud(px / 30, py / 30, seed) * 3.2;
      for (const f of folds) {
        const u = (px - f.x) * f.c + (py - f.y) * f.s, t = u / f.long;
        if (t < -.1 || t > 1) continue;
        const v = (py - f.y) * f.c - (px - f.x) * f.s - f.bend * u * u, fade = (1 - max(t, 0)) ** .8, w = f.wide * (.45 + .55 * fade);
        if (abs(v) < w * 7) h += f.up * fade * (f.pleat && v < 0 ? Math.exp(v * 3) : Math.exp(-abs(v) / w));
      }
      for (const d of domes) {
        const gx = px - d.x, gy = py - d.y;
        if (abs(gx) > d.r * 2 || abs(gy) > d.r * 2) continue;
        const u = (gx * cos(d.turn) + gy * sin(d.turn)) / d.r, v = (gy * cos(d.turn) - gx * sin(d.turn)) / d.r / d.thin, k = 1 - u * u - v * v;
        if (k > 0) h += d.up * k * k;
      }
      high[i] = h;
    }
    const sheet = document.createElement('canvas'), c = sheet.getContext('2d');
    sheet.width = W; sheet.height = H;
    const image = c.createImageData(W, H), d = image.data;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x, light = ((high[i + 1] - high[i - 1]) * .62 + (high[i + W] - high[i - W]) * .78) * Q / 2, o = i * 4;
      if (light > 0) { d[o] = d[o + 1] = d[o + 2] = 255; d[o + 3] = min(.85, light * .75) * 255; }
      else { d[o] = 12; d[o + 1] = 10; d[o + 2] = 62; d[o + 3] = min(.62, -light * .5) * 255; }
    }
    c.putImageData(image, 0, 0);
    const raw = atob(sheet.toDataURL('image/webp', .92).split(',')[1]);
    return URL.createObjectURL(new Blob([Uint8Array.from(raw, one => one.charCodeAt(0))]));
  })();

  // ---- Letterings and words
  // The words follow the edge as on the seals of the features page; they are set tighter where they would not fit
  const arcs = (top, foot, ink) => {
    const id = ++n, line = (d, k, text, room) => { const size = Math.min(13.4, room / (text.length * .74)); return `<path id="a${id}${k}" d="${d}" fill="none"/><text text-anchor="middle" fill="${ink}" style="font:${size.toFixed(2)}px 'Space Mono',monospace;letter-spacing:.1em" stroke="${ink}" stroke-width=".35"><textPath href="#a${id}${k}" startOffset="50%">${text}</textPath></text>`; };
    return line('M17 65A63 45 0 0 1 143 65', 0, top, 150) + line('M7.500 65A72.500 55 0 0 0 152.500 65', 1, foot, 165);
  };
  const star = (x, y, ink, o = .5) => `<path transform="translate(${x} ${y})" d="M0-4.200Q.7-.7 4.200 0 .7.7 0 4.200-.7.7-4.200 0-.7-.7 0-4.200Z" fill="${ink}" opacity="${o}"/>`;
  // ---- Other letterings, each fitted into `wide` by `tall` around 0 0
  const fit = (w, h, wide, tall, art, pad = 0) => { const k = Math.min(wide / (w + pad), tall / (h + pad)); return `<g transform="translate(80 65) scale(${k.toFixed(4)}) translate(${(-w / 2).toFixed(2)} ${(-h / 2).toFixed(2)})" fill="none" stroke-linecap="round" stroke-linejoin="round">${art}</g>`; };
  // Figtree, rounded by a round stroke around it. `coats`, from the back, are [fill, stroke, its width, dashes, dx, dy]
  const pen = document.createElement('canvas').getContext('2d');
  const type = (v, wide, tall, weight, coats, pad = 14, space = 0) => {
    pen.font = `${weight} 60px Figtree`;
    const w = pen.measureText(v).width + space * (v.length - 1), h = 42;
    return fit(w, h, wide, tall, coats.map(([fill, stroke, width, dash = '', dx = 0, dy = 0]) => `<text x="${dx}" y="${h + dy}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ''} style="font:${weight} 60px Figtree;letter-spacing:${space}px">${v}</text>`).join(''), pad);
  };
  const num = (v, wide, tall, ...look) => `<g transform="translate(80 65)">${V.svg(v, wide, tall, ...look)}</g>`;
  const words = (top, foot, ink) => arcs(top, foot, ink) + star(14.8, 66, ink) + star(145.2, 66, ink);
  const sized = (k, art) => `<g transform="translate(80 65) scale(${k}) translate(-80 -65)">${art}</g>`;
  // id: [name, texture or '', tilt, [paper, edge, how wide], what is on it, how much of the texture shows]
  const ALL = {
    avesso: ['Do avesso', '', -9, [BLUE, CREAM, 2], v => words('YOU’LL LOVE', 'THIS ONE TOO', CREAM) + num(v, 100, 46, CREAM, BLUE, 6)],
    cores: ['Pontos nas quatro cores', '', 9, [CREAM, BLUE], v => words('HELLO, YOU', 'LOOKING NEW', BLUE) + num(v, 102, 46, '', CREAM, 7.2)],
    linho: ['Contorno em pontinhos', 'linen', -9, [CREAM, BLUE], v => words('MADE WITH', 'TOO MANY TABS', BLUE) + type(v, 104, 44, 900, [['none', BLUE, 3.6, '0 5']], 6, 5), .4],
    moldura: ['Moldura pontilhada', 'fibres', -9, [CREAM, BLUE], v => `<ellipse cx="80" cy="65" rx="72.500" ry="56.500" fill="none" stroke="${BLUE}" stroke-width="2.200" stroke-linecap="round" stroke-dasharray="0 5.450"/>` + sized(.87, arcs('SO FRESH', 'SO CRA', BLUE)) + num(v, 96, 42, BLUE, CREAM, 6), .45],
    creme: ['Creme pontilhado', '', 9, [CREAM, BLUE], v => words('YOU’LL LOVE', 'THIS ONE', BLUE) + num(v, 100, 46, BLUE, CREAM, 6)],
  };

  // The paper, its texture, what is printed on it, and a little of the texture over that too
  const art = (id, version, turn) => {
    const [, texture, , [paper, edge, wide = 1.5], print, much] = ALL[id], k = ++n, d = outline();
    return `<clipPath id="edge${k}"><path d="${d}"/></clipPath><path d="${d}" fill="${paper}"/>${texture && `<g clip-path="url(#edge${k})" opacity="${much}"><image id="skin${k}" href="${skin(texture)}" width="160" height="130" preserveAspectRatio="none"/></g>`}
      ${sized(.94, print(version))}${texture && `<g clip-path="url(#edge${k})" opacity="${.2 * much}" pointer-events="none"><use href="#skin${k}"/></g>`}<path d="${d}" fill="none" stroke="${edge}" stroke-width="${wide}" stroke-linejoin="round"/>${turn === undefined ? '' : [0, 1].map(puffy => `<g clip-path="url(#edge${k})"${puffy ? ' class="air"' : ''} pointer-events="none"><image href="${creased(turn, puffy)}" width="160" height="130" preserveAspectRatio="none"/></g>`).join('')}`;
  };
  // Which corner did not stick, and how much of it stays up
  const loose = turn => { const a = .5 + rand(turn, 8) * .5; return `${cos(a).toFixed(3)} ${sin(a).toFixed(3)} 8`; };
  // The four shades of its back, from the fold out
  const shade = (hex, to, k) => '#' + [1, 3, 5].map(i => Math.round(mix(parseInt(hex.slice(i, i + 2), 16), to, k)).toString(16).padStart(2, '0')).join('');
  const back = id => { const paper = ALL[id][3][0]; return [shade(paper, 0, .32), shade(paper, 255, .82), '#ffffff', shade(paper, 255, .66)]; };
  return {
    outline, art, back, loose, rim: () => along(outline(), 90).map(p => p.map(x => +x.toFixed(1))), tilt: id => ALL[id][2],
    used: Object.keys(ALL),
    ready: Promise.all([document.fonts.load('900 60px Figtree'), document.fonts.load('12px "Space Mono"')]),
  };
})();
