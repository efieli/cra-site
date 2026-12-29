const $ = s => document.querySelector(s), KEY = 'cra-zooms';
const parts = c => ({ v: c.v, zooms: c.zooms, hold: c.hold, bg: c.bg, from: c.from, to: c.to, rate: c.rate, ok: c.ok }), pack = c => JSON.stringify(parts(c));
for (const c of ZOOMS) { c.from ??= 0; c.to ??= c.dur; c.rate ??= 1; }
const first = Object.fromEntries(ZOOMS.map(c => [c.id, pack(c)]));
// new ones first, the latest on top
ZOOMS.sort((p, q) => (q.new || '').localeCompare(p.new || ''));
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
for (const c of ZOOMS) {
  const s = saved[c.id];
  // a clip recorded again leaves behind what was adjusted on the old one
  if (s && (s.v || 0) !== (c.v || 0)) continue;
  // kept by the editor of before, and on the site since: only its veil is the old one
  if (s && c.mine && s.from === undefined && JSON.stringify([s.zooms, s.hold, s.bg?.art, s.bg?.tone]) === JSON.stringify([c.zooms, c.hold, c.bg.art, c.bg.tone])) continue;
  if (Array.isArray(s)) c.zooms = s; else if (s) Object.assign(c, s);
}
const changed = c => pack(c) !== first[c.id];
function save() {
  const o = {};
  for (const c of ZOOMS) if (changed(c) || (c.ok && (c.try || c.new))) o[c.id] = parts(c);
  localStorage.setItem(KEY, JSON.stringify(o));
}
const say = text => { const s = $('#said'); s.textContent = text; s.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => s.classList.remove('on'), 1800); };
const secs = t => t.toFixed(1).replace('.', ',') + ' s';

// ---- all the clips
const cards = new Map();
const about = c => `${c.track.length ? 'segue o cursor' : 'sem cursor'} · ${c.zooms.length === 1 ? '1 zoom' : c.zooms.length + ' zooms'}`;
// what is on the site already, and what waits to go there
const badge = c => c.ok && (c.try || c.new) ? '<i class="tag wait">✓ Aprovado, falta publicar</i>' : changed(c) ? '<i class="tag wait">Editado, falta publicar</i>' : c.new ? '<i class="tag try">Novo, para editar</i>' : c.try ? '<i class="tag try">Sugestão, para revisar</i>' : c.mine ? '<i class="tag live">✓ Editado e no site</i>' : '';
const see = new IntersectionObserver(es => es.forEach(e => {
  const k = e.target.zoom;
  if (e.isIntersecting && !document.body.classList.contains('editing')) { if (!k.playing) k.play(); } else k.pause();
}), { threshold: .3 });
for (const c of ZOOMS) {
  const b = document.createElement('button');
  b.className = 'card';
  b.innerHTML = `<div class="screen"><video src="${c.src}" muted loop playsinline preload="metadata"></video><span>${badge(c)}</span></div><b>${c.title}</b><small>${about(c)}</small>`;
  b.onclick = () => open(c);
  $('#list').append(b);
  b.zoom = Zoom.attach(b.querySelector('video'), c);
  cards.set(c.id, { b, zoom: b.zoom });
  see.observe(b);
}
let all = true;
$('#all').onclick = e => {
  all = !all;
  cards.forEach(k => k.zoom.on = all);
  e.target.classList.toggle('on', all);
  e.target.textContent = all ? 'Zoom ligado' : 'Zoom desligado';
};
$('#copy').onclick = async () => {
  const o = {};
  for (const c of ZOOMS) if (changed(c) || (c.ok && (c.try || c.new))) o[c.id] = parts(c);
  if (!Object.keys(o).length) return say('Nenhum vídeo foi editado nem aprovado ainda');
  try { await navigator.clipboard.writeText(JSON.stringify(o)); say('Copiado. Leve ao site com tools/clips.mjs apply'); }
  catch { prompt('Copie este texto:', JSON.stringify(o)); }
};

// ---- the editor
const big = $('#big'), stage = $('#stage'), ring = $('#ring'), zones = $('#zones');
let clip = null, cam = null, sel = null, mark = false;
const round = (t, q = 100) => Math.round(t * q) / q;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function open(c) {
  document.body.classList.add('editing');
  cards.forEach(k => k.zoom.pause());
  clip = c; sel = c.zooms[0] || null;
  $('#name').textContent = c.title;
  $('#state').innerHTML = badge(c);
  $('#ok').hidden = !(c.try || c.new) || !!c.ok;
  $('#mini').style.aspectRatio = `${c.w}/${c.h}`;
  cam?.off();
  big.src = c.src;
  cam = Zoom.attach(big, c);
  cam.on = $('#zoomed').classList.contains('on');
  $('#mark').disabled = !c.track.length;
  big.play().catch(() => {});
  tuned(); back();
  speeds(); draw(); $('#edit').scrollTop = 0;
}
function shut() {
  document.body.classList.remove('editing');
  cam.pause();
  clip = null;
  cards.forEach(k => { const r = k.b.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) k.zoom.play(); });
}
// how much the cursor moves along the clip
function speeds() {
  const { track, w } = clip, S = cam.start, dur = span(), n = 120, box = $('#moves');
  box.innerHTML = '';
  box.title = track.length ? 'Movimento do cursor' : 'Este vídeo não tem cursor';
  if (!track.length) return;
  for (let i = 0; i < n; i++) {
    const a = Zoom.cursor(track, Math.min(S + i / n * dur, clip.to)), b = Zoom.cursor(track, Math.min(S + (i + 1) / n * dur, clip.to));
    const v = Math.min(1, Math.hypot(a[0] - b[0], a[1] - b[1]) / w * 18);
    const e = document.createElement('i');
    e.style.cssText = `left:${i / n * 100}%;width:${70 / n}%;height:${Math.max(8, v * 100)}%`;
    box.append(e);
  }
}
// the timeline is what is left of the clip, and its stay at the end
const span = () => cam.total() - cam.start, along = t => clamp((t - cam.start) / span(), 0, 1) * 100;
function draw() {
  zones.innerHTML = '';
  $('#kill').disabled = $('#twin').disabled = !sel;
  for (const z of clip.zooms) {
    // what is cut away takes its zooms with it, and brings them back
    if (z.b <= cam.start + .02 || z.a >= cam.total() - .02) continue;
    const e = document.createElement('div');
    e.className = 'zone' + (z.follow ? '' : ' fix') + (z === sel ? ' sel' : '');
    e.style.left = along(z.a) + '%';
    e.style.width = along(z.b) - along(z.a) + '%';
    e.innerHTML = `<span>${z.s.toFixed(1).replace('.', ',')}×</span><u title="Apagar este zoom">×</u>`;
    e.zone = z;
    zones.append(e);
  }
  const p = $('#panel');
  grip();
  if (!sel) { p.innerHTML = '<span class="hint" style="margin:0">Clique num bloco para ajustar, ou crie um com “+ Adicionar zoom”.</span>'; return; }
  p.innerHTML = `
    <label>Aproximação <input type="range" id="size" min="1.1" max="3.5" step=".05" value="${sel.s}"><output>${sel.s.toFixed(2).replace('.', ',')}×</output></label>
    <div class="seg"><button class="b${sel.follow ? ' on' : ''}" id="fol" ${clip.track.length ? '' : 'disabled'}>Seguir o cursor</button><button class="b${sel.follow ? '' : ' on'}" id="fix">Ponto fixo</button></div>
    <span class="hint" style="margin:0">${hand ? 'Arraste o vídeo com a mão para posicionar' : sel.follow ? '' : 'Clique no vídeo para escolher o ponto'}${sel.follow && (sel.ox || sel.oy) ? ' <button class="b" id="mid">Centrar no cursor</button>' : ''}</span>`;
  if ($('#mid')) $('#mid').onclick = () => { delete sel.ox; delete sel.oy; keep(); draw(); };
  $('#size').oninput = e => { sel.s = +e.target.value; e.target.nextElementSibling.textContent = sel.s.toFixed(2).replace('.', ',') + '×'; zones.querySelector('.sel span').textContent = sel.s.toFixed(1).replace('.', ',') + '×'; keep(); };
  $('#fol').onclick = () => { sel.follow = true; keep(); draw(); };
  $('#fix').onclick = () => {
    if (sel.follow) { const [, x, y] = cam.view(clamp(cam.time(), sel.a, sel.b)); sel.x = Math.round(x); sel.y = Math.round(y); }
    delete sel.ox; delete sel.oy; sel.follow = false; keep(); draw();
  };
}
function drop() { if (!sel) return say('Clique num zoom para escolher qual apagar'); clip.zooms.splice(clip.zooms.indexOf(sel), 1); sel = null; keep(); draw(); }
function keep() {
  cam.update(); save();
  const k = cards.get(clip.id);
  k.zoom.update();
  k.b.querySelector('small').innerHTML = about(clip);
  k.b.querySelector('.screen>span').innerHTML = $('#state').innerHTML = badge(clip);
  $('#ok').hidden = !(clip.try || clip.new) || !!clip.ok;
}
const when = e => { const r = $('#time').getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width, 0, 1) * span() + cam.start; };
// A drag ends however it ends: let go here, let go outside the window, or the window left
const drag = (el, e, move, done) => {
  const end = () => {
    done?.();
    el.removeEventListener('pointermove', go);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => el.removeEventListener(type, end));
    removeEventListener('blur', end);
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
  };
  // no button down any more: it was let go where the page could not see it
  const go = f => { if (f.buttons & 1) move(f); else end(); };
  try { el.setPointerCapture(e.pointerId); } catch {}
  el.addEventListener('pointermove', go);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => el.addEventListener(type, end));
  addEventListener('blur', end);
};
// room for a block between its neighbours
const room = z => {
  const o = clip.zooms.filter(q => q !== z);
  return [Math.max(cam.start, ...o.filter(q => q.b <= z.a + .001).map(q => q.b)), Math.min(cam.total(), ...o.filter(q => q.a >= z.b - .001).map(q => q.a))];
};
$('#time').onpointerdown = e => {
  if (e.target.matches('.zone u')) { sel = e.target.parentElement.zone; return drop(); }
  if (e.button) return;
  const z = (e.target.closest('.zone') || {}).zone, box = $('#time');
  const t0 = when(e);
  let move;
  if (z) {
    sel = z; const r = e.target.closest('.zone').getBoundingClientRect(), { a, b } = z, [lo, hi] = room(z);
    const side = e.clientX - r.left < 12 ? -1 : r.right - e.clientX < 12 ? 1 : 0;
    draw();
    move = f => {
      const d = when(f) - t0;
      if (Math.abs(d) < .02 && z.a === a && z.b === b) return;
      if (side < 0) z.a = round(clamp(a + d, lo, b - .3));
      else if (side > 0) z.b = round(clamp(b + d, a + .3, hi));
      else { const k = clamp(d, lo - a, hi - b); z.a = round(a + k); z.b = round(b + k); }
      cam.seek(side > 0 ? z.b : z.a);
      keep(); draw();
    };
  } else { const go = f => { cam.seek(when(f)); }; go(e); move = go; }
  drag(box, e, move);
};
// A new zoom goes where the clip is. Taken, it goes to the nearest free place; none left, it halves the one that is there
// like: the zoom to copy, with its length, its closeness and its place
const put = (t, like) => {
  const o = clip.zooms, free = [];
  let at = cam.start;
  for (const q of [...o].sort((p, q) => p.a - q.a)) { if (q.a - at >= .3) free.push([at, q.a]); at = Math.max(at, q.b); }
  if (cam.total() - at >= .3) free.push([at, cam.total()]);
  const far = ([a, b]) => t < a ? a - t : t > b - .3 ? t - b + .3 : 0, gap = free.sort((p, q) => far(p) - far(q))[0];
  let a, b;
  if (gap) { a = clamp(t, gap[0], gap[1] - .3); b = Math.min(gap[1], a + (like ? like.b - like.a : 2)); }
  else {
    if (like) t = (like.a + like.b) / 2;
    const q = o.find(q => t >= q.a && t < q.b);
    if (!q || q.b - q.a < .6) return say('Não cabe mais um zoom aqui');
    b = q.b; a = clamp(t, q.a + .3, q.b - .3); q.b = round(a);
  }
  sel = { s: 1.8, follow: !!clip.track.length, x: clip.w / 2, y: clip.h / 2, ...like, a: round(a), b: round(b) };
  o.push(sel); o.sort((p, q) => p.a - q.a); keep(); draw(); cam.seek(sel.a);
};
$('#add').onclick = () => put(cam.time());
$('#kill').onclick = drop;
$('#ok').onclick = () => { clip.ok = true; keep(); say('Aprovado'); };
const twin = () => { if (sel) put(sel.b, sel); else say('Clique num zoom para escolher qual duplicar'); };
$('#twin').onclick = twin;
zones.ondblclick = e => { if (!e.target.closest('.zone')) put(when(e)); };

// ---- the cut and the pace
const tuned = () => {
  $('#hold').value = clip.hold;
  $('#hold').nextElementSibling.textContent = clip.hold ? secs(clip.hold) : 'não';
  $('#rate').value = clip.rate;
  $('#rate').nextElementSibling.textContent = clip.rate.toFixed(2).replace('.', ',') + '×';
  const box = $('#trim'), a = clip.from / clip.dur * 100, b = Math.min(clip.to, clip.dur) / clip.dur * 100;
  $('#trim>i').style.cssText = `left:${a}%;width:${b - a}%`;
  $('#trim>i').textContent = `${secs((clip.to - clip.from) / clip.rate)}`;
  box.querySelector('[data-end=from]').style.left = a + '%';
  box.querySelector('[data-end=to]').style.left = b + '%';
};
// The end moves: a block that went to it still does
const ends = change => {
  const old = cam.total();
  change();
  const now = cam.total();
  if (now !== old) for (const z of clip.zooms) if (z.b > old - .7 && z.a < now - .3) z.b = round(Math.max(z.a + .3, z.b + now - old));
  keep(); tuned(); speeds(); draw();
};
const cut = (end, t) => ends(() => { if (end === 'from') clip.from = round(clamp(t, 0, clip.to - .5)); else clip.to = round(clamp(t, clip.from + .5, clip.dur)); });
document.querySelectorAll('#trim button').forEach(b => {
  const end = b.dataset.end;
  b.onpointerdown = e => {
    if (e.button) return;
    drag(b, e, f => {
      const r = $('#trim').getBoundingClientRect();
      cut(end, (f.clientX - r.left) / r.width * clip.dur);
      cam.pause();
      cam.seek(end === 'from' ? clip.from : clip.to - .05);
    });
  };
  b.onkeydown = e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.stopPropagation(); e.preventDefault();
    cut(end, clip[end] + (e.key === 'ArrowLeft' ? -.1 : .1));
  };
});
$('#rate').oninput = e => { clip.rate = +e.target.value; keep(); tuned(); };
// ---- the hand: the video is dragged to where it should be. Off, a click chooses the point
let hand = true, moved = false;
const grip = () => {
  const here = clip && !!holds();
  stage.classList.toggle('hand', hand && here);
  stage.classList.toggle('aim', !hand && !!sel && !sel.follow);
  $('#hand').setAttribute('aria-pressed', hand);
};
// the zoom on screen, else the chosen one
const holds = () => { const t = cam.time(); return clip.zooms.find(z => t >= z.a && t < z.b) || sel; };
$('#hand').onclick = e => { e.stopPropagation(); hand = !hand; draw(); say(hand ? 'Mão: arraste o vídeo' : 'Ponto: clique no vídeo'); };
stage.onpointerdown = e => {
  moved = false;
  if (!hand || e.button || e.target.closest('#hand')) return;
  const z = holds();
  if (!z) return;
  e.preventDefault();
  const r = stage.getBoundingClientRect(), { clientX: X, clientY: Y } = e, x = z.follow ? z.ox || 0 : z.x, y = z.follow ? z.oy || 0 : z.y;
  let seen;
  drag(stage, e, f => {
    if (!moved) {
      if (Math.hypot(f.clientX - X, f.clientY - Y) < 4) return;
      moved = true; sel = z; cam.pause(); stage.classList.add('held');
      // only once the camera is there does the video go along with the hand
      const there = Math.min(z.a + 1.05, z.b - .02);
      if (cam.time() < there || cam.time() >= z.b) cam.seek(there);
      seen = cam.seen(); draw();
    }
    const nx = x - (f.clientX - X) / r.width * seen.w, ny = y - (f.clientY - Y) / r.height * seen.h;
    if (z.follow) { z.ox = Math.round(clamp(nx, -clip.w / 2, clip.w / 2)); z.oy = Math.round(clamp(ny, -clip.h / 2, clip.h / 2)); }
    else { z.x = Math.round(clamp(nx, 0, clip.w)); z.y = Math.round(clamp(ny, 0, clip.h)); }
    keep();
  }, () => { stage.classList.remove('held'); if (moved) draw(); });
};
stage.onclick = e => {
  if (moved) { moved = false; return; }
  if (hand || !sel || sel.follow) return toggle();
  const r = stage.getBoundingClientRect(), p = cam.pick((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  sel.x = Math.round(clamp(p[0], 0, clip.w));
  sel.y = Math.round(clamp(p[1], 0, clip.h));
  keep();
  if (cam.time() < sel.a || cam.time() > sel.b) cam.seek(sel.a);
};
const toggle = () => cam.playing ? cam.pause() : cam.play();
$('#play').onclick = toggle;
// ---- the painting behind
const ARTS = { 'childhood-1': 'Childhood, No. 1', 'childhood-2': 'Childhood, No. 2', 'youth-3': 'Youth, No. 3', 'youth-4': 'Youth, No. 4', 'adulthood-5': 'Adulthood, No. 5', 'adulthood-7': 'Adulthood, No. 7', 'adulthood-8': 'Adulthood, No. 8', 'old-age-9': 'Old Age, No. 9', 'old-age-10': 'Old Age, No. 10', 'swan-1': 'The Swan, No. 1', 'swan-17': 'The Swan, No. 17', 'altarpiece-1': 'Altarpiece, No. 1', 'dove-1': 'The Dove, No. 1', 'chaos-16': 'Primordial Chaos, No. 16' };
$('#arts').innerHTML = Object.entries(ARTS).map(([k, name]) => `<button data-art="${k}" title="${name}" aria-label="${name}" style="background-image:url(assets/hilma/${k}.jpg)"></button>`).join('');
const back = () => {
  document.querySelectorAll('#arts button').forEach(b => b.setAttribute('aria-pressed', b.dataset.art === clip.bg.art));
  $('#light').classList.toggle('on', clip.bg.tone === 'light');
  $('#dark').classList.toggle('on', clip.bg.tone === 'dark');
  $('#veil').value = clip.bg.veil * 100;
  $('#veil').nextElementSibling.textContent = Math.round(clip.bg.veil * 100) + '%';
};
$('#arts').onclick = e => { const k = e.target.dataset.art; if (k) { clip.bg.art = k; keep(); back(); } };
$('#light').onclick = $('#dark').onclick = e => { clip.bg.tone = e.target.id; keep(); back(); };
$('#veil').oninput = e => { clip.bg.veil = e.target.value / 100; keep(); back(); };
$('#hold').oninput = e => ends(() => { clip.hold = +e.target.value; });
$('#back').onclick = shut;
const step = d => open(ZOOMS[(ZOOMS.indexOf(clip) + d + ZOOMS.length) % ZOOMS.length]);
$('#prev').onclick = () => step(-1);
$('#next').onclick = () => step(1);
$('#mark').onclick = e => { mark = !mark; e.target.classList.toggle('on', mark); };
$('#zoomed').onclick = e => { cam.on = !cam.on; e.target.classList.toggle('on', cam.on); e.target.textContent = cam.on ? 'Com zoom' : 'Sem zoom'; };
$('#reset').onclick = () => { Object.assign(clip, { ok: undefined }, JSON.parse(first[clip.id])); tuned(); back(); cam.update(); speeds(); sel = clip.zooms[0] || null; keep(); draw(); say('Zooms originais de volta'); };
addEventListener('keydown', e => {
  if (clip && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); return twin(); }
  if (!clip || e.metaKey || e.ctrlKey || e.target.type === 'range') return;
  if (e.key === ' ') { e.preventDefault(); toggle(); }
  else if (e.key.toLowerCase() === 'h') $('#hand').click();
  else if (e.shiftKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); }
  else if (e.key === 'Escape') shut();
  else if (e.key === 'Delete' || e.key === 'Backspace') drop();
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') cam.seek(clamp(cam.time() + (e.key === 'ArrowLeft' ? -.1 : .1), cam.start, cam.total() - .01));
});
(function tick() {
  requestAnimationFrame(tick);
  if (!clip) return;
  const t = cam.time(), v = cam.seen();
  const label = cam.playing ? 'Pausar' : 'Tocar';
  if ($('#play').textContent !== label) $('#play').textContent = label;
  grip();
  $('#head').style.left = along(t) + '%';
  $('#trim>b').style.left = Math.min(t, clip.to) / clip.dur * 100 + '%';
  $('#clock').textContent = `${secs(Math.max(0, cam.real(t)))} de ${secs(cam.real(cam.total()))}`;
  const m = $('#mini i').style;
  m.width = v.w / clip.w * 100 + '%';
  m.height = v.h / clip.h * 100 + '%';
  m.left = (v.x - v.w / 2) / clip.w * 100 + '%';
  m.top = (v.y - v.h / 2) / clip.h * 100 + '%';
  $('#mini').hidden = cam.view()[0] < 1.01;
  const c = mark && Zoom.cursor(clip.track, t);
  ring.hidden = !c;
  if (c) { const p = cam.place(...c); ring.style.left = p[0] * 100 + '%'; ring.style.top = p[1] * 100 + '%'; }
})();
