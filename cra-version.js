// Cra's C and a version number, built block by block from the bottom up, in the C's own round line. No dependencies.
// Usage: <cra-version value="1.0.7"></cra-version>. Any digits and dots will do; `bare` leaves out the C; `look="outline"` draws only its contour,
// in the text colour. It builds itself when it comes on the page, and again at .play().
(() => {
  const { PI, sin, cos, min, max, exp, hypot, floor } = Math;
  const clamp = x => min(1, max(0, x)), mix = (a, b, p) => a + (b - a) * p, smooth = x => (x = clamp(x), x * x * (3 - 2 * x));
  const Y = '#f6c34a', G = '#4fbe7e', R = '#f0574f', B = '#3f6df5', TALL = 36;

  // ---- The glyphs. Coordinates are of the middle of a line 12 thick, from 0 at the top to 36 at the foot, as in the icon's C.
  const arc = (x, y, rx, ry, from, to) => Array.from({ length: 41 }, (_, i) => { const a = mix(from, to, i / 40) * PI / 180; return [x + rx * cos(a), y + ry * sin(a)]; });
  const bend = (a, b, c, d) => Array.from({ length: 41 }, (_, i) => { const t = i / 40, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
  // The strokes of each glyph, and along each stroke its blocks: colour, when it comes (0 first), its part of the line, and
  // whether it grows from the far end. How much of its stroke a block takes can be changed: SIZES, in parts of a whole.
  const STROKES = {
    C: [36, [[Y, 0, arc(18, 18, 18, 18, 52, 117)], [G, 1, arc(18, 18, 18, 18, 117, 181)], [R, 2, arc(18, 18, 18, 18, 181, 245)], [B, 3, arc(18, 18, 18, 18, 245, 308)]]],
    0: [27, 'closed', [[Y, 0, arc(13.5, 18, 13.5, 18, 41, 139)], [G, 1, arc(13.5, 18, 13.5, 18, 139, 219)], [B, 2.8, arc(13.5, 18, 13.5, 18, 219, 321)], [R, 1.6, arc(13.5, 18, 13.5, 18, 321, 401), 'back']]],
    1: [11, [[Y, 0, [[11, 36], [11, 23.5]]], [R, 1, [[11, 23.5], [11, 8.5]]], [B, 2, [[11, 8.5], [11, 0], [0, 7]]]]],
    2: [25, [[Y, 0, [[25, 36], [0, 36]]], [G, 1, [[0, 36], [19.6, 21.7]]], [R, 2, arc(12.5, 12, 12, 12, 53.8, -55)], [B, 3, arc(12.5, 12, 12, 12, -55, -168)]]],
    3: [25, [[Y, 0, arc(12, 26, 13, 10, 152, 55)], [G, 1, arc(12, 26, 13, 10, 55, -45)], [R, 2, [...arc(12, 26, 13, 10, -45, -84), ...arc(12, 8.5, 11.5, 8.5, 84, -49)]], [B, 3, arc(12, 8.5, 11.5, 8.5, -49, -152)]]],
    4: [27, [[Y, 0, [[20, 36], [20, 25.5]]], [R, 3, [[20, 25.5], [20, 13]]]], [[G, 1, [[27, 25], [2.5, 25]]], [B, 2, [...bend([2, 25], [-2, 25], [-1, 22], [0, 20]), [8, 0]]]]],
    5: [25, [[Y, 0, arc(12, 24, 13, 12, 148, 63)], [G, 1, arc(12, 24, 13, 12, 63, -59)], [R, 2, [...arc(12, 24, 13, 12, -59, -132), [3.2, 0]]], [B, 3, [[3.2, 0], [21, 0]]]]],
    6: [26, [[R, 2, arc(13, 24, 13, 12, -146, 39), 'back'], [Y, 0, arc(13, 24, 13, 12, 39, 143)], [G, 1, [...arc(13, 24, 13, 12, 143, 180), ...bend([0, 24], [0, 18], [2, 13], [5.2, 9.5])]], [B, 3, bend([5.2, 9.5], [8.5, 5], [13, 1], [19, 0])]]],
    7: [25, [[Y, 0, bend([7, 36], [7.5, 31], [9, 26], [11.7, 21.5])], [R, 1, bend([11.7, 21.5], [15, 15], [22, 9], [25, 0])], [B, 2, [[25, 0], [0, 0]]]]],
    8: [27, 'closed', [[Y, 0, arc(13.5, 26.5, 13.5, 9.5, 27, 153)], [G, 1, [...arc(13.5, 26.5, 13.5, 9.5, 153, 248), ...arc(13.5, 8.5, 11.5, 8.5, 68, -25)]], [B, 3, arc(13.5, 8.5, 11.5, 8.5, -25, -155)], [R, 2, [...arc(13.5, 8.5, 11.5, 8.5, 205, 112), ...arc(13.5, 26.5, 13.5, 9.5, -68, 27)], 'back']]],
    9: [26, [[Y, 0, bend([7, 36], [13, 35], [18, 31], [20.8, 26.5])], [G, 1, [...bend([20.8, 26.5], [24, 23], [26, 18], [26, 12]), ...arc(13, 12, 13, 12, 0, -37)]], [B, 3, arc(13, 12, 13, 12, -37, -141), 'back'], [R, 2, arc(13, 12, 13, 12, 219, 37), 'back']]],
    '.': [0, [[G, 0, [[0, 36], [0, 36]]]]],
  };
  const measure = points => {
    const sum = [0];
    for (let i = 1; i < points.length; i++) sum.push(sum[i - 1] + hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    return { points, sum, long: sum.at(-1) };
  };
  const between = ({ points, sum }, a, b) => {
    const at = s => { let i = 1; while (i < sum.length - 1 && sum[i] < s) i++; const k = clamp((s - sum[i - 1]) / (sum[i] - sum[i - 1] || 1)); return [0, 1].map(n => mix(points[i - 1][n], points[i][n], k)); };
    return [at(a), ...points.filter((_, i) => sum[i] > a && sum[i] < b), at(b)];
  };

  // ---- What can be adjusted: the values approved on 2026-12-28
  const SET = {
    speed: 1.3, beat: .04, next: .15, grow: .36, rush: 1.6, swell: 0, push: .13, wobble: 6, calm: 13.6, bud: .67, hop: 1,
    line: 12, overlap: 3, edge: 1.9, space: 16.3, word: 27, optical: 1.05,
  };
  const strokesOf = c => STROKES[c].slice(1).filter(x => x !== 'closed');
  const SIZES = {
    C: [[.254, .25, .25, .246]], 0: [[.3634, .3542, .0924, .19]], 1: [[.3477, .4173, .235]], 2: [[.17, .3336, .2823, .2141]], 3: [[.1601, .2941, .43, .1158]],
    4: [[.405, .595], [.475, .525]], 5: [[.181, .225, .3278, .2662]], 6: [[.2155, .3324, .205, .2472]], 7: [[.2149, .28, .5051]],
    8: [[.1563, .2942, .1595, .39]], 9: [[.265, .1933, .2783, .2634]],
  };
  // Pairs set by hand: how much further apart (or closer, below 0) than the eye's rule puts them, as in { '1.': -2 }
  const PAIRS = { '7.': -7, C7: -2.25, '.0': 2.5 };
  const DEFAULTS = JSON.stringify({ set: SET, sizes: SIZES, pairs: PAIRS });

  let shapes = {};
  const shape = c => shapes[c] ||= (() => {
    const wide = STROKES[c][0], closed = STROKES[c].includes('closed'), out = [];
    strokesOf(c).forEach((blocks, n) => {
      if (c === '.') return out.push({ color: blocks[0][0], at: 0, ...measure(blocks[0][2]) });
      const one = blocks.flatMap(b => b[2]), path = measure(closed ? [...one, ...one, ...one] : one), long = measure(one).long, from = closed ? path.long / 3 : 0;
      const parts = SIZES[c][n], all = parts.reduce((a, b) => a + b);
      let s = 0;
      blocks.forEach(([color, at, , back], i) => {
        const a = s, b = s += parts[i] / all * long, lap = SET.overlap / 2;
        const line = between(path, from + (closed || i ? a - lap : a), from + (closed || i < blocks.length - 1 ? b + lap : b));
        out.push({ color, at, ...measure(back ? line.reverse() : line) });
      });
    });
    // Drawn in the order they come, so the later ones lie on top
    return { wide, blocks: out.sort((a, b) => a.at - b.at) };
  })();

  // ---- The room between two glyphs. First the eye's rule: the more air their facing sides leave, the closer they stand.
  // Then what the pairs set by hand teach: every other pair takes after them, as far as its sides look like theirs.
  const DEEP = 10;
  let sides = {}, gaps = {}, lesson = null;
  // How far back a glyph's side lies at each height, from its box: 0 touches it
  const side = (c, right) => sides[c + right] ||= (() => {
    const wide = STROKES[c][0], half = 6, points = strokesOf(c).flatMap(blocks => { const m = measure(blocks.flatMap(b => b[2])); return Array.from({ length: 90 }, (_, i) => between(m, m.long * i / 89, m.long * i / 89)[0]); });
    return { points, deep: Array.from({ length: 25 }, (_, i) => {
      const y = -6 + i * 2, xs = points.filter(p => Math.abs(p[1] - y) < half).map(p => { const out = Math.sqrt(half * half - (p[1] - y) ** 2); return right ? wide + half - p[0] - out : p[0] - out + half; });
      return min(DEEP, xs.length ? Math.min(...xs) : DEEP);
    }) };
  })();
  const mean = list => list.reduce((a, b) => a + b, 0) / list.length;
  const air = (a, b) => { const r = side(a, 1).deep, l = side(b, 0).deep; return mean(r.map((x, i) => min(DEEP, x + l[i]))); };
  const eye = (a, b) => (a === 'C' ? SET.word : SET.space) + SET.optical * (air('0', '0') - air(a, b));
  const unlike = (p, q) => mean(p.map((x, i) => (x - q[i]) ** 2));
  const alike = (a, b) => {
    const r = exp(-unlike(side(a[0], 1).deep, side(b[0], 1).deep) / 9), l = exp(-unlike(side(a[1], 0).deep, side(b[1], 0).deep) / 9);
    return .1 + .35 * r + .35 * l + .2 * r * l;
  };
  const learn = () => {
    const known = Object.keys(PAIRS), n = known.length, m = known.map((a, i) => [...known.map((b, j) => alike(a, b) + (i === j ? .05 : 0)), PAIRS[a]]);
    for (let i = 0; i < n; i++) {
      let top = i;
      for (let k = i + 1; k < n; k++) if (Math.abs(m[k][i]) > Math.abs(m[top][i])) top = k;
      [m[i], m[top]] = [m[top], m[i]];
      for (let k = 0; k < n; k++) if (k !== i) { const f = m[k][i] / m[i][i]; for (let j = i; j <= n; j++) m[k][j] -= f * m[i][j]; }
    }
    return known.map((pair, i) => [pair, m[i][n] / m[i][i]]);
  };
  // What a pair is moved by, set by hand or learned
  const shift = pair => PAIRS[pair] ?? (lesson ||= learn()).reduce((sum, [known, weight]) => sum + weight * alike(pair, known), 0);
  const gap = (a, b) => gaps[a + b] ??= (() => {
    let room = eye(a, b) + shift(a + b);
    // Left to itself, no pair touches
    if (!(a + b in PAIRS)) {
      const wide = STROKES[a][0], least = SET.line + SET.edge * 2 + 1.2;
      while (room < 60 && side(a, 1).points.some(p => side(b, 0).points.some(q => hypot(q[0] + wide + room - p[0], q[1] - p[1]) < least))) room += .25;
    }
    return room;
  })();

  // ---- When each block comes, and what the ones already there feel of it
  const layout = (value, bare) => {
    const text = (bare ? '' : 'C') + [...value].filter(c => STROKES[c] && (bare || c !== 'C')).join(''), next = SET.next * min(1, 7 / text.length), blocks = [];
    let x = 0, last = 0;
    [...text].forEach((c, i) => {
      const { wide, blocks: own } = shape(c), start = i ? SET.next + next * i : 0;
      own.forEach(block => { const at = start + block.at * SET.beat; last = max(last, at); blocks.push({ ...block, x, at, glyph: i, dot: c === '.' }); });
      x += wide + (i < text.length - 1 ? gap(c, text[i + 1]) : 0);
    });
    return { blocks, wide: x, end: last + SET.grow + 8 / SET.calm };
  };
  const EDGE = 11; // room around for the bounce
  const knock = z => z <= 0 ? 0 : exp(-SET.calm * z) * sin(SET.wobble * z);
  // How long and how thick a block is at the time t
  const state = (b, all, t) => {
    const s = t - b.at;
    if (s <= 0) return null;
    // It buds as a ball, runs along its line, fast and then slower, and swells as it stops
    const size = 1 - (1 - clamp(s / .13)) ** 3, run = clamp((s - .03) / SET.grow), p = 1 - (1 - run) ** SET.rush;
    let fat = SET.swell * knock(s - SET.grow * .55);
    for (const o of all) if (o !== b && o.glyph === b.glyph && o.at > b.at) fat += SET.push * knock(s - (o.at - b.at) - .04);
    if (b.dot) return { size: size * (1 + 1.5 * SET.swell * knock(s - .08)), p: 0, y: -SET.hop * (max(0, sin(PI * clamp((s - .1) / .34))) + .27 * max(0, sin(PI * clamp((s - .44) / .2)))) };
    return { size: size * max(.2, 1 + fat) * mix(SET.bud, 1, smooth(run * 1.4)), p, y: 0 };
  };
  const trace = (c, b, p) => {
    const long = max(.01, b.long * p);
    c.beginPath();
    c.moveTo(...b.points[0]);
    if (!b.long) return c.lineTo(b.points[0][0] + .01, b.points[0][1]);
    for (let i = 1; i < b.points.length; i++) {
      if (b.sum[i] < long) { c.lineTo(...b.points[i]); continue; }
      const k = (long - b.sum[i - 1]) / (b.sum[i] - b.sum[i - 1] || 1);
      c.lineTo(mix(b.points[i - 1][0], b.points[i][0], k), mix(b.points[i - 1][1], b.points[i][1], k));
      break;
    }
  };

  const every = new Set();
  class CraVersion extends HTMLElement {
    static observedAttributes = ['value', 'look'];
    // `set`, `sizes` and `pairs` can be changed in place; `refresh()` then shows it everywhere
    static set = SET;
    static sizes = SIZES;
    static pairs = PAIRS;
    static shift = shift;
    static blocks = c => strokesOf(c).map(blocks => blocks.map(([color, at]) => ({ color, at })));
    static defaults = () => JSON.parse(DEFAULTS);
    // The number alone, as SVG no wider and no taller than asked, its middle at 0 0: in one `ink`, or without one in the
    // C's four colours, with `gap` between its blocks. With `dots`, which can say how
    // wide, it is a row of them, as the dotted C on a seal.
    static svg(value, wide, tall, ink, gap, dots) {
      const { blocks, wide: long } = layout(value, true), line = SET.line, k = min(wide / (long + line), tall / (TALL + line));
      const draw = b => {
        const d = 'M' + b.points.map(p => `${(p[0] + b.x).toFixed(2)} ${p[1].toFixed(2)}`).join('L') + (b.long ? '' : 'h.01'), color = ink || b.color;
        if (dots) { const n = max(1, Math.round(b.long / 7.5)); return `<path d="${d}" stroke="${color}" stroke-width="${dots === true ? 5.2 : dots}" stroke-dasharray="0 ${(b.long / n || 1).toFixed(3)}"/>`; }
        return `<path d="${d}" stroke="${gap}" stroke-width="${line + 2.600}"/><path d="${d}" stroke="${color}" stroke-width="${line}"/>`;
      };
      return `<g transform="scale(${k.toFixed(4)}) translate(${(-long / 2).toFixed(2)} ${-TALL / 2})" fill="none" stroke-linecap="round" stroke-linejoin="round">${blocks.map(draw).join('')}</g>`;
    }
    // The lines the number is drawn along, for lettering of another kind
    static lines(value) {
      const { blocks, wide } = layout(value, true);
      return { wide, tall: TALL, lines: blocks.map(b => ({ points: b.points.map(p => [p[0] + b.x, p[1]]), long: b.long, color: b.color, glyph: b.glyph })) };
    }
    static refresh() { shapes = {}; gaps = {}; lesson = null; every.forEach(one => { one.set(); one.draw(); }); }
    disconnectedCallback() { every.delete(this); cancelAnimationFrame(this.frame); }
    connectedCallback() {
      every.add(this);
      if (!this.canvas) {
        this.named = this.hasAttribute('aria-label');
        const root = this.attachShadow({ mode: 'open' });
        root.innerHTML = '<style>:host{display:inline-block;max-width:100%;line-height:0}canvas{display:block;width:100%;height:auto}</style><canvas aria-hidden="true"></canvas>';
        this.canvas = root.lastChild;
        this.at = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1e9 : 0;
        new ResizeObserver(() => this.draw()).observe(this);
      }
      this.set();
      if (!this.hasAttribute('wait')) this.play(); else this.draw();
    }
    attributeChangedCallback() { if (this.canvas) { this.set(); this.draw(); } }
    set() {
      this.plan = layout(this.getAttribute('value') || '', this.hasAttribute('bare'));
      this.setAttribute('role', 'img');
      if (!this.named) this.setAttribute('aria-label', `Cra ${this.getAttribute('value') || ''}`);
      this.box = [this.plan.wide + SET.line + EDGE * 2, TALL + SET.line + EDGE * 2];
      this.canvas.style.aspectRatio = this.box.join('/');
      // As tall as its letters, whatever the number: set its height with font-size
      this.style.width = `${this.box[0] / this.box[1]}em`;
    }
    // From nothing; `done` runs once it is still
    play(done) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { this.at = 1e9; this.draw(); return done?.(); }
      cancelAnimationFrame(this.frame);
      this.at = 0;
      let last = 0;
      const step = now => {
        this.at += last ? min(.05, (now - last) / 1000) * SET.speed : 0;
        last = now;
        this.draw();
        if (this.at < this.plan.end) this.frame = requestAnimationFrame(step); else { this.at = 1e9; this.draw(); done?.(); }
      };
      this.frame = requestAnimationFrame(step);
    }
    // One moment of it, in seconds
    seek(t) { cancelAnimationFrame(this.frame); this.at = t; this.draw(); }
    draw() {
      const { canvas, plan, box } = this, wide = this.clientWidth, sharp = min(3, devicePixelRatio || 1);
      if (!wide) return;
      const w = Math.round(wide * sharp), h = Math.round(wide * box[1] / box[0] * sharp);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const c = canvas.getContext('2d'), k = w / box[0], out = this.getAttribute('look') === 'outline';
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, w, h);
      c.lineCap = c.lineJoin = 'round';
      const now = plan.blocks.map(b => [b, state(b, plan.blocks, this.at)]).filter(([, s]) => s);
      const stroke = (b, s, extra, color) => {
        const width = SET.line * s.size + extra;
        if (width <= 0) return;
        c.setTransform(k, 0, 0, k, (b.x + EDGE + SET.line / 2) * k, (EDGE + SET.line / 2 + s.y) * k);
        c.lineWidth = width;
        c.strokeStyle = color;
        trace(c, b, s.p);
        c.stroke();
      };
      if (out) {
        const ink = getComputedStyle(this).color;
        now.forEach(([b, s]) => {
          c.globalCompositeOperation = 'source-over'; stroke(b, s, 1.200 * min(1, s.size), ink);
          c.globalCompositeOperation = 'destination-out'; stroke(b, s, -1.200, '#000');
        });
      } else {
        // White under it all, and the colours over one another as in the icon
        now.forEach(([b, s]) => stroke(b, s, SET.edge * 2 * min(1, s.size), '#fff'));
        c.globalCompositeOperation = 'multiply';
        now.forEach(([b, s]) => stroke(b, s, 0, b.color));
      }
      c.globalCompositeOperation = 'source-over';
    }
  }
  customElements.define('cra-version', CraVersion);
})();
