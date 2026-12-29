// A camera over a clip: it moves in on the actions and goes with the cursor.
// Everything is worked out ahead, so any moment can be shown at once.
window.Zoom = (() => {
  const FPS = 60;

  // where the cursor is at a moment
  function cursor(track, t) {
    if (!track.length) return null;
    let i = 0;
    while (i < track.length - 1 && track[i + 1][0] <= t) i++;
    const a = track[i], b = track[i + 1];
    if (!b || t <= a[0]) return [a[1], a[2]];
    const k = (t - a[0]) / (b[0] - a[0]);
    return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  }

  // one [scale, x, y] per 1/60 s; x and y are the middle of what is seen.
  // The camera as one movement: closeness and place share the same progress, so the point it goes to runs straight to the
  // middle and never drifts away first. It sets off a little after the cursor does, and once there it goes with the cursor.
  function plan({ w, h, dur, hold = 0, track, zooms }) {
    dur += hold;
    const OUT = Math.min(.95, dur / 3), SOFT = .16,   // the last bit is always wide, so the loop has no jump
      wide = { s: 1, x: w / 2, y: h / 2 };
    const moves = [{ at: -9, long: 1, to: () => wide }];
    const zs = [...zooms].sort((p, q) => p.a - q.a);
    zs.forEach((z, i) => {
      const next = zs[i + 1], end = Math.max(z.a + .05, Math.min(z.b, dur - OUT)), IN = Math.min(1, Math.max(.4, end - z.a));
      // the cursor from where it is as the camera comes near, to where it is as the camera leaves, its corners rounded
      const from = Math.min(z.a + IN / 2, end), aim = t => {
        let x = 0, y = 0, sum = 0;
        for (let j = -8; j <= 8; j++) {
          const g = Math.exp(-j * j / 18), c = cursor(track, Math.min(Math.max(t + j / 3 * SOFT, from), end));
          x += c[0] * g; y += c[1] * g; sum += g;
        }
        return { s: z.s, x: x / sum + (z.ox || 0), y: y / sum + (z.oy || 0) };   // ox, oy: how far from the cursor it looks
      };
      moves.push({ at: z.a, long: IN, to: z.follow && track.length ? aim : () => z });
      // two close to each other: straight from one to the next
      if (!next || next.a > end + .9) moves.push({ at: end, long: OUT, to: () => wide });
    });
    const n = Math.ceil(dur * FPS) + 1, out = new Float32Array(n * 3);
    let k = 0, from = moves[0].to, now = wide;
    for (let i = 0; i < n; i++) {
      const t = i / FPS;
      while (moves[k + 1] && t >= moves[k + 1].at) {
        const old = moves[k], here = now;
        from = t >= old.at + old.long ? old.to : () => here;
        k++;
      }
      const m = moves[k], p = Math.min(1, (t - m.at) / m.long), e = p * p * p * (p * (p * 6 - 15) + 10), a = from(t), b = m.to(t);
      const s = Math.exp(Math.log(a.s) + Math.log(b.s / a.s) * e);
      // how far along the place is, for the closeness it has: what keeps the way straight
      const u = Math.abs(b.s / a.s - 1) < .01 ? e : (1 / a.s - 1 / s) / (1 / a.s - 1 / b.s);
      now = { s, x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
      out.set([now.s, now.x, now.y], i * 3);
    }
    return out;
  }

  function at(path, t) {
    const i = Math.min(path.length / 3 - 1, Math.max(0, Math.round(t * FPS))) * 3;
    return [path[i], path[i + 1], path[i + 2]];
  }

  // The stage: any box with overflow hidden and position relative. The painting lies behind and
  // moves with the clip; it is larger than the stage, so the camera can go past the edge of the window.
  // On a page the window fills the stage, and the painting shows only where the camera goes past its edge; at the top of a
  // Peek the window lies on it, with room around.
  const PAD = 1, ROOM = .86, BACK = 1.8;   // the painting is that many times the stage
  // Each painting is fetched once and kept, so a clip opened again has it at once
  const paintings = {};
  const painting = name => paintings[name] ||= Object.assign(new Image(), { src: `assets/hilma/${name}.jpg` });
  // later: the painting is fetched when near() is called. plain: only the cut and the pace of the clip, with no camera
  function attach(video, clip, later, plain) {
    // A clip can be cut at both ends (from, to) and go faster or slower (rate). Moments are those of the whole clip; past its
    // last one they count the stay. real() is how long after the start a moment is seen.
    const A = () => clip.from || 0, Z = () => Math.min(clip.to ?? clip.dur, clip.dur), R = () => clip.rate || 1;
    const real = t => t <= Z() ? (t - A()) / R() : (Z() - A()) / R() + t - Z();
    const route = () => {
      const track = clip.track.filter(p => p[0] < Z()).map(p => [real(p[0]), p[1], p[2]]), last = cursor(clip.track, Z());
      if (last) track.push([real(Z()), ...last]);
      const zooms = clip.zooms.filter(z => z.b > A() + .05 && z.a < Z() + (clip.hold || 0)).map(z => ({ ...z, a: Math.max(0, real(z.a)), b: real(z.b) }));
      return plan({ ...clip, dur: real(Z()), track, zooms });
    };
    let path = route(), on = !plain, raf = 0, last = 0;
    // after the end the last picture can stay a while: "still" is the time inside that stay
    let still = null, held = false;
    const stop = new AbortController(), { signal } = stop;
    const total = () => Z() + (clip.hold || 0);
    const time = () => still ?? video.currentTime;
    const view = (t = time()) => {
      if (!on) return [1, clip.w / 2, clip.h / 2];
      const [s, x, y] = at(path, real(t));
      // on a stage wider than the clips are, it goes in as much more as the stage is wider, so what it goes to fills it all
      return [s * (1 + (Math.max(1, shape / (1520 / 968)) - 1) * Math.tanh(3 * (s - 1))), x, y];
    };
    const stage = video.parentElement, back = document.createElement('canvas');
    let art = null;
    stage.querySelector('.zoom-back')?.remove();
    back.className = 'zoom-back';
    back.style.cssText = 'position:absolute;left:0;top:0;width:180%;height:180%;transform-origin:0 0;will-change:transform';
    if (!plain) stage.prepend(back);
    if (!plain) Object.assign(video.style, { position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', objectFit: 'fill' });
    // with no picture to show yet, there is no empty window
    const bare = !plain && !video.poster && video.readyState < 2;
    if (!plain) video.style.opacity = bare ? 0 : '';
    if (bare) video.addEventListener('loadeddata', () => { video.style.opacity = ''; }, { signal, once: true });
    // sizes in parts of the stage, so nothing is measured while it plays; stage height = 1
    let shape, fit, cw, ch;
    const measure = () => {
      shape = stage.clientWidth / stage.clientHeight || 1520 / 968;
      fit = (stage.closest('.desk') ? ROOM : PAD) * Math.min(shape / clip.w, 1 / clip.h);
      cw = clip.w * fit; ch = clip.h * fit;
      if (plain) return;
      video.style.width = cw / shape * 100 + '%';
      video.style.height = ch * 100 + '%';
    };
    measure();
    const curve = 1.5 * 1520 / clip.w * (clip.w < 800 ? .55 : 1);
    if (!plain) video.style.borderRadius = `${curve}% / ${curve * clip.w / clip.h}%`;
    let near = !later, drawn = '';
    const paint = () => {
      if (plain) return;
      const { tone, veil } = clip.bg, c = tone === 'dark' ? '14,14,28' : '255,255,255';
      if (near) art = painting(clip.bg.art);
      // Drawn once on a canvas, which then only moves. As the background of a box this large, the browser drew it again piece
      // by piece at each new size, and it could flicker while a piece was missing.
      const mine = art, show = () => {
        if (mine !== art || !mine?.naturalWidth || signal.aborted) return;
        const w = Math.min(1600, Math.max(400, Math.ceil(stage.clientWidth * BACK * devicePixelRatio / 200) * 200)), h = Math.round(w / shape), pen = back.getContext('2d');
        if (back.width !== w || back.height !== h) { back.width = w; back.height = h; }
        const k = Math.max(w / mine.naturalWidth, h / mine.naturalHeight), aw = mine.naturalWidth * k, ah = mine.naturalHeight * k;
        pen.drawImage(mine, (w - aw) / 2, (h - ah) / 2, aw, ah);
        pen.fillStyle = `rgba(${c},${veil})`;
        pen.fillRect(0, 0, w, h);
        drawn = [w, h].join();
      };
      if (mine) mine.complete ? show() : mine.addEventListener('load', show, { once: true, signal });
      back.style.backgroundColor = `rgb(${c})`;
      video.style.boxShadow = tone === 'dark' ? '0 1.2em 3.5em #0009' : '0 1.2em 3.5em #14163a38';
    };
    paint();
    const pace = () => {
      // On the site, the speed goes through script.js, which keeps extensions from changing it. The editor has no such thing.
      if (typeof tempo === 'function') tempo(video, R()); else video.defaultPlaybackRate = video.playbackRate = R();
      video.loop = !clip.hold && !A() && Z() > clip.dur - .02;
      if (video.readyState && (video.currentTime < A() || video.currentTime > Z())) video.currentTime = A();
    };
    pace();
    const draw = () => {
      if (plain) return;
      const [s, x, y] = view();
      const tx = (shape / 2 - x * fit * s) / cw * 100, ty = (.5 - y * fit * s) / ch * 100;
      video.style.transform = `translate(${tx.toFixed(3)}%,${ty.toFixed(3)}%) scale(${s.toFixed(4)})`;
      // the painting hangs on the window: same centre, same scale, so both move as one piece
      const bx = (.5 + (clip.w / 2 - x) * fit * s / shape) / BACK * 100 - 50 * s, by = (.5 + (clip.h / 2 - y) * fit * s) / BACK * 100 - 50 * s;
      back.style.transform = `translate(${bx.toFixed(3)}%,${by.toFixed(3)}%) scale(${s.toFixed(4)})`;
    };
    // from the clip's pixels to the stage (0…1), and back
    const place = (px, py) => { const [s, x, y] = view(); return [.5 + (px - x) * fit * s / shape, .5 + (py - y) * fit * s]; };
    const pick = (u, v) => { const [s, x, y] = view(); return [x + (u - .5) * shape / fit / s, y + (v - .5) / fit / s]; };
    const seen = () => { const [s, x, y] = view(); return { x, y, w: shape / fit / s, h: 1 / fit / s }; };
    // the same picture on a canvas, for the clip held to be seen closer
    const shoot = (pen, W, H) => {
      const [s, x, y] = view(), u = fit * H * s, mx = W / 2 + (clip.w / 2 - x) * u, my = H / 2 + (clip.h / 2 - y) * u;
      const { tone, veil } = clip.bg, c = tone === 'dark' ? '14,14,28' : '255,255,255', bw = W * BACK * s, bh = H * BACK * s;
      pen.fillStyle = `rgb(${c})`;
      pen.fillRect(0, 0, W, H);
      if (art?.complete && art.naturalWidth) {
        const k = Math.max(bw / art.naturalWidth, bh / art.naturalHeight), w = art.naturalWidth * k, h = art.naturalHeight * k;
        pen.drawImage(art, mx - w / 2, my - h / 2, w, h);
        pen.fillStyle = `rgba(${c},${veil})`;
        pen.fillRect(0, 0, W, H);
      }
      if (video.readyState < 2) return;
      const w = clip.w * u, h = clip.h * u;
      pen.save();
      pen.beginPath();
      pen.roundRect?.(mx - w / 2, my - h / 2, w, h, w * curve / 100);
      // the shadow of the window, as in paint
      const em = parseFloat(getComputedStyle(video).fontSize) * s * H / stage.clientHeight;
      Object.assign(pen, { shadowColor: tone === 'dark' ? '#0009' : '#14163a38', shadowBlur: 3.5 * em, shadowOffsetY: 1.2 * em });
      pen.fill();
      pen.shadowColor = 'transparent';
      if (pen.roundRect) pen.clip();
      pen.drawImage(video, mx - w / 2, my - h / 2, w, h);
      pen.restore();
    };
    const light = on => { video.style.willChange = on ? 'transform' : ''; };
    const loop = now => {
      if (!video.isConnected) { held = false; video.pause(); }
      if (held) {
        still += Math.min(.1, (now - last) / 1000);
        if (still >= total()) { still = null; held = false; video.currentTime = A(); video.play().catch(() => {}); }
      } else over();
      last = now;
      draw();
      raf = signal.aborted || (video.paused && !held) ? 0 : requestAnimationFrame(loop);
      if (!raf) light(false);
    };
    const end = () => {
      if (clip.hold) { video.pause(); still = Z(); held = true; go(); } else { video.currentTime = A(); video.play().catch(() => {}); }
    };
    // cut before its own end, it ends there
    const over = () => { if (!video.paused && !video.seeking && Z() < clip.dur - .02 && video.currentTime >= Z() - .02) end(); };
    const go = () => { last = performance.now(); if (!raf) { light(true); raf = requestAnimationFrame(loop); } };
    video.addEventListener('play', () => { still = null; held = false; pace(); go(); }, { signal });
    video.addEventListener('loadedmetadata', pace, { signal });
    video.addEventListener('ended', end, { signal });
    video.addEventListener('timeupdate', over, { signal });
    video.addEventListener('seeked', draw, { signal });
    const sized = new ResizeObserver(() => {
      measure();
      // another shape, or much larger: the painting is drawn again to fit
      if (!plain && drawn) { const [w, h] = drawn.split(',').map(Number); if (Math.abs(w / h / shape - 1) > .01 || w < Math.min(1600, stage.clientWidth * BACK * devicePixelRatio)) paint(); }
      draw();
    });
    sized.observe(stage);
    if (!video.paused) go(); else draw();
    return {
      view, time, total, real, place, pick, seen, shoot,
      get start() { return A(); },
      near() { if (!near) { near = true; paint(); } },
      get playing() { return held || !video.paused; },
      play() { if (still !== null) { held = true; go(); } else video.play().catch(() => {}); },
      pause() { held = false; video.pause(); },
      seek(t) {
        if (t >= Z() - .04) { const p = this.playing; video.pause(); video.currentTime = Z() - .04; still = Math.min(t, total() - .01); held = p; if (p) go(); draw(); }
        else { const p = held; still = null; held = false; video.currentTime = Math.max(A(), t); if (p) video.play().catch(() => {}); }
      },
      off() { stop.abort(); sized.disconnect(); back.remove(); held = false; cancelAnimationFrame(raf); },
      update() { path = route(); paint(); pace(); if (still > total()) still = total() - .01; draw(); },
      get on() { return on; }, set on(v) { on = v; draw(); },
    };
  }
  return { attach, cursor, plan };
})();
