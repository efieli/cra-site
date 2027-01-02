// The editor of the home page: colours, letters and spaces. Opens with ?edit.
// The draft is kept in this browser and, on this computer, in the site's folder with its history (editor-history.js), where “Aplicar”
// puts it on the site. Elsewhere “Exportar” gives the theme-data.js.
(() => {
  const GROUPS = {
  'Condensadas e de impacto': 'Anton|Antonio|Archivo Narrow|Barlow Condensed|Bebas Neue|Big Shoulders Display|Fjalla One|Francois One|League Gothic|Oswald|Pathway Gothic One|Six Caps|Staatliches|Teko|Khand|Saira Extra Condensed|Sofia Sans Extra Condensed|Roboto Condensed|Passion One|Squada One|Pragati Narrow|Yanone Kaffeesatz',
  'Pesadas e de cartaz': 'Archivo Black|Alfa Slab One|Bowlby One|Bungee|Bungee Shade|Black Ops One|Chango|Climate Crisis|Dela Gothic One|Erica One|Gasoek One|Lilita One|Luckiest Guy|Modak|Paytone One|Rammetto One|Rubik Mono One|Russo One|Titan One|Ultra|Unbounded|Bagel Fat One|Coiny|Shrikhand|Rowdies',
  'Sem serifa': 'Inter|Work Sans|Space Grotesk|Syne|Poppins|Montserrat|DM Sans|Manrope|Outfit|Sora|Urbanist|Lexend|Figtree|Plus Jakarta Sans|Bricolage Grotesque|Instrument Sans|Hanken Grotesk|Schibsted Grotesk|Familjen Grotesk|Darker Grotesque|Epilogue|Red Hat Display|Raleway|Nunito|Quicksand|Rubik|Karla|Jost|Josefin Sans|Questrial|Tenor Sans|Lato|Open Sans|Roboto|Public Sans|Albert Sans|Onest|Geologica|Golos Text|Michroma|Krona One|Syncopate|Comfortaa|Varela Round|Fredoka',
  'Com serifa': 'EB Garamond|Cormorant Garamond|Cormorant|Libre Baskerville|Libre Caslon Text|Libre Bodoni|Crimson Pro|Crimson Text|Lora|Merriweather|Newsreader|Source Serif 4|Spectral|Cardo|Gelasio|Literata|Fraunces|Alegreya|Vollkorn|Bitter|Zilla Slab|Arvo|Rokkitt|Roboto Slab|Old Standard TT|Sorts Mill Goudy|Goudy Bookletter 1911|IM Fell English|IM Fell DW Pica|Noto Serif|PT Serif|Playfair|Instrument Serif|Young Serif|Gupter',
  'Serifa para títulos': 'Playfair Display|Playfair Display SC|DM Serif Display|DM Serif Text|Abril Fatface|Bodoni Moda|Chonburi|Rozha One|Yeseva One|Gloock|Cinzel|Cinzel Decorative|Marcellus|Italiana|Forum|Limelight|Gravitas One|Vidaloka|Prata|Oranienbaum|Bigshot One|Caprasimo|Cormorant SC|Della Respira|Corben|Federo|Poiret One|Monoton|Righteous|Fascinate|Emilys Candy',
  'Máquina de escrever e mono': 'IBM Plex Mono|Space Mono|Courier Prime|JetBrains Mono|Special Elite|Cutive Mono|DM Mono|Fira Code|Fira Mono|Inconsolata|Roboto Mono|Source Code Pro|Ubuntu Mono|Anonymous Pro|Overpass Mono|Nova Mono|Syne Mono|Share Tech Mono|VT323|Major Mono Display|Martian Mono|Red Hat Mono|Xanh Mono|Geist Mono|Kode Mono|B612 Mono',
  'Manuscritas': 'Caveat|Caveat Brush|Permanent Marker|Rock Salt|Shadows Into Light|Reenie Beanie|Nothing You Could Do|Homemade Apple|Covered By Your Grace|Gloria Hallelujah|Indie Flower|Patrick Hand|Kalam|Architects Daughter|Amatic SC|Just Another Hand|Cedarville Cursive|Over the Rainbow|Zeyada|La Belle Aurore|Mansalva|Nanum Pen Script|Gochi Hand|Sue Ellen Francisco|Waiting for the Sunrise|Rubik Wet Paint',
  'Caligráficas': 'Dancing Script|Pacifico|Lobster|Lobster Two|Great Vibes|Sacramento|Satisfy|Yellowtail|Allura|Alex Brush|Parisienne|Pinyon Script|Italianno|Tangerine|Monsieur La Doulaise|Mrs Saint Delafield|Herr Von Muellerhoff|Mr De Haviland|Kaushan Script|Cookie|Courgette|Playball|Damion|Petit Formal Script|UnifrakturMaguntia|Pirata One|Grenze Gotisch',
  'Decorativas': 'Rubik Glitch|Rubik Dirt|Rubik Distressed|Rubik Bubbles|Rubik Vinyl|Bungee Inline|Faster One|Fascinate Inline|Londrina Solid|Londrina Outline|Londrina Shadow|Londrina Sketch|Cabin Sketch|Fredericka the Great|Press Start 2P|Silkscreen|Pixelify Sans|DotGothic16|Orbitron|Audiowide|Megrim|Nabla|Creepster|Nosifer|Butcherman|Eater|Metal Mania|New Rocker|Rye|Sancreek|Ewert|Stardos Stencil|Allerta Stencil|Saira Stencil One|Stick No Bills|Codystar|Kumar One Outline|Train One|Reggae One|RocknRoll One|Rampart One|Yuji Boku'
};
  const S = window.Theme, root = document.documentElement, KEY = 'cra-theme-draft';
  const h = (tag, props = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k === 'style' ? Object.assign(e.style, v) : k.startsWith('on') ? e[k] = v : v != null && v !== false && e.setAttribute(k, v === true ? '' : v);
    e.append(...kids.flat(9).filter(x => x != null && x !== false)); return e;
  };
  const icon = path => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${path}"/></svg>`; return t.content.firstChild; };
  const twin = x => JSON.parse(JSON.stringify(x));

  const slim = () => matchMedia('(max-width:760px)').matches, screen = () => slim() ? 'slim' : 'wide';
  let spaces = null, point = null, frame = null, lay = null, tab = 'temas', history = [], at = 0, timer = 0, body, undoB, redoB, store = null;
  const same = () => JSON.stringify(S.data) === history[at];
  const save = () => { if (!S.write(KEY, JSON.stringify(S.whole()))) toast('Este navegador não deixou guardar o rascunho. Use Exportar para não perder as mudanças.'); store?.save(); };
  const buttons = () => { undoB.disabled = !at; redoB.disabled = at >= history.length - 1; if (store) { const n = store.pending().length; pub.textContent = n ? `Aplicar (${n})` : 'Aplicado'; pub.disabled = !n; pub.title = n ? 'Pôr as mudanças no site deste computador' : 'Tudo já está no site deste computador'; if (tab === 'historico') draw(); } };
  const commit = () => { clearTimeout(timer); if (same()) return; history = history.slice(0, at + 1).slice(-120); history.push(JSON.stringify(S.data)); at = history.length - 1; save(); buttons(); };
  // The phone beside the page (#cel), once its own editor is there: the spaces of the panel are then those of the phone
  const far = () => document.querySelector('#cel iframe')?.contentWindow.craLay, side = () => far() ? 'slim' : screen();
  const later = () => { S.dress(); far()?.take(twin(S.data)); clearTimeout(timer); timer = setTimeout(commit, 350); };
  const travel = d => { commit(); if (!history[at + d]) return; S.data = JSON.parse(history[at += d]); save(); buttons(); draw(); };
  const toast = text => { document.querySelector('.toast')?.remove(); const t = h('div', { class: 'toast', role: 'status' }, text); document.body.append(t); setTimeout(() => t.remove(), 6000); };

  const put = (box, key, v) => { const o = S.data[box] ||= {}; v == null ? delete o[key] : o[key] = v; if (!Object.keys(o).length) delete S.data[box]; };
  const back = (on, go) => h('button', { type: 'button', class: 'bk', hidden: !on, title: 'Voltar ao original', onclick: () => { go(); S.dress(); commit(); draw(); } }, 'original');
  const field = (key, label, extra, ...kids) => h('div', { class: 'f', 'data-k': key }, h('div', {}, h('span', {}, label), extra), ...kids);

  const color = key => {
    const name = S.COLORS[key][0], now = S.colors()[key], own = S.data[S.side]?.[key];
    const undo = back(own, () => put(S.side, key)), pick = h('input', { type: 'color', value: now, 'aria-label': name }), text = h('input', { class: 'hex', maxlength: 7, value: now, spellcheck: 'false', 'aria-label': name + ', código' });
    const set = v => { if (!/^#[0-9a-f]{6}$/i.test(v)) return; pick.value = v; if (document.activeElement !== text) text.value = v; put(S.side, key, v.toLowerCase()); undo.hidden = false; later(); follow(); };
    pick.oninput = () => set(pick.value); text.oninput = () => set(text.value.startsWith('#') ? text.value : '#' + text.value); pick.onchange = text.onchange = () => { commit(); follow(); };
    return field(key, name, undo, h('div', { class: 'col' }, pick, text));
  };
  // The colours that go along with another show it at once
  const follow = () => { const now = S.colors(); body.querySelectorAll('.f:has(input[type=color])').forEach(f => { const [pick, text] = f.querySelectorAll('input'); if (document.activeElement !== text) text.value = now[f.dataset.k]; pick.value = now[f.dataset.k]; }); };
  // What each slider is about, on the page (editor-spaces.js marks it there)
  const PLACES = { menu: ['.head'], edge: ['main'], card: ['main'], round: ['.pic'], big: ['.hero cra-juggle,.goal'], stick: ['.stick'], tall: ['main .btn'], pill: ['main .btn'], 'p-hero': ['.look-at .pic'], 'p-import': ['.import'], 'p-spaces': ['.spaces'], 'p-split': ['.split'], 'p-theme': ['.tryit .pic'] };
  const places = key => lay.names[key] ? (far() || lay).gaps(far() ? true : slim()).filter(g => g.k === key) : [...document.querySelectorAll(PLACES[key]?.[0] || 'none')].map(e => [e, e.getBoundingClientRect()]).filter(([, q]) => q.width).map(([e, q]) => ({ x: q.left, y: q.top, w: q.width, h: q.height, axis: 'y', still: key === 'menu' || key === 'edge' || key === 'card' }));
  const shows = (i, key, text, bare) => { // from a slider to its place: as it is taken, or its name is clicked
    if (!S.page || !(PLACES[key] || S.SPACES[key])) return () => {}; let last = 0;
    const mark = () => lay?.names[key] && far()?.point() || point, go = () => { if (!point) return; last = performance.now(); mark().show(() => places(key), text, bare); };
    i.addEventListener('pointerdown', () => { go(); mark()?.hold(true); const up = () => { mark()?.hold(false); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true); }; addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true); });
    i.addEventListener('focus', () => { if (i.matches(':focus-visible') && performance.now() - last > 300) go(); });
    return go;
  };
  const named = (f, go) => { const n = f.querySelector('span'); if (S.page) { n.classList.add('find'); n.title = 'Mostrar na página'; n.onclick = go; } return f; };
  // One of the spaces of the page, in its real measure on this screen
  const space = (k, g) => {
    const own = lay.size(g) - gapOf(k), out = h('output', {}, Math.round(lay.size(g)) + 'px'), name = S.SPACES[k], undo = back(gapOf(k) !== 0, () => setGap(k, null, side())), max = Math.ceil(Math.max(own * 2, own + 120, lay.size(g)) / 10) * 10;
    const i = h('input', { type: 'range', min: 0, max, step: 1, 'aria-label': name }); i.value = lay.size(g);
    const text = q => `${name} · ${Math.round(lay.size(q))} px`, go = shows(i, k, text);
    i.oninput = () => { const set = () => setGap(k, Math.round(+i.value - own), side()), mark = far()?.point() || point; mark ? mark.keep(set) : set(); const q = places(k)[0]; out.textContent = Math.round(q ? lay.size(q) : +i.value) + 'px'; undo.hidden = !gapOf(k); }; i.onchange = commit;
    return named(field(k, name, [undo, out], i), go);
  };
  const GROUP = [['Topo', 'heroT heroP heroB heroW'], ['Página e blocos', 'side bit1 bit2 bit3 bit4 under apart'], ['Bloco azul', 'plainO plainT plainM facts plainB'], ['Adesivos e falas', 'voicesT voicesM quotesR quotesC quotesA'], ['Final e rodapé', 'endT endC endM fits backers whoT endB footT footB'], ['Menu lateral', 'menuT menuL menuI menuR menuS']];
  const gapOf = k => S.data.gaps?.[side()]?.[k] || 0;
  const spaceList = () => { if (!lay) return []; const now = new Map(); for (const g of (far() || lay).gaps(far() ? true : slim())) if (!now.has(g.k)) now.set(g.k, g); return GROUP.map(([t, l]) => { const rows = l.split(' ').filter(k => now.has(k)).map(k => space(k, now.get(k))); return rows.length && sec(t, rows); }); };
  // The pictures of the page: the size of each, and a side cut off it, fading out
  // The same for what can be moved: each thing by its name, apart for a computer and for a phone
  const shelf = k => k in S.MOVES ? 'moves' : 'prints', printOf = k => S.framed(k in S.MOVES ? 'move' : k, S.data[shelf(k)]?.[screen()]?.[k]), PLAIN = { size: 100, tall: 100, x: 0, y: 0, l: 0, r: 0, t: 0, b: 0 };
  const setPrint = (k, more) => { const s = shelf(k), all = S.data[s] ||= {}, o = all[screen()] ||= {}, p = { ...printOf(k), ...more }; for (const n in PLAIN) if (Math.abs(p[n] - PLAIN[n]) < .05) delete p[n]; else p[n] = +p[n].toFixed(s === 'moves' ? 2 : 1); if (!p.soft) { delete p.soft; delete p.fade; } Object.keys(p).length ? o[k] = p : delete o[k]; if (!Object.keys(o).length) delete all[screen()]; if (!Object.keys(all).length) delete S.data[s]; later(); };
  const printed = k => {
    const o = printOf(k), at = 'p-' + k, hero = k === 'hero', set = more => point ? point.keep(() => setPrint(k, more)) : setPrint(k, more);
    const slide = (id, name, min, max, own) => {
      const now = Math.round(o[id]), out = h('output', {}, now + '%'), undo = back(now !== own, () => setPrint(k, { [id]: own })), i = h('input', { type: 'range', min, max, step: 1, 'aria-label': `${S.PRINTS[k]}: ${name}` }); i.value = now;
      const go = shows(i, at, () => `${name} · ${i.value}%`, true); i.oninput = () => { set({ [id]: +i.value }); out.textContent = i.value + '%'; undo.hidden = +i.value === own; }; i.onchange = commit;
      return named(field(`${at}-${id}`, name, [undo, out], i), go);
    };
    const SIDES = [['', 'Nenhum'], ['l', 'Esquerda'], ['r', 'Direita'], ['t', 'Topo'], ['b', 'Base']], had = S.data.prints?.[screen()]?.[k];
    const sides = (title, now, what, go) => h('div', { class: 'f' }, h('div', {}, h('span', {}, title)), h('div', { class: 'sides', role: 'group', 'aria-label': title }, SIDES.map(([v, name]) => h('button', { type: 'button', 'aria-pressed': String(now === v), onclick: () => { setPrint(k, go(v)); commit(); draw(); point?.show(() => places(at), () => `${what}: ${name.toLowerCase()}`, true); } }, name))));
    return sec(S.PRINTS[k], h('button', { type: 'button', class: 'b', onclick: () => frame?.pick(k, true) }, 'Ajustar na página'), slide('size', 'Tamanho', 40, 200, 100),
      slide('l', 'Corte à esquerda', 0, 85, 0), slide('r', 'Corte à direita', 0, 85, 0), slide('t', 'Corte no topo', 0, 85, 0), hero ? slide('tall', 'Altura à mostra', 40, 250, 100) : slide('b', 'Corte na base', 0, 85, 0),
      slide('x', 'Posição para os lados', -100, 100, 0), !hero && slide('y', 'Posição na altura', -100, 100, 0),
      sides('Fade em qual lado', o.soft, 'Fade', v => ({ soft: v })), o.soft && slide('fade', 'Tamanho do fade', 0, 100, 35),
      had && h('button', { type: 'button', class: 'b', onclick: () => { clearPrint(k); commit(); draw(); } }, 'Voltar este print ao original'));
  };
  const clearPrint = k => { const s = shelf(k), all = S.data[s], o = all?.[screen()]; if (!o) return; delete o[k]; if (!Object.keys(o).length) delete all[screen()]; if (!Object.keys(all).length) delete S.data[s]; S.dress(); };
  const movedList = () => { const o = S.data.moves?.[screen()]; return sec('Itens na página', h('p', { class: 'tip' }, `${finger() ? 'Toque em um título, texto, botão, ícone ou adesivo para escolher, e arraste' : 'Clique em um título, texto, botão, ícone ou adesivo e arraste'} para mudar o lugar dele ${slim() ? 'no celular' : 'no computador'}. ${finger() ? 'As bolinhas dos cantos mudam o tamanho e dois toques escrevem no texto.' : 'As linhas rosa mostram com o que ele se alinha: segure ⌘ para soltar fora delas. Os cantos mudam o tamanho, as setas do teclado ajustam de 1 em 1 e dois cliques escrevem no texto. A prévia no celular também se edita assim.'}`), o && h('button', { type: 'button', class: 'b', onclick: () => { frame?.leave(); delete S.data.moves[screen()]; if (!Object.keys(S.data.moves).length) delete S.data.moves; S.dress(); commit(); draw(); } }, `Voltar todos ao lugar (${slim() ? 'celular' : 'computador'})`)); };
  // Things put in another order by dragging one over the others, which make room for it. `done` gets the new order
  const sorting = (box, handle, done, first) => (first ? window : box).addEventListener('pointerdown', e => { // `first`: before the frame of the editor takes it
    const el = [...box.children].find(k => k.contains(e.target)); if (!el || e.button || busy() || !handle(e)) return; e.stopImmediatePropagation(); e.preventDefault();
    const was = [...box.children], r = el.getBoundingClientRect(), gx = e.clientX - r.left, gy = e.clientY - r.top; let on = false, rested = 0;
    const move = m => {
      if (m.pointerId !== e.pointerId) return; if (!on) { if (Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) < 4) return; on = true; el.classList.add('carried'); }
      const over = performance.now() > rested && [...box.children].find(k => { if (k === el) return false; const q = k.getBoundingClientRect(); return m.clientX > q.left && m.clientX < q.right && m.clientY > q.top && m.clientY < q.bottom; });
      if (over) {
        const from = new Map([...box.children].map(k => [k, k.getBoundingClientRect()])), kids = [...box.children]; kids.indexOf(over) > kids.indexOf(el) ? over.after(el) : over.before(el); rested = performance.now() + 190;
        from.forEach((q, k) => { if (k === el) return; const n = k.getBoundingClientRect(); if (n.left !== q.left || n.top !== q.top) k.animate([{ transform: `translate(${q.left - n.left}px,${q.top - n.top}px)` }, { transform: 'none' }], { duration: 180, easing: 'ease-out' }); });
      }
      el.style.translate = ''; const n = el.getBoundingClientRect(); el.style.translate = `${m.clientX - gx - n.left}px ${m.clientY - gy - n.top}px`;
    };
    const up = () => { removeEventListener('pointermove', move, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true); el.classList.remove('carried'); el.style.translate = ''; sorted = on ? performance.now() : 0; if (on && was.some((k, i) => box.children[i] !== k)) done([...box.children]); };
    addEventListener('pointermove', move, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  }, !!first);
  let sorted = 0;
  const linkNav = () => document.querySelector('footer nav'), order = list => { if (list) S.data.order = list; else delete S.data.order; S.dress(); commit(); if (tab === 'espacos') draw(); };
  const linkList = () => {
    const nav = linkNav(); if (!nav) return; const hrefs = [...nav.children].map(a => a.getAttribute('href')), step = (i, d) => { const o = [...hrefs]; [o[i], o[i + d]] = [o[i + d], o[i]]; order(o); };
    const rows = h('div', { class: 'lks' }, [...nav.children].map((a, i) => { const name = a.textContent.trim(), b = (d, sign, what) => h('button', { type: 'button', class: 'ic', title: what, 'aria-label': `${name}: ${what}`, disabled: !hrefs[i + d], onclick: () => step(i, d) }, sign); return h('div', { class: 'lk', 'data-href': hrefs[i] }, h('i', { class: 'lkh' }, '⠿'), h('span', {}, name), b(-1, '↑', 'subir'), b(1, '↓', 'descer')); }));
    sorting(rows, e => !e.target.closest('button') && (e.pointerType === 'mouse' || e.target.closest('.lkh')), kids => order(kids.map(k => k.dataset.href)));
    return sec('Links do rodapé', h('p', { class: 'tip' }, finger() ? 'Arraste pela alça ⠿ ou use as setas para mudar a ordem.' : 'Arraste aqui, ou direto no rodapé da página, para mudar a ordem.'), h('div', { 'data-k': 'footlinks' }, rows), S.data.order && h('button', { type: 'button', class: 'b', onclick: () => order(null) }, 'Voltar à ordem original'));
  };
  // The glow of the theme beside the sidebar. What is kept is what has been turned off
  const glowing = () => {
    const now = S.data.glow || {}, box = (k, name) => h('div', { class: 'f' }, h('label', { class: 'ck' }, h('input', { type: 'checkbox', checked: !now[k], onchange: e => { put('glow', k, e.target.checked ? null : true); S.dress(); commit(); draw(); } }), name));
    return sec('Brilho do tema', h('p', { class: 'tip' }, 'A cor da barra lateral passa um pouco para os azuis da página, à esquerda. Aparece no computador, com um tema escolhido (botão direito no C) ou com uma cor fixa.'), box('off', 'Ativar o brilho'), ...(now.off ? [] : [box('ground', 'Nos fundos azuis'), box('words', 'Nas letras azuis'), sizes('brilho'), color('glow')]));
  };
  // The two bands with a ground of their own: some that go with the page, to start from, and any other
  const band = (key, title, tip) => {
    const c = S.colors(), now = S.data.bands || {}, box = (k, name) => h('div', { class: 'f' }, h('label', { class: 'ck' }, h('input', { type: 'checkbox', checked: !now[k], onchange: e => { put('bands', k, e.target.checked ? null : true); S.dress(); commit(); draw(); } }), name));
    const ways = [['Lilás', S.mix('#ffffff', c.blue, .15)], ['Lilás forte', S.mix('#ffffff', c.blue, .3)], ['Céu', '#d6ebff'], ['Menta', '#d9f2df'], ['Manteiga', '#ffeeb0'], ['Pêssego', S.mix(c.cream, '#ff7e72', .24)], ['Rosa', '#ffdbe8'], ['Coral', '#ff9a8d'], ['Branco', '#ffffff'], ['Cor principal', c.blue]];
    return sec(title, h('p', { class: 'tip' }, tip), box(key + 'Off', 'Fundo próprio'), box(key + 'Line', 'Contorno de ondinhas'), ...(now[key + 'Off'] ? [] : [h('div', { class: 'sws', 'data-k': key + 's' }, ways.map(([name, v]) => h('button', { type: 'button', class: 'swt', title: name, 'aria-label': name, 'aria-pressed': String(c[key] === v), style: { background: v }, onclick: () => { put(S.side, key, v); put(S.side, key + 'Text'); S.dress(); commit(); draw(); } }))), color(key), color(key + 'Text')]));
  };
  const range = key => {
    const [name, , min, max, step, own, unit] = S.SIZES[key], now = S.data.sizes?.[key] ?? own, out = h('output', {}, now + unit), undo = back(S.data.sizes?.[key] != null, () => put('sizes', key));
    const i = h('input', { type: 'range', min, max, step, 'aria-label': name }); i.value = now;
    const go = shows(i, key, () => `${name} · ${i.value}${unit}`);
    i.oninput = () => { const set = () => { put('sizes', key, +i.value); later(); }; point && PLACES[key] ? point.keep(set) : set(); out.textContent = i.value + unit; undo.hidden = false; }; i.onchange = commit;
    return S.page && PLACES[key] ? named(field(key, name, [undo, out], i), go) : field(key, name, [undo, out], i);
  };

  // Each name in its own letters: only those letters are fetched, as it comes into view
  const samples = new Map(), sample = name => { if (!samples.has(name)) samples.set(name, fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(name).replace(/%20/g, '+')}&text=${encodeURIComponent(name)}`).then(r => r.text()).then(async t => { const f = await new FontFace('pv ' + name, `url(${t.match(/url\(([^)]+)\)/)[1]})`).load(); document.fonts.add(f); return `"pv ${name}"`; }).catch(() => '')); return samples.get(name); };
  const font = key => {
    const [name, own] = S.FONTS[key], now = S.data.fonts?.[key] || own, box = h('div', { hidden: true }), show = h('button', { type: 'button', class: 'fbtn', 'aria-expanded': 'false', style: { fontFamily: `var(--${key})` } }, now);
    const see = new IntersectionObserver(list => list.forEach(async ({ isIntersecting, target }) => { if (!isIntersecting) return; see.unobserve(target); const f = await sample(target.textContent); if (f) target.style.fontFamily = f; }), { rootMargin: '120px' });
    const choose = n => { put('fonts', key, n === own ? null : n); S.dress(); commit(); show.textContent = n; undo.hidden = n === own; box.querySelectorAll('.fo').forEach(b => b.setAttribute('aria-selected', b.textContent === n)); };
    const undo = back(S.data.fonts?.[key], () => put('fonts', key));
    show.onclick = () => {
      box.hidden = !box.hidden; show.setAttribute('aria-expanded', !box.hidden); if (box.childElementCount) return;
      const opt = n => { const b = h('button', { type: 'button', class: 'fo', role: 'option', 'aria-selected': String(n === (S.data.fonts?.[key] || own)), onclick: () => choose(n) }, n); see.observe(b); return b; };
      const list = h('div', { class: 'flist', role: 'listbox', 'aria-label': name }, h('section', {}, h('h5', {}, 'Do site'), Object.values(S.FONTS).map(f => opt(f[1]))), Object.entries(GROUPS).map(([g, names]) => h('section', {}, h('h5', {}, g), names.split('|').map(opt))));
      const find = h('input', { type: 'search', placeholder: 'Procurar fonte', 'aria-label': 'Procurar fonte', oninput: () => { const q = find.value.trim().toLowerCase(); list.querySelectorAll('section').forEach(s => { let any = false; s.querySelectorAll('.fo').forEach(b => { b.hidden = !b.textContent.toLowerCase().includes(q); any ||= !b.hidden; }); s.hidden = !any; }); } });
      box.append(h('div', { style: { height: '6px' } }), find, list);
    };
    return field(key, name, undo, show, box);
  };

  const shut = new Set(), sec = (title, ...kids) => { const d = h('details', { open: !shut.has(title) }, h('summary', {}, title), ...kids); d.ontoggle = () => d.open ? shut.delete(title) : shut.add(title); return d; };
  const sizes = group => Object.keys(S.SIZES).filter(k => S.SIZES[k][1] === group).map(range);
  const card = ([id, [name]]) => {
    const { blue, deep, ticker, hero, love, cream } = S.colors({ ...S.THEMES[id][1], ...S.data[id] });
    return h('button', { type: 'button', class: 'thm', 'aria-pressed': String(id === S.side), onclick: () => id !== S.side && S.turn(id) },
      h('span', { class: 'tv', style: { background: blue, color: hero } }, h('b', {}, S.page ? 'Someone had to' : 'Cra is the Arc'), h('i', { style: { background: '#fff' } }), h('i', { style: { background: deep } }), h('u', { style: { background: `linear-gradient(90deg,${ticker || cream} 50%,${love || cream} 50%)` } })), name + (S.data[id] ? ' ·' : ''));
  };
  const PAGES = {
    temas: () => [sec('Temas de cor', h('div', { class: 'thms' }, Object.entries(S.THEMES).map(card)), h('p', { class: 'tip' }, (S.page ? 'Clique em um tema para vestir a página com ele. ' : 'São os temas do botão do topo do site, na mesma ordem. ') + 'Em Cores você muda o que está na tela; o ponto ao lado do nome mostra os que você mudou. Fontes, espaços e textos valem para todos.'), S.data[S.side] && h('button', { type: 'button', class: 'b', onclick: () => { delete S.data[S.side]; S.dress(); commit(); draw(); } }, 'Voltar às cores deste tema')),
      sec('Rascunho', h('div', { class: 'rowb' }, h('button', { type: 'button', class: 'b', onclick: load }, 'Abrir arquivo'), store && h('button', { type: 'button', class: 'b', onclick: give }, 'Exportar'), h('button', { type: 'button', class: 'b bad', onclick: () => { S.data = twin(S.published()); commit(); draw(); toast('Tudo voltou ao que está publicado. Desfazer traz as mudanças de volta.'); } }, 'Voltar ao publicado')), h('p', { class: 'tip' }, S.page ? (finger() ? 'Toque em algo na página para escolher: depois arraste para mudar de lugar. Dois toques em um texto para escrever nele.' : 'Clique em algo na página para ir direto ao ajuste dele, ou arraste para mudar de lugar. Dois cliques em um título ou texto para escrever nele.') : 'Clique em algo na página para ir direto ao ajuste dele. Dois cliques em um título ou texto para escrever nele.'))],
    cores: () => S.page ? [sec('Site', ['blue', 'cream', 'band', 'plain', 'foot', 'deep'].map(color)), band('said', 'Faixa dos depoimentos', 'Logo abaixo do print do topo.'), band('crew', 'Faixa dos apoiadores', 'No fim da página, acima do rodapé.'), glowing(), sec('Textos', ['hero', 'topText', 'title', 'text'].map(color)), sec('Linha e adesivos', ['line', 'sticker1', 'sticker2', 'sticker3'].map(color)), sec('Botões', ['btn', 'btnText', 'dark'].map(color)), sec('Logo', ['logoA', 'logoB', 'logoC', 'logoD'].map(color))] : [sec('Site', ['blue', 'deep', 'cream', 'page', 'foot'].map(color)), sec('Textos', ['topText', 'hero', 'quote', 'title', 'text'].map(color)), sec('Faixa', ['ticker', 'tickerText'].map(color)), sec('Depoimentos', ['love', 'loveText', 'sticker1', 'sticker2', 'sticker3'].map(color)), sec('Selo do topo', ['stamp', 'stampText'].map(color)), sec('Botões', ['btn', 'btnText', 'dark'].map(color)), sec('Logo', ['logoA', 'logoB', 'logoC', 'logoD'].map(color))],
    letras: () => [sec('Fontes', Object.keys(S.FONTS).map(font)), sec('Tamanhos e ajustes', sizes('letras')), S.page && sec('Entreletras', h('p', { class: 'tip' }, 'O espaço entre as letras de cada tipo de texto. Para a esquerda aproxima, para a direita afasta.'), sizes('entreletras'))],
    espacos: () => [S.page && movedList(), S.page && linkList(), S.page && sec('Espaços na página', h('p', { class: 'tip' }, finger() ? 'Todos os vãos da página ficam marcados. Arraste a marca de cada um para cima, para baixo ou para os lados.' : 'Passe o cursor sobre um vão da página e clique no − ou no + dentro dele (segure para continuar). Também dá para arrastar o vão ou usar as setas do teclado, com Shift de 10 em 10.'), h('p', { class: 'tip' }, 'Aqui embaixo, mexa em um controle ou toque no nome dele: a página vai até o lugar e mostra onde é.'), finger() && h('button', { type: 'button', class: 'b hot', onclick: () => useSpaces(true) }, 'Ajustar os espaços na página'), h('p', { class: 'tip' }, `Agora você muda ${side() === 'slim' ? 'o celular' : 'o computador'}: cada um tem as suas medidas.${side() === 'slim' ? '' : ' Para mudar só o iPhone, abra a prévia no celular: os vãos dela também se ajustam.'}`), S.data.gaps?.[side()] && h('button', { type: 'button', class: 'b', onclick: () => { delete S.data.gaps[side()]; if (!Object.keys(S.data.gaps).length) delete S.data.gaps; later(); commit(); draw(); } }, `Voltar aos espaços originais (${side() === 'slim' ? 'celular' : 'computador'})`)), ...(S.page ? [spaceList(), sec('Menu e moldura', ['menu', 'edge'].map(range)), ['under', 'apart', 'side'].some(k => S.data.sizes?.[k] != null) && sec('Outras medidas', ['under', 'apart', 'side'].filter(k => S.data.sizes?.[k] != null).map(range))] : [sec('Espaços', sizes('espacos'))]), sec('Formas', sizes('formas'))],
  };
  if (S.page) PAGES.prints = () => [sec('Todos os prints', h('p', { class: 'tip' }, `Tamanho e corte valem para ${slim() ? 'o celular' : 'o computador'}: cada um tem os seus. Clique em um print na página: os cantos mudam o tamanho, as barras dos lados cortam, e arrastar a foto muda a posição.`), sizes('prints'), S.data.prints?.[screen()] && h('button', { type: 'button', class: 'b', onclick: () => { delete S.data.prints[screen()]; if (!Object.keys(S.data.prints).length) delete S.data.prints; S.dress(); commit(); draw(); } }, `Voltar aos prints originais (${slim() ? 'celular' : 'computador'})`)), ...Object.keys(S.PRINTS).map(printed)];
  const NAMES = { temas: 'Temas', cores: 'Cores', letras: 'Letras', espacos: 'Espaços', ...(S.page && { prints: 'Prints' }), historico: 'Histórico' };
  PAGES.historico = () => store?.view(sec) || [];
  const draw = (keep = true) => {
    const y = body.scrollTop; body.replaceChildren(...PAGES[tab]().flat(9).filter(Boolean)); body.scrollTop = keep ? y : 0;
    panel.querySelectorAll('[role=tab]').forEach(t => t.setAttribute('aria-selected', t.dataset.t === tab));
  };
  const light = key => { const f = body.querySelector(`[data-k="${key}"]`); if (!f) return; const d = f.closest('details'); if (d) d.open = true; f.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); f.classList.remove('lit'); void f.offsetWidth; f.classList.add('lit'); };
  const go = (t, key) => { tab = t; if (key) shut.clear(); draw(false); const f = key && body.querySelector(`[data-k="${key}"]`); if (f) { f.scrollIntoView({ block: 'center', behavior: 'instant' }); f.classList.add('lit'); } };

  // Files
  const give = () => {
    commit(); const url = URL.createObjectURL(new Blob([`// What the editor (?edit) changes: only what is different from the site's own look. Export it there and put it here.\nwindow.THEME_DATA = ${JSON.stringify(S.whole(), null, 2)};\n`], { type: 'text/javascript' }));
    h('a', { href: url, download: 'theme-data.js' }).click(); setTimeout(() => URL.revokeObjectURL(url), 2000); toast('theme-data.js baixado. Ele entra no lugar do arquivo de mesmo nome na pasta do site.');
    if (/^(192\.168|10)\./.test(location.hostname)) fetch('/theme', { method: 'POST', body: JSON.stringify(S.whole()) }).then(r => r.ok && toast('Ajustes enviados para o computador.')).catch(() => {});
  };
  const load = () => { const i = h('input', { type: 'file', accept: '.js,.json' }); i.onchange = async () => { try { const t = await i.files[0].text(), d = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); S.take(d); S.data = twin(S.data); commit(); draw(); toast('Arquivo aberto.'); } catch { toast('Não consegui ler esse arquivo. Escolha um theme-data.js exportado aqui.'); } }; i.click(); };
  const phone = () => { const p = document.getElementById('cel'); if (p) p.remove(); else document.body.append(h('div', { id: 'cel' }, h('iframe', { src: location.pathname + (S.page ? '?edit&mini' : ''), title: 'Prévia no celular' }))); cel.setAttribute('aria-pressed', !p); if (tab === 'espacos') draw(); };
  // The spaces set on the page itself, as in the fichário
  const setGap = (k, n, on = screen()) => { const all = S.data.gaps ||= {}, o = all[on] ||= {}; n ? o[k] = n : delete o[k]; if (!Object.keys(o).length) delete all[on]; if (!Object.keys(all).length) delete S.data.gaps; later(); };
  const finger = () => matchMedia('(pointer:coarse)').matches;
  const useSpaces = (on, show = true) => { spaces.toggle(on, show); if (on) frame?.leave(); root.classList.toggle('gapping', on && spaces.fingers); if (!spaces.fingers) S.write('cra-spaces', on ? '1' : '0'); vao.setAttribute('aria-pressed', String(on)); if (on && show) toast(spaces.fingers ? 'Arraste as marcas rosa para cima, para baixo ou para os lados.' : 'Passe o cursor sobre um vão e clique no − ou no + dele. Também dá para arrastar.'); };
  const hide = v => { spaces?.leave(); point?.away(); frame?.leave(); if (v && spaces?.fingers && spaces.on) useSpaces(false); root.classList.toggle('shut', v); if (v) { document.getElementById('cel')?.remove(); cel.setAttribute('aria-pressed', 'false'); } dispatchEvent(new Event('resize')); };

  const tool = (label, path, fn, cls = '') => h('button', { type: 'button', class: 'ic ' + cls, title: label, 'aria-label': label, onclick: fn }, icon(path));
  undoB = tool('Desfazer', 'M7 4L3 8l4 4M3 8h8.5a4.5 4.5 0 0 1 0 9H8', () => travel(-1)); redoB = tool('Refazer', 'M13 4l4 4-4 4M17 8H8.5a4.5 4.5 0 0 0 0 9H12', () => travel(1));
  const cel = tool('Prévia no celular', 'M6 2h8a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM9 15h2', phone, 'cel');
  const vao = tool('Espaçamentos: passe o cursor sobre um vão da página e clique no − ou no + dele', 'M4 3h12M4 17h12M10 6v8M7.8 8 10 5.800 12.200 8M7.800 12 10 14.200 12.200 12', () => useSpaces(!spaces.on), 'tvao');
  body = h('div', { class: 'eb' });
  const pub = h('button', { type: 'button', class: 'b hot pub', onclick: () => store ? store.apply() : give() }, 'Exportar');
  const panel = h('aside', { id: 'ed', lang: 'pt-BR', 'aria-label': 'Editor do site' },
    h('div', { class: 'et' }, undoB, redoB, cel, S.page && vao, tool('Ver sem o painel', 'M2 10s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5zM10 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', () => hide(true)), pub),
    h('div', { class: 'tabs', role: 'tablist' }, Object.entries(NAMES).map(([t, n]) => h('button', { type: 'button', role: 'tab', 'data-t': t, hidden: t === 'historico', onclick: () => go(t) }, n))), body);
  const open = h('button', { type: 'button', id: 'edback', onclick: () => hide(false) }, 'Editar o site');

  // On the page: a click goes to the setting of what was clicked, two write in it
  const SPOTS = S.page ? [['.home', 'cores', 'logoA'], ['.stick:nth-of-type(1)', 'cores', 'sticker1'], ['.stick:nth-of-type(2)', 'cores', 'sticker2'], ['.stick', 'cores', 'sticker3'], ['cra-juggle', 'espacos', 'big'], ['.btn.dark', 'cores', 'dark'], ['.soon-seal', null], ['.ticker', 'cores', 'said'], ['.backers', 'cores', 'crew'], ['.btn,.get', 'cores', 'btn'], ['h1', 'letras', 'h1'], ['h2,.facts b', 'letras', 'h2'], ['p,.facts', 'letras', 'p'], ['.look-at', 'prints', 'p-hero-size'], ['.pane:has(.import)', 'prints', 'p-import-size'], ['.pane:has(.spaces)', 'prints', 'p-spaces-size'], ['.pane:has(.split)', 'prints', 'p-split-size'], ['.pane', 'prints', 'p-theme-size'], ['.head', 'cores', 'band'], ['footer', 'cores', 'foot'], ['.plain', 'cores', 'plain'], ['.hero', 'cores', 'blue'], ['main', 'cores', 'cream']] : [['.flip', null], ['.home', 'cores', 'logoA'], ['.stamp', 'cores', 'stamp'], ['.btn.dark', 'cores', 'dark'], ['.btn', 'cores', 'btn'], ['h1', 'letras', 'h1'], ['.feature h2,.facts b', 'letras', 'h2'], ['.feature>p,.facts', 'letras', 'p'], ['.signs', 'cores', 'sticker1'], ['.ticker', 'cores', 'ticker'], ['.love', 'cores', 'love'], ['.stage', 'espacos', 'width'], ['.feature', 'cores', 'page'], ['footer', 'cores', 'foot'], ['.hero,.top', 'cores', 'blue']];
  const busy = () => root.classList.contains('shut');
  const onPage = e => {
    if (!busy() && e.target.closest('footer nav>a')) { e.preventDefault(); e.stopPropagation(); frame?.leave(); if (performance.now() - sorted > 300) go('espacos', 'footlinks'); return; }
    if (busy() || e.target.closest('#ed,#edback,#cel,.toast,.flip,.menu,.beside,.cm,.pick,.sv,.ed,.vao,.vbar,.vps,.pf')) return;
    if (e.target.closest('[contenteditable]')) return e.preventDefault();
    const link = e.target.closest('a,button'); if (link) { e.preventDefault(); e.stopPropagation(); }
    if (spaces?.just?.()) return;
    if (frame?.just()) return; if (e.detail > 1 || (!frame?.find(e.target) && spaces?.tap(e))) return; choose(e.target);
  };
  const choose = target => {
    const thing = frame?.find(target), spot = SPOTS.find(([s]) => target.closest(s)); if (spot?.[1]) go(spot[1], spot[2]); const shot = /^p-(\w+)-size$/.exec(spot?.[2])?.[1]; thing || shot ? frame?.pick(thing || shot) : frame?.leave();
  };
  const write = e => {
    if (busy() || spaces?.just?.()) return; const list = S.words(), el = list.find(w => w.contains(e.target)); if (!el || el.isContentEditable) return;
    const whole = el.querySelector(':scope>.sr'); if (whole) { el.textContent = whole.textContent; el.classList.remove('fall'); } // a title in single letters
    const before = el.innerHTML; el.contentEditable = 'true'; el.focus();
    const keys = k => { if (k.key === 'Escape') { el.innerHTML = before; el.blur(); } if (k.key === 'Enter') { k.preventDefault(); k.shiftKey ? document.execCommand('insertLineBreak') : el.blur(); } k.stopPropagation(); };
    const paste = p => { p.preventDefault(); document.execCommand('insertText', false, p.clipboardData.getData('text/plain')); };
    el.addEventListener('keydown', keys); el.addEventListener('paste', paste);
    el.addEventListener('blur', () => { el.removeEventListener('keydown', keys); el.removeEventListener('paste', paste); el.removeAttribute('contenteditable'); if (el.innerHTML !== before) { el.said = null; put('words', list.indexOf(el), el.innerHTML); S.dress(); commit(); } }, { once: true });
  };

  const start = () => {
    document.head.append(h('link', { rel: 'stylesheet', href: 'editor.css', onload: () => dispatchEvent(new Event('resize')) }));
    root.classList.add('editing'); if (!S.editing) root.classList.add('shut');
    if (S.mini) root.classList.add('mini');
    S.data = twin(S.data); history = [JSON.stringify(S.data)]; document.body.append(panel, open); buttons(); draw();
    S.words().forEach(e => e.classList.add('pickable'));
    if (S.page) { const nav = linkNav(), grab = e => e.pointerType === 'mouse' && e.target.closest?.('footer nav>a'); addEventListener('mousedown', e => { if (!busy() && e.target.closest?.('footer nav>a')) e.preventDefault(); }, true); addEventListener('dragstart', e => { if (!busy() && e.target.closest?.('footer nav>a')) e.preventDefault(); }, true); sorting(nav, grab, kids => order(kids.map(a => a.getAttribute('href'))), true); }
    addEventListener('click', onPage, true); addEventListener('dblclick', write); addEventListener('themechange', () => draw()); addEventListener('pagehide', commit);
    addEventListener('storage', e => { if (e.key === KEY) { S.data = twin(S.data); commit(); if (tab === 'espacos' && far()) draw(); } }); // the preview of the phone is edited too, and the other way round
    addEventListener('keydown', e => { if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z' || e.target.closest?.('input:not([type=range],[type=color],[type=checkbox]),[contenteditable]')) return; e.preventDefault(); travel(e.shiftKey ? 1 : -1); });
  };
  start();
  // On this computer the folder keeps the draft, its steps and every version. The preview of the phone leaves that to the page it is in
  if (!S.mini && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) import('./editor-history.js').then(async ({ keeping }) => {
    const page = S.page || 'home', adopt = all => { S.write(KEY, JSON.stringify(all)); S.reload(); S.data = twin(S.data); commit(); save(); buttons(); draw(); };
    const jump = i => { commit(); travel(i - at); };
    const got = await keeping({ S, h, KEY, page, commit, adopt, toast, changed: () => { buttons(); draw(); }, steps: full => full ? { list: history.map(x => JSON.parse(x)), at, go: jump } : { list: history.slice(-60), at: at - Math.max(0, history.length - 60) } });
    if (!got) return; commit(); store = got; if (got.first) { S.write(KEY, JSON.stringify(got.first)); S.reload(); S.data = twin(S.data); }
    const old = got.restored, now = JSON.stringify(S.data);
    if (old?.list?.length && history.length < 2) { const same = got.flat(JSON.parse(old.list[old.at] || 'null')) === got.flat(S.data); history = same ? [...old.list] : [...old.list.slice(0, old.at + 1), now]; at = same ? old.at : history.length - 1; history[at] = now; }
    else if (got.first) { history = [now]; at = 0; }
    got.first ? save() : got.pending().length && got.send(); panel.querySelector('[data-t=historico]').hidden = false; buttons(); draw(); addEventListener('pagehide', got.leave);
  });
  if (S.page) import('./editor-prints.js').then(({ framing }) => {
    frame = framing({ h, names: S.PRINTS, moves: S.MOVES, choose, free: () => !busy() && !document.querySelector('[contenteditable]'), edit: el => { const w = S.words().find(w => w === el || el.contains(w)); if (w) write({ target: w }); }, get: printOf, set: setPrint, gap: k => S.data.gaps?.[screen()]?.[k] || 0, setGap, clear: k => { clearPrint(k); commit(); if (tab === 'prints' || tab === 'espacos') draw(); }, done: () => { commit(); if (tab === 'prints' || tab === 'espacos') draw(); } });
  });
  if (S.page) import('./editor-spaces.js').then(({ spacing, marking, pointing, gaps, size }) => {
    lay = { gaps, size, names: S.SPACES }; point = pointing(h);
    const fingers = finger(); spaces = (fingers ? marking : spacing)({ h, names: S.SPACES, slim, get: k => S.data.gaps?.[screen()]?.[k] || 0, set: setGap, done: () => { commit(); if (tab === 'espacos') draw(); }, picked: k => { if (tab === 'espacos') light(k); }, free: () => !busy() && !document.querySelector('[contenteditable]') });
    if (tab === 'espacos') draw(); spaces.fingers = fingers; 
    // In the phone beside the page they are set as on the page, and the panel of the page reaches them from here
    if (S.mini) { const on = () => localStorage.getItem('cra-spaces') !== '0'; spaces.toggle(on(), false); addEventListener('storage', e => { if (e.key === 'cra-spaces') spaces.toggle(on()); }); window.craLay = { gaps, point: () => point, take: d => { S.data = d; S.dress(); } }; parent.dispatchEvent(new Event('phone')); return; }
    addEventListener('phone', () => { if (tab === 'espacos') draw(); }); if (fingers) { vao.append('Espaços'); return; }
    let was = null; try { was = localStorage.getItem('cra-spaces'); } catch {} useSpaces(was !== '0', false);
  });
})();
