// The page's own layout tool, only loaded at ?ajustar: size and crop the phone pictures by hand.
// What you set stays in this browser; "Copiar" gives the numbers that go in style.css.
const KEY = 'cra-ajustes';
const letGo = e => e.pointerType === 'mouse' && !e.buttons; // let go outside the window
const clamp = (n, lo, hi) => Math.min(Math.max(n, lo), Math.max(lo, hi));
const round = n => Math.round(n * 1e4) / 1e4;
const names = { hero: 'Topo', import: 'Importar', weekend: 'Weekend', personal: 'Personal', split: 'Split View', themes: 'Print dos temas', privacy: 'Privacidade' };

export default () => {
  // On a wide screen, show the phone version in a phone-sized frame.
  if (innerWidth > 640) {
    document.body.innerHTML = '<iframe src="?ajustar" title="Versão do celular" style="display:block;margin:24px auto;width:390px;height:calc(100vh - 48px);border:0;border-radius:28px;box-shadow:0 0 0 8px #111,0 24px 60px #0005"></iframe>';
    document.body.style.background = '#e9e9f2';
    return;
  }

  const style = document.createElement('style');
  style.textContent = `
    html,.feature,.hero{overflow-x:clip}.crop{cursor:pointer}.crop.chosen{overflow:visible;clip-path:none;touch-action:none;cursor:move;z-index:5}
    .crop.chosen>.shot,.crop.chosen>.win{clip-path:var(--cut)}
    .aj{position:absolute;z-index:6;width:44px;height:44px;margin:-22px;display:grid;place-items:center;touch-action:none}
    .aj::before{content:"";width:20px;height:20px;border-radius:50%;background:#3139fb;border:3px solid #fff;box-shadow:0 1px 6px #0007}
    .aj.right::before,.aj.left::before{width:12px;height:36px;border-radius:8px}.aj.bottom::before{width:36px;height:12px;border-radius:8px}
    .aj.right{left:100%;top:50%;cursor:ew-resize}.aj.left{left:0;top:50%;cursor:ew-resize}.aj.bottom{left:50%;top:100%;cursor:ns-resize}.aj.corner{left:100%;top:100%;cursor:nwse-resize}
    .edge{position:absolute;inset:0;outline:2px solid #3139fb;pointer-events:none;z-index:5}
    .ajbar{position:fixed;left:8px;right:8px;bottom:8px;z-index:99;background:#15161f;color:#fff;border-radius:16px;padding:10px 12px;font:500 13px -apple-system,system-ui,sans-serif;display:grid;gap:8px;box-shadow:0 8px 30px #0006}
    .ajbar div{min-width:0;display:flex;gap:6px;align-items:center}.ajbar b{flex:1}
    .ajbar button{font:600 13px -apple-system,system-ui,sans-serif;color:#fff;background:#ffffff1f;border:0;border-radius:9px;padding:0 11px;height:34px;flex:none}
    .ajbar button[aria-pressed=true]{background:#3139fb}.ajbar input{flex:1;min-width:0;accent-color:#6d74ff}
    .ajbar textarea{width:100%;height:110px;font:12px ui-monospace,Menlo,monospace;background:#fff;color:#111;border-radius:8px;border:0;padding:8px}
    .ajbar [hidden]{display:none!important}body{padding-bottom:130px}`;
  document.head.append(style);

  const bar = document.createElement('div');
  bar.className = 'ajbar';
  bar.innerHTML = `
    <div><b>Toque em uma imagem</b><button data-do="reset" hidden>Desfazer</button><button data-do="copy">Copiar</button></div>
    <div class="tools" hidden><button data-mode="cut" aria-pressed="true">Recortar</button><button data-mode="move" aria-pressed="false">Mover</button><button data-do="pair" aria-pressed="false" hidden>As duas</button><input type="range" min="1" max="5" step=".01" aria-label="Zoom"></div>
    <textarea readonly hidden aria-label="Ajustes"></textarea>`;
  document.body.append(bar);
  const [title, tools, slider, out, resetButton, pairButton] = ['b', '.tools', 'input', 'textarea', '[data-do=reset]', '[data-do=pair]'].map(s => bar.querySelector(s));

  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch {}
  delete saved.card; // the color picker is fixed
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {} };
  const put = (el, vars) => { for (const k in vars) el.style.setProperty(`--${k}`, vars[k]); };
  const drop = (el, keys) => keys.forEach(k => el.style.removeProperty(`--${k}`));

  // Pictures, in pixels while being changed and in % once set
  const crops = [...document.querySelectorAll('.crop')];
  const column = el => el.parentElement.getBoundingClientRect();
  const read = el => {
    const s = getComputedStyle(el), v = (name, or) => { const n = parseFloat(s.getPropertyValue(`--${name}`)); return Number.isNaN(n) ? or : n; };
    const S = column(el).width, w = el.getBoundingClientRect().width, h = w / v('r', 1.62);
    return { w, h, l: v('l', 0) / 100 * S, t: v('t', 0) / 100 * S, z: v('z', 1) * w, x: v('x', 0) / 100 * w, y: v('y', 0) / 100 * h };
  };
  const shape = el => { const p = el.firstElementChild; return p.naturalWidth ? p.naturalWidth / p.naturalHeight : +p.getAttribute('width') / +p.getAttribute('height') || 1400 / 864; };
  const write = (el, b) => {
    const { width: S, left } = column(el), wide = document.documentElement.clientWidth, k = shape(el);
    b.z = Math.max(b.z, b.w, b.h * k);
    b.x = clamp(b.x, b.w - b.z, 0);
    b.y = clamp(b.y, b.h - b.z / k, 0);
    const a = left + b.l < 2 ? 0 : 8, c = left + b.l + b.w > wide - 2 ? 0 : 8, low = el.dataset.crop === 'hero' ? 0 : 1;
    const vars = { bleed: '0px', w: round(b.w / S * 100), l: round(b.l / S * 100), t: round(b.t / S * 100), r: round(b.w / b.h), z: round(b.z / b.w), x: round(b.x / b.w * 100), y: round(b.y / b.h * 100), rd: `${a}px ${c}px ${c * low}px ${a * low}px` };
    put(el, vars);
    saved[el.dataset.crop] = vars;
    keep();
    outline(el, b);
  };
  const outline = (el, b = read(el)) => {
    // While chosen the handles stick out of the crop, so the picture itself is clipped instead.
    el.style.setProperty('--cut', `inset(${-b.y}px ${b.z + b.x - b.w}px ${b.z / shape(el) + b.y - b.h}px ${-b.x}px)`);
    slider.value = b.z / Math.max(b.w, b.h * shape(el));
  };

  const handle = (parent, kind) => { const i = document.createElement('i'); i.className = `aj ${kind}`; i.dataset.edge = kind; parent.append(i); return i; };
  // The two Spaces pictures can be chosen together
  const PAIR = ['weekend', 'personal'];
  let chosen = null, group = [], mode = 'cut';
  const choose = (el, both = false) => {
    const next = !el ? [] : both ? crops.filter(c => PAIR.includes(c.dataset.crop)) : [el];
    if (chosen === el && next.length === group.length) return;
    group.forEach(c => c.classList.remove('chosen'));
    document.querySelectorAll('.crop>.aj,.crop>.edge').forEach(n => n.remove());
    chosen = el;
    group = next;
    title.textContent = both ? 'Weekend + Personal' : el ? names[el.dataset.crop] : 'Toque em uma imagem';
    resetButton.hidden = !el;
    tools.hidden = !group.length;
    pairButton.hidden = !group.some(c => PAIR.includes(c.dataset.crop));
    pairButton.setAttribute('aria-pressed', both);
    group.forEach(c => {
      c.classList.add('chosen');
      const edge = document.createElement('i');
      edge.className = 'edge';
      c.append(edge);
      ['left', 'right', 'bottom', 'corner'].forEach(kind => handle(c, kind));
      outline(c);
    });
  };

  const zoomTo = (b, z, k) => {
    z = Math.max(z, b.w, b.h * k);
    const f = z / b.z;
    return { ...b, z, x: b.w / 2 - (b.w / 2 - b.x) * f, y: b.h / 2 - (b.h / 2 - b.y) * f };
  };
  // How far a handle can go for one picture. With two chosen, both stop where the first one has to.
  const room = (el, from, edge) => {
    const left = column(el).left, right = document.documentElement.clientWidth - left - from.l;
    if (edge === 'right') return [80 - from.w, Math.min(from.x + from.z, right) - from.w];
    if (edge === 'left') return [Math.max(from.x, -left - from.l), from.w - 80];
    if (edge === 'bottom') return [60 - from.h, from.y + from.z / shape(el) - from.h];
    if (edge === 'corner') return [80 - from.w, right - from.w];
    return [-left - from.l, right - from.w];
  };
  let drag = null;
  const fingers = new Map();
  const begin = edge => { drag = { edge, from: group.map(read), at: [...fingers.values()] }; };
  const finish = e => { if (fingers.delete(e.pointerId)) fingers.size ? begin(drag.edge) : (drag = null); };
  const pull = () => {
    const now = [...fingers.values()], { edge, from, at } = drag;
    const far = p => Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
    if (now.length > 1 && !edge) return group.forEach((el, i) => write(el, zoomTo({ ...from[i] }, from[i].z * far(now) / far(at), shape(el))));
    const dx = now[0].x - at[0].x, dy = now[0].y - at[0].y;
    const rooms = group.map((el, i) => room(el, from[i], edge));
    const d = clamp(edge === 'bottom' ? dy : dx, Math.max(...rooms.map(r => r[0])), Math.min(...rooms.map(r => r[1])));
    group.forEach((el, i) => {
      const b = { ...from[i] };
      if (edge === 'right') b.w += d;
      else if (edge === 'left') { b.w -= d; b.l += d; b.x -= d; }
      else if (edge === 'bottom') b.h += d;
      else if (edge === 'corner') { const f = 1 + d / b.w; for (const p of ['w', 'h', 'z', 'x', 'y']) b[p] *= f; }
      else if (mode === 'move') { b.l += d; b.t = clamp(b.t + dy, -60, 400); }
      else { b.x += dx; b.y += dy; }
      write(el, b);
    });
  };
  crops.forEach(el => {
    if (saved[el.dataset.crop]) put(el, { bleed: '0px', ...saved[el.dataset.crop] });
    el.addEventListener('click', () => group.includes(el) || choose(el));
    el.addEventListener('dragstart', e => e.preventDefault());
    el.addEventListener('touchmove', e => { if (group.includes(el) && e.cancelable) e.preventDefault(); }, { passive: false });
    el.addEventListener('pointerdown', e => {
      if (!group.includes(el) || e.button) return;
      e.preventDefault();
      if (e.pointerType === 'mouse') fingers.clear();
      const edge = fingers.size ? drag.edge : e.target.dataset.edge ?? null;
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      el.setPointerCapture(e.pointerId);
      begin(edge);
    });
    el.addEventListener('pointermove', e => {
      if (!fingers.has(e.pointerId)) return;
      if (letGo(e)) return finish(e);
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      pull();
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => el.addEventListener(type, finish));
  });
  slider.addEventListener('input', () => group.forEach(el => { const b = read(el), k = shape(el); write(el, zoomTo(b, slider.value * Math.max(b.w, b.h * k), k)); }));

  bar.addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.mode) {
      mode = b.dataset.mode;
      bar.querySelectorAll('[data-mode]').forEach(n => n.setAttribute('aria-pressed', n === b));
    } else if (b.dataset.do === 'pair') choose(group[0], group.length < 2);
    else if (b.dataset.do === 'reset') {
      group.forEach(c => { delete saved[c.dataset.crop]; drop(c, ['bleed', 'w', 'l', 't', 'r', 'z', 'x', 'y', 'rd']); outline(c); });
      keep();
    } else {
      out.hidden = !out.hidden;
      if (out.hidden) return;
      out.value = JSON.stringify(saved);
      out.select();
      try { await navigator.clipboard.writeText(out.value); b.textContent = 'Copiado'; setTimeout(() => (b.textContent = 'Copiar'), 1500); } catch {}
    }
  });
};
