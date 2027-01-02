// The home page in twelve sets of colours: the site's own, those of Cra's official logo (crabrowser.app) and ten more. The button
// at the top goes to the next one at each tap; ?theme=name opens one. It also dresses the page in what the editor changes
// (editor.js, theme-data.js).
// Loaded in the head, so nothing flashes.
window.Theme = (() => {
  const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const local = /^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)$/.test(location.hostname), asked = new URLSearchParams(location.search), editing = asked.has('edit');
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { value == null ? localStorage.removeItem(key) : localStorage.setItem(key, value); return true; } catch { return false; } };

  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const mix = (a, b, part) => { const [x, y] = [rgb(a), rgb(b)]; return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * part).toString(16).padStart(2, '0')).join(''); };
  const light = hex => { const [r, g, b] = rgb(hex).map(v => (v / 255) ** 2.2); return .2126 * r + .7152 * g + .0722 * b > .4; };
  const wide = rule => `@media(min-width:641px){${rule}}`, slim = rule => `@media(max-width:640px){${rule}}`;
  const wave = (fill, line, up, width = 1.25) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='17' height='10'>${fill ? `<path d='M0 ${up ? 10 : 0}V3c4.25 0 4.25 4 8.5 4s4.25-4 8.5-4V${up ? 10 : 0}z' fill='${fill}'/>` : ''}${line ? `<path d='M0 3c4.25 0 4.25 4 8.5 4s4.25-4 8.5-4' fill='none' stroke='${line}' stroke-width='${width}'/>` : ''}</svg>`)}")`;

  // Colours: [name in the editor, the site's own, what it writes]. One given as a function follows the others until it is set.
  const logo = id => v => `:root{--logo-${id}:${v}}#candy-${id} stop{stop-color:${v}}#candy-${id} stop:last-child{stop-color:${mix(v, '#3a1fb0', .16)}}`;
  const COLORS = {
    blue: ['Cor principal', '#3139fb', v => `:root{--blue:${v}}[fill="#3139fb"]{fill:${v}}`],
    deep: ['Cor escura', '#2702c2', v => `:root{--deep:${v}}`],
    cream: ['Bege', '#fffcec', v => `:root{--cream:${v}}[fill="#fffcec"]{fill:${v}}[stroke="#fffcec"]{stroke:${v}}`],
    page: ['Fundo dos blocos', '#ffffff', v => `html body,html body:has(.hero.grain){background-color:${v}}`],
    foot: ['Rodapé', c => c.blue, v => `footer.grain{background-color:${v}}`],
    topText: ['Menu e rodapé', c => light(c.blue) ? c.deep : '#ffffff', v => `.top.grain,.menu{color:${v}}.menu{border-color:${v}88}footer{color:${v}}.seal{filter:${light(v) ? 'none' : 'invert(1) hue-rotate(180deg)'}}`],
    hero: ['Título do topo', c => c.cream, v => `:root{--on:${v}}.hero{color:${v}}`],
    quote: ['Aspas do topo', c => c.blue === '#3139fb' ? '#7f85ff' : light(c.blue) ? mix(c.blue, c.deep, .35) : mix(c.blue, '#ffffff', .4), v => `.q{color:${v}}`],
    title: ['Títulos dos blocos', c => c.blue, v => `:root{--title:${v}}.feature h2,.facts b{color:${v}}`],
    text: ['Textos', '#696969', v => `.feature>p,.facts{color:${v}}`],
    ticker: ['Fundo da faixa', c => c.cream, v => `.ticker{background:${v}}`],
    tickerText: ['Texto da faixa', c => c.blue, v => `.ticker{color:${v}}`],
    love: ['Fundo dos depoimentos', c => c.cream, v => `.love{background:${v}}.signs .light{color:${v}}`],
    loveText: ['Texto dos depoimentos', c => c.blue, (v, c) => `.love{color:${v}}blockquote a:hover{background:${v};color:${c.love}}`],
    sticker1: ['Adesivo da mão', c => c.loveText, v => `.signs>:nth-child(1){color:${v}}`],
    sticker2: ['Adesivo do coração', c => c.loveText, v => `.signs>:nth-child(2){color:${v}}`],
    sticker3: ['Adesivo do C', c => c.loveText, v => `.signs>:nth-child(3){color:${v}}`],
    stamp: ['Fundo do selo', c => c.blue, v => `.stamp [fill="#3139fb"]{fill:${v}}`],
    stampText: ['Traço do selo', c => c.cream, v => `.stamp [fill="#fffcec"]{fill:${v}}.stamp [stroke="#fffcec"]{stroke:${v}}`],
    btn: ['Botão claro', '#ffffff', v => `.btn:not(.dark){background:${v}}`],
    btnText: ['Texto do botão claro', c => c.deep, v => `.btn:not(.dark){color:${v}}`],
    dark: ['Botão escuro', c => c.deep, v => `.btn.dark{background:${v}}`],
    logoA: ['Logo: baixo', '#8a5be5', logo('a')], logoB: ['Logo: esquerda', '#ff9084', logo('b')],
    logoC: ['Logo: detalhe', '#724bf2', logo('c')], logoD: ['Logo: topo', '#f6b04a', logo('d')],
  };
  // The official logo's four colours are #f0574f #3f6df5 #f6c34a #4fbe7e; its dark one is the ink of crabrowser.app
  const THEMES = {
    front: ['Cra blue', {}],
    official: ['Official logo', { blue: '#3f6df5', deep: '#13203f', ticker: '#f6c34a', tickerText: '#13203f', love: '#4fbe7e', loveText: '#13203f', sticker1: '#f6c34a', sticker2: '#f0574f', sticker3: '#3f6df5', stamp: '#f0574f', stampText: '#ffffff', logoA: '#f6c34a', logoB: '#f0574f', logoC: '#4fbe7e', logoD: '#3f6df5' }],
    tomato: ['Tomato', { blue: '#c93a24', deep: '#3d0f0a', cream: '#fff3dc', ticker: '#ffc94d', tickerText: '#3d0f0a', love: '#ffd9c7', loveText: '#3d0f0a', stamp: '#2b7a58', stampText: '#ffffff', sticker1: '#e08a12', sticker2: '#c93a24', sticker3: '#2b7a58', logoA: '#ffc94d', logoB: '#c93a24', logoC: '#ffd9c7', logoD: '#2b7a58' }],
    forest: ['Forest', { blue: '#1c6a4d', deep: '#0b2f22', cream: '#f8f3dc', ticker: '#f2b33d', tickerText: '#0b2f22', love: '#cfe3a8', loveText: '#0b2f22', stamp: '#d6502c', stampText: '#ffffff', sticker1: '#d98a00', sticker2: '#d6502c', sticker3: '#1c6a4d', logoA: '#f2b33d', logoB: '#d6502c', logoC: '#cfe3a8', logoD: '#1c6a4d' }],
    lagoon: ['Lagoon', { blue: '#0b6b7c', deep: '#062c36', cream: '#fbf1df', ticker: '#ff9d72', tickerText: '#062c36', love: '#a9e0d3', loveText: '#062c36', stamp: '#ffcf5c', stampText: '#062c36', sticker1: '#f08a4b', sticker2: '#e2553f', sticker3: '#0b6b7c', logoA: '#ff9d72', logoB: '#e2553f', logoC: '#a9e0d3', logoD: '#0b6b7c' }],
    grape: ['Grape soda', { blue: '#5b33c9', deep: '#220f57', cream: '#f6f0ff', ticker: '#d6ec4f', tickerText: '#220f57', love: '#d9c8ff', loveText: '#220f57', stamp: '#d6ec4f', stampText: '#220f57', sticker1: '#ffffff', sticker2: '#e0447c', sticker3: '#5b33c9', logoA: '#d6ec4f', logoB: '#e0447c', logoC: '#d9c8ff', logoD: '#5b33c9' }],
    plum: ['Plum', { blue: '#6a2c91', deep: '#2c0d42', cream: '#fff0e2', ticker: '#ffb98a', tickerText: '#2c0d42', love: '#f3cfe6', loveText: '#2c0d42', stamp: '#d23a72', stampText: '#ffffff', sticker1: '#f08a4b', sticker2: '#d23a72', sticker3: '#6a2c91', logoA: '#ffb98a', logoB: '#d23a72', logoC: '#f3cfe6', logoD: '#6a2c91' }],
    raspberry: ['Raspberry', { blue: '#c2255c', deep: '#4a0a24', cream: '#fff0ea', ticker: '#ffb8a1', tickerText: '#4a0a24', love: '#ffd6e2', loveText: '#4a0a24', stamp: '#ffb13d', stampText: '#4a0a24', sticker1: '#ef8a1d', sticker2: '#c2255c', sticker3: '#7a3fc4', logoA: '#ffb8a1', logoB: '#c2255c', logoC: '#ffd6e2', logoD: '#7a3fc4' }],
    terracotta: ['Terracotta', { blue: '#a8492a', deep: '#3a160b', cream: '#fdf1e0', ticker: '#e9c46a', tickerText: '#3a160b', love: '#c9d8b6', loveText: '#3a160b', stamp: '#24686c', stampText: '#ffffff', sticker1: '#d59a2a', sticker2: '#a8492a', sticker3: '#24686c', logoA: '#e9c46a', logoB: '#a8492a', logoC: '#c9d8b6', logoD: '#24686c' }],
    midnight: ['Midnight', { blue: '#1f2140', deep: '#4d3bd1', cream: '#f6efe2', ticker: '#a99bff', tickerText: '#1f2140', love: '#ffb3a0', loveText: '#1f2140', stamp: '#ff7e72', stampText: '#1f2140', sticker1: '#ffffff', sticker2: '#e0453c', sticker3: '#1f2140', logoA: '#a99bff', logoB: '#e0453c', logoC: '#ffb3a0', logoD: '#1f2140', btnText: '#1f2140' }],
    sunflower: ['Sunflower', { blue: '#f9c846', deep: '#2b2140', cream: '#fffaf0', hero: '#2b2140', ticker: '#ff8f6b', tickerText: '#2b2140', love: '#fff0b8', loveText: '#2b2140', stamp: '#2f5fe0', stampText: '#ffffff', sticker1: '#f08a1d', sticker2: '#e2452f', sticker3: '#2f5fe0', logoA: '#ff8f6b', logoB: '#e2452f', logoC: '#fff0b8', logoD: '#2f5fe0', title: '#2b2140' }],
    cotton: ['Cotton candy', { blue: '#ffc2d4', deep: '#4b1436', cream: '#fffaf5', hero: '#4b1436', ticker: '#a8dcff', tickerText: '#4b1436', love: '#d5f2d2', loveText: '#4b1436', stamp: '#d6336f', stampText: '#ffffff', sticker1: '#e39b1b', sticker2: '#d6336f', sticker3: '#2f7fc4', logoA: '#a8dcff', logoB: '#d6336f', logoC: '#d5f2d2', logoD: '#2f7fc4', title: '#b0245a' }],
  };
  const ORDER = Object.keys(THEMES), PAGE = root.dataset.page; // the other home page (thread.html) has its own part of what is edited, under its name

  // Everything else: [name, group, smallest, largest, step, the site's own, unit, what it writes]
  const SIZES = {
    h1: ['Tamanho do título do topo', 'letras', 60, 150, 1, 100, '%', v => wide(`.hero h1{font-size:${.56 * v}px;line-height:${.48 * v}px;max-width:${5.9 * v}px;min-height:${1.44 * v}px}`) + slim(`.hero h1{font-size:${.43 * v}px;line-height:${.4 * v}px;min-height:${1.6 * v}px}`)],
    h2: ['Tamanho dos títulos', 'letras', 60, 160, 1, 100, '%', v => wide(`.feature h2{font-size:${.4 * v}px;line-height:${.4 * v}px}`) + slim(`.feature h2{font-size:${.33 * v}px;line-height:${.34 * v}px}`)],
    p: ['Tamanho dos textos', 'letras', 13, 24, .5, 17, 'px', v => `.feature>p{font-size:${v}px}.facts{font-size:${v - 1}px}`],
    weight: ['Peso dos títulos', 'letras', 300, 900, 50, 800, '', v => `.hero h1,.feature h2,.facts b,blockquote p{font-weight:${v}}`],
    track: ['Entreletras dos títulos', 'letras', -90, 60, 1, -42, '', v => `.hero h1,.feature h2,blockquote p{letter-spacing:${v / 1000}em}`],
    lead: ['Entrelinhas dos títulos', 'letras', 80, 140, 1, 100, '%', v => `.hero h1,.feature h2{line-height:${(v / 100).toFixed(2)}}`],
    leading: ['Entrelinhas dos textos', 'letras', 100, 220, 5, 150, '%', v => `.feature>p,.facts{line-height:${v / 100}}`],
    top: ['Acima do título do topo', 'espacos', 0, 200, 1, 63, 'px', v => `.hero{padding-top:${v}px}`],
    stage: ['Entre os botões e a janela', 'espacos', 10, 200, 1, 52, 'px', v => `.hero-stage{margin-top:${v}px}`],
    gap: ['Entre os blocos', 'espacos', 30, 260, 2, 122, 'px', v => `.feature{padding-top:${v}px}`],
    under: ['Entre o título e o texto', 'espacos', 0, 60, 1, 14, 'px', v => `.feature>p{margin-top:${v}px}`],
    shot: ['Entre o texto e a imagem', 'espacos', 0, 140, 1, 50, 'px', v => `.feature .stage{margin-top:${v}px}`],
    width: ['Largura das imagens', 'espacos', 700, 1500, 10, 1160, 'px', v => wide(`.stage,.hero-stage{width:min(${v}px,100% - 48px)}`)],
    ticker: ['Altura da faixa', 'espacos', 40, 130, 1, 66, 'px', v => `.track a{height:${v}px}`],
    love: ['Acima e abaixo dos depoimentos', 'espacos', 20, 160, 1, 58, 'px', v => `.love{padding-block:${v}px}`],
    round: ['Cantos dos botões', 'formas', 0, 24, 1, 10, 'px', v => `.btn{border-radius:${v}px}`],
    tall: ['Altura dos botões', 'formas', 36, 72, 1, 46, 'px', v => `.btn:not(.small){height:${v}px}`],
    long: ['Largura dos botões', 'formas', 210, 380, 1, 273, 'px', v => `.btn:not(.small){width:${v}px}`],
    signs: ['Tamanho dos adesivos', 'formas', 40, 110, 1, 60, 'px', v => `.signs :is(span,svg){width:${v}px;height:${v}px}`],
    stamp: ['Tamanho do selo do topo', 'formas', 80, 220, 1, 152, 'px', v => wide(`.stamp{width:${v}px}`)],
  };
  const FONTS = { display: ['Fonte dos títulos', 'Figtree', 'system-ui,sans-serif'], body: ['Fonte dos textos', 'Inter', 'system-ui,sans-serif'], mono: ['Fonte dos detalhes', 'Space Mono', 'ui-monospace,monospace'] };
  if (PAGE) {
    const put = (key, name, own, write) => { delete COLORS[key]; COLORS[key] = [name, own, write]; }, v1 = name => v => `:root{--${name}:${v}}`, part = name => v => `:root{--${name}:${v / 100}}`, px = name => v => `:root{--${name}:${v}px}`;
    for (const key of ['page', 'quote', 'ticker', 'tickerText', 'love', 'loveText', 'stamp', 'stampText']) delete COLORS[key];
    COLORS.cream[0] = 'Fundo da página'; COLORS.deep[0] = 'Cor escura (texto dos botões claros)'; COLORS.hero[0] = 'Textos sobre a cor principal';
    put('topText', 'Menu lateral', c => c.hero, v => `.head{color:${v}}`);
    put('foot', 'Rodapé', c => c.blue, v => `footer.grain{background-color:${v}}`);
    put('band', 'Moldura e menu', c => mix(c.blue, '#000000', .14), v1('around'));
    put('plain', 'Bloco da privacidade', c => c.blue, v => `.plain.grain{background-color:${v}}`);
    put('line', 'Linha e bolinha', c => c.title, v => `:is(body,main)>.line :is(path,circle){stroke:${v}}.end :is(cra-juggle,cra-kick){color:${v}}`);
    put('text', 'Textos', '#4b4a63', v1('text'));
    put('btn', 'Botão claro', '#ffffff', v => `.hero .btn,.get{background:${v}}`); put('btnText', 'Texto do botão claro', c => c.deep, v => `.hero .btn,.get{color:${v}}`);
    // The two bands with a ground of their own: what people say, and who keeps it going. Their letters are light on a dark one
    const on = key => c => light(c[key]) ? (light(c.title) ? c.deep : c.title) : c.hero;
    put('said', 'Fundo', c => mix('#ffffff', c.blue, .15), v1('said')); put('saidText', 'Texto', on('said'), v1('said-ink'));
    put('crew', 'Fundo', c => mix(c.cream, '#ff7e72', .24), v1('crew')); put('crewText', 'Texto', on('crew'), v1('crew-ink'));
    put('glow', 'Cor fixa, em vez da do tema', '#ff7e72', v => `:root{--glow-own:linear-gradient(${v} 0 0)}html .spill.spill{display:block;filter:none}`);
    put('dark', 'Botão do final', c => c.title, v => `.btn.dark{background:${v}}`);
    ['mão', 'coração', 'C'].forEach((name, i) => put('sticker' + (i + 1), 'Adesivo d' + (i ? 'o ' : 'a ') + name, ['#3139fb', '#ff7e72', '#3139fb'][i], v => `.stick:nth-of-type(${i + 1}){color:${v}}`));
    for (const key in SIZES) delete SIZES[key];
    Object.assign(SIZES, {
      h1: ['Tamanho do título do topo', 'letras', 50, 140, 1, 100, '%', part('h1')], h2: ['Tamanho dos títulos', 'letras', 50, 160, 1, 100, '%', part('h2')],
      p: ['Tamanho dos textos', 'letras', 13, 26, .5, 18, 'px', px('size')], weight: ['Peso dos títulos', 'letras', 300, 900, 50, 800, '', v1('weight')],
      track: ['Todos os títulos', 'entreletras', -90, 100, 1, -50, '', v => `:root{--track:${v / 1000}em}main .plain h2{letter-spacing:${v / 1000}em}`],
      // One kind of text at a time, over what all the titles have
      ...Object.fromEntries([['trackTop', 'Título do topo', -50, 'main .hero h1'], ['trackBits', 'Títulos dos blocos', -40, 'main .bit .words h2'], ['trackBlue', 'Título do bloco azul', -40, 'main .plain.plain h2'], ['trackQuote', 'Depoimentos', -45, 'main blockquote p'], ['trackEnd', 'Título do final', -50, 'main .end h2'], ['trackText', 'Textos', 0, 'main :is(.hero p,.words p,.facts li)'], ['trackBtn', 'Botões', -10, 'main .btn,.head .get'], ['trackMenu', 'Menu lateral', 0, '.head .links .tab a'], ['trackFoot', 'Links do rodapé', 0, 'footer nav>a:not(.support)']]
        .map(([key, name, own, at]) => [key, [name, 'entreletras', -90, 150, 1, own, '', v => `${at}{letter-spacing:${v / 1000}em}`]])),
      lead: ['Entrelinhas dos títulos', 'letras', 80, 150, 1, 100, '%', part('lead')], leading: ['Entrelinhas dos textos', 'letras', 100, 220, 5, 155, '%', part('leading')],
      under: ['Entre o título e o texto', 'espacos', 0, 70, 1, 20, 'px', px('under')], apart: ['Entre o texto e a imagem', 'espacos', 0, 250, 5, 100, '%', part('apart')],
      side: ['Margem dos lados', 'espacos', 16, 260, 2, 108, 'px', v => `@media(min-width:1000px){:root{--side:calc(${v}px + var(--g-side,0px))}}`],
      menu: ['Largura do menu lateral', 'espacos', 180, 320, 2, 200, 'px', px('menu')], edge: ['Moldura em volta da página', 'espacos', 0, 40, 1, 10, 'px', px('edge')],
      card: ['Cantos da página', 'formas', 0, 40, 1, 6, 'px', px('card')], round: ['Cantos das imagens', 'prints', 100, 400, 5, 100, '%', part('curve')],
      big: ['Tamanho dos C, da linha e da bolinha', 'formas', 60, 180, 5, 100, '%', part('big')], stick: ['Tamanho dos adesivos', 'formas', 50, 180, 5, 100, '%', part('stick')],
      glow: ['Força', 'brilho', 5, 100, 1, 50, '%', v => `:root{--glow:${v / 100}}`], glowFar: ['Até onde vai', 'brilho', 80, 1200, 10, 460, 'px', v => `:root{--glow-far:${v}px}`],
      tall: ['Altura dos botões', 'formas', 36, 76, 1, 46, 'px', px('tall')], pill: ['Cantos dos botões', 'formas', 0, 38, 1, 10, 'px', px('pill')],
    });
  }

  // The empty places that are set on the page itself (editor-spaces.js). thread.css adds --g-… to each: how much more or less than
  // its own it has, apart for a wide screen and for a phone
  const SPACES = !PAGE ? {} : {
    heroT: 'Acima do título', heroP: 'Do título ao texto', heroB: 'Do texto ao botão', heroW: 'Do botão à janela', side: 'Margem dos lados',
    bit1: 'Acima de “Moving out of Arc?”', bit2: 'Acima de “Space for the different sides”', bit3: 'Acima de “Your perfect setup”', bit4: 'Acima de “Your browser, your way”', under: 'Do título ao texto dos blocos', apart: 'Do texto à imagem',
    plainO: 'Antes do bloco azul', plainT: 'Bloco azul, em cima', plainM: 'Do título às três frases', plainB: 'Bloco azul, embaixo', facts: 'Entre as três frases',
    voicesT: 'Acima dos adesivos', voicesM: 'Dos adesivos às falas', quotesR: 'Entre as falas', quotesC: 'Entre as colunas de falas', quotesA: 'Da fala ao autor',
    endT: 'Acima do C do final', endC: 'Do C ao título final', endM: 'Do título ao botão final', fits: 'Do botão final ao texto do macOS', backers: 'Do texto do macOS à faixa dos apoiadores', whoT: 'Acima de “The people keeping Cra going”', endB: 'Abaixo dos apoiadores, dentro da faixa', footT: 'Rodapé, em cima', footB: 'Rodapé, embaixo',
    menuT: 'Acima da logo', menuL: 'Da logo aos links', menuI: 'Entre os links', menuR: 'Dos links ao traço', menuS: 'Do traço ao botão',
  };

  // The pictures of the page: how big each is, a side of it that is cut off, and the side it fades out on: that of the cut unless told which. Apart for a computer and for a phone.
  // `high` is how tall one is as the page has it, so that what is under it moves along
  const PRINTS = !PAGE ? {} : { hero: 'Janela do topo', import: 'Moving out of Arc?', spaces: 'Space for the different sides', split: 'Your perfect setup', theme: 'Your browser, your way' };
  // What can be moved and made bigger or smaller, one by one: its name, where it is, and how far down it starts from
  const MOVES = !PAGE ? {} : { soon: ['Selo Coming soon', '.hero .soon-seal'], title: ['Título do topo', '.hero h1'], ask: ['Arc users', '.hero .byline'], intro: ['Texto do topo', '.hero p'], mac: ['Botão do topo', '.hero .go>.btn'], phone: ['or for iPhone', '.hero .go>.also'], cee: ['C do topo', '.hero cra-juggle'],
    ...Object.fromEntries([1, 2, 3, 4].flatMap(n => [['t' + n, [`Título ${n}`, `.bit:nth-of-type(${n + 1}) h2`]], ['p' + n, [`Texto ${n}`, `.bit:nth-of-type(${n + 1}) .words p`]]])),
    lock: ['Cadeado', '.plain .lock'], plain: ['Título do bloco azul', '.plain h2'], ...Object.fromEntries([1, 2, 3].map(n => ['f' + n, [`Texto ${n} do bloco azul`, `.plain .facts li:nth-child(${n})`]])),
    ...Object.fromEntries([1, 2, 3].map(n => ['s' + n, [`Adesivo ${n}`, `.stick:nth-of-type(${n})`]])), ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(n => ['q' + n, [`Fala ${n}`, `.quotes>:nth-child(${n})`, n % 2 ? '' : '70px']])),
    goal: ['C do final', '.end .goal'], last: ['Título do final', '.end h2'], icons: ['Ícones do final', '.end .systems'], dark: ['Botão do final', '.end .get-box>a'], fits: ['Texto do macOS', '.end .fits'], backers: ['Apoiadores', '.end .backers'], links: ['Links do rodapé', 'footer nav'], seal: ['Selo do rodapé', 'footer .seal'],
    rule: ['Divisória do menu', '.head .rule'], stars: ['Estrelas do GitHub', '.head .stars'], sicons: ['Ícones do menu', '.head .systems'], get: ['Botão do menu', '.head .get'] };
  const moved = (key, o, slim) => { const f = framed('move', o), base = !slim && MOVES[key][2]; return `${MOVES[key][1]}{${f.size !== 100 ? `scale:${f.size / 100};` : ''}${f.x || f.y ? `translate:${f.x}% ${base ? `calc(${f.y}% + ${base})` : f.y + '%'};` : ''}}`; };
  // How a picture was set: its size, what is cut off each side and how far it was moved, in hundredths of it, and a side that fades out.
  // `tall` is how much of the window at the top is seen. Before, only one side could be cut (`side`, `cut`)
  const CUTS = ['l', 'r', 't', 'b'];
  const framed = (key, o = {}) => {
    const num = (v, lo, hi, own) => Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : own, old = CUTS.includes(o.side) ? o.side : '', far = key === 'move' ? 4000 : 100, f = { size: num(o.size, 40, 200, 100), tall: num(o.tall, 40, 250, 100), x: num(o.x, -far, far, 0), y: num(o.y, -far, far, 0), soft: o.soft ? (CUTS.includes(o.soft) ? o.soft : '') : old, fade: num(o.fade, 0, 100, 35) };
    for (const at of CUTS) f[at] = num(o[at], 0, 88, old === at ? num(o.cut, 0, 85, 15) : 0);
    for (const [a, b] of ['lr', 'tb']) if (f[a] + f[b] > 88) f[b] = 88 - f[a];
    if (key === 'hero' && f.b) { f.tall = Math.max(40, f.tall * (1 - f.b / 100)); f.b = 0; } return f;
  };
  const printed = (key, o, slim) => {
    const f = framed(key, o), s = f.size / 100, [l, r, t, b, x, y] = ['l', 'r', 't', 'b', 'x', 'y'].map(n => f[n] / 100), fade = f.soft ? f.fade / 100 : 0, cut = { l, r, t, b }, any = l || r || t || b;
    // The side that fades: how long the picture is towards it, and how far inside its box that begins
    const mask = (len, off, from) => { const p = n => `calc(${off} + ${len}*${(from + fade * n).toFixed(4)})`, v = `linear-gradient(to ${{ l: 'right', r: 'left', t: 'bottom', b: 'top' }[f.soft]},${fade ? `#0000 ${p(0)},#0002 ${p(.25)},#0008 ${p(.5)},#000d ${p(.75)},#000 ${p(1)}` : `#0000 ${p(0)},#000 ${p(0)}`})`; return `-webkit-mask-image:${v};mask-image:${v};`; };
    const gone = CUTS.map(at => `--cut-${at}:${(cut[at] + (f.soft === at ? fade * .3 : 0)).toFixed(4)}`).join(';') + ';', clip = any ? `clip-path:inset(${[t, r, b, l].map(n => (n * 100).toFixed(2) + '%').join(' ')} round ${slim && key !== 'hero' ? 'calc(11px*var(--curve,1))' : 'calc(1.5%*var(--curve,1))/calc(2.43%*var(--curve,1))'});` : '';
    if (key === 'hero') {
      const wide = `${slim ? '560px' : '100%'}*${s}`, side = f.soft, off = side === 'b' ? '(100% - var(--tall-at))' : side === 't' ? `100%*${t}` : slim && side === 'r' && !r ? 'max(0px,100% - 100vw + var(--side))' : '0px', room = '(100% - 2*var(--side))';
      return `:root{--hero:${s};--hero-tall:${f.tall / 100};--hero-in:${slim ? `max(0px,${room} - 560px*${(s * (1 - r + x)).toFixed(4)})` : `calc(${room}*${Math.max(0, 1 - s * (1 - r + x)).toFixed(4)})`}}.look-at .pic{${gone.replace(/--cut-b:[^;]*;/, '')}width:calc(${wide});max-width:none;${clip}${t ? `margin-top:calc(${wide}*${(-t / 1.6194).toFixed(4)});` : ''}${x ? `translate:${x * 100}% 0;` : ''}${side ? mask('tb'.includes(side) ? 'var(--tall-at)' : slim && side === 'r' && !r ? 'min(100%,100vw - var(--side))' : '100%', off, 'lr'.includes(side) ? cut[side] : 0) : ''}}`;
    }
    const n = Object.keys(PRINTS).indexOf(key) + 1, high = slim ? { import: '(100% + 12px)/1.7085', spaces: '390px', split: '330px', theme: '412px' }[key] : key === 'import' ? '100%/1.7085' : key === 'theme' ? '(100%/1.62 + 32px)' : '100%/1.62', P = f.soft ? 60 : 0, go = v => `calc((100% - ${2 * P}px)*${v})`, at = `.bit:nth-of-type(${n}) .pane`;
    return `${at}{${gone}scale:${s};transform-origin:${slim ? '50%' : n % 2 ? `calc(100% - ${P}px)` : P + 'px'} ${P}px;margin:calc(${-P}px - ${high}*${(t * s).toFixed(4)}) ${-P - (slim ? 6 : 0)}px calc(${-P}px + ${high}*${(s - 1 - b * s).toFixed(4)});${x || y ? `translate:${go(x)} ${go(y)};` : ''}${any ? 'filter:drop-shadow(0 1px 1px #1a1a4026) drop-shadow(0 14px 18px #1a1a4024);' : ''}${P ? `border:${P}px solid #0000;${mask(`(100% - ${2 * P}px)`, P + 'px', cut[f.soft])}-webkit-mask-origin:border-box;mask-origin:border-box;` : ''}}${clip ? `${at} ${key === 'theme' ? '.win' : '.pic'}{${clip}}` : ''}`;
  };

  // The draft of the editor counts only where it is being edited; everyone else sees what was published
  const mineOnly = all => { if (PAGE) return all?.[PAGE] || {}; const { thread, ...rest } = all || {}; return rest; };
  const draft = local || editing, published = () => mineOnly(window.THEME_DATA);
  // A draft that “Aplicar” already put in theme-data.js gives way to that file, as it is when the page opens
  const applied = read('cra-theme-applied'), done = applied && read('cra-theme-draft') === applied;
  const stored = () => { try { const kept = read('cra-theme-draft'); return (draft && !(done && kept === applied) && JSON.parse(kept)) || window.THEME_DATA || {}; } catch { return window.THEME_DATA || {}; } };
  // The sidebar went back to its own blue: a draft from before that, still with the dark one, gives it up once
  if (draft && !read('cra-blue-again')) { try { const old = JSON.parse(read('cra-theme-draft')); if (old?.thread?.front?.band === '#171a7d') { delete old.thread.front.band; write('cra-theme-draft', JSON.stringify(old)); } write('cra-blue-again', '1'); } catch {} }
  const load = () => mineOnly(stored());
  // Both pages together, as they are kept and exported: this one's part as it is now, and the other's untouched
  const whole = () => { const all = stored(); if (PAGE) { const out = { ...all, [PAGE]: data }; if (!Object.keys(data).length) delete out[PAGE]; return out; } return { ...data, ...(all.thread && { thread: all.thread }) }; };
  // How the new page opens for whoever has chosen nothing: the theme, the icon of the sidebar and the colours picked for it. `css` is
  // what the theme editor makes of `pad`, kept here so that they are there from the first paint
  const START = PAGE && { theme: 'official', icon: 'Schoolbook', pad: { key: ['#C0D5F6', '#FBC9C2', '#EAF4BE'], wheel: 'across', held: { h: -140.85919602926646, s: .19638079222578353, b: .9542645819582897 }, intensity: 1, noise: .3, texture: 'grain', mode: 'light' },
    css: {'--skin': 'linear-gradient(rgb(255 255 255 / 0.00),rgb(255 255 255 / 0.00)),linear-gradient(rgb(234 244 190 / 0.0000),rgb(234 244 190 / 0.1682),rgb(234 244 190 / 0.2837),rgb(234 244 190 / 0.3895),rgb(234 244 190 / 0.4914),rgb(234 244 190 / 0.5918),rgb(234 244 190 / 0.6919),rgb(234 244 190 / 0.7928),rgb(234 244 190 / 0.8948)),linear-gradient(135deg, rgb(204.0 219.5 243.9) 0%,rgb(210.0 218.6 239.3) 9.5%,rgb(215.8 217.7 234.6) 19%,rgb(221.4 216.7 229.9) 28.5%,rgb(226.9 215.6 225.1) 38%,rgb(232.2 214.5 220.3) 47.5%,rgb(237.5 213.3 215.4) 57%,rgb(242.6 212.0 210.5) 66.5%,rgb(247.6 210.6 205.4) 76%)', '--skin-flat': 'rgb(215.8 217.7 234.6)', '--skin-on': 'rgb(22.9 20.4 33.1)', '--star': 'rgb(148.4 96.7 22.9)'} };
  const known = name => Object.hasOwn(THEMES, name ?? '') ? name : START ? START.theme : 'front';
  let data = load(), side = known(asked.get('theme') || read('cra-theme'));

  const hex = v => /^#[0-9a-f]{6}$/i.test(v) ? v : null;
  const mine = () => ({ ...THEMES[side][1], ...data[side] });
  const startPad = () => START && side === START.theme && !data[side]?.blue && !data[side]?.band ? START.pad : null; // a colour set in the editor comes before it
  const colors = (set = mine()) => {
    const all = {};
    for (const key in COLORS) { const own = COLORS[key][1]; all[key] = hex(set[key]) || (typeof own === 'function' ? own(all) : own); }
    return all;
  };
  const fontLink = name => {
    const id = 'font-' + name.replace(/\W/g, '');
    if (document.getElementById(id) || Object.values(FONTS).some(font => font[1] === name)) return;
    const link = Object.assign(document.createElement('link'), { id, rel: 'stylesheet' }), family = encodeURIComponent(name).replace(/%20/g, '+');
    link.href = `https://fonts.googleapis.com/css2?family=${family}:wght@400;600;700;800;900&display=swap`;
    link.onerror = () => { link.onerror = null; link.href = `https://fonts.googleapis.com/css2?family=${family}&display=swap`; };
    document.head.append(link);
  };
  const css = () => {
    const now = colors(), set = mine(), out = [];
    // A colour that follows another is written only when it no longer is the site's own
    if (Object.keys(set).length) for (const key in COLORS) if (hex(set[key]) || typeof COLORS[key][1] === 'function') out.push(COLORS[key][2](now[key], now));
    if (Object.keys(set).length) out.push(`:root{--wave:${wave('', now.blue)};--wave-light:${wave('', now.hero)};--wave-down:${wave(now.blue, mix(now.blue, '#ffffff', .15))};--wave-fill:${wave(now.ticker, now.tickerText)};--wave-love:${wave(now.love, now.loveText, true)};--wave-up:${wave(now.ticker || now.cream, '', true)}}`);
    for (const key in SIZES) { const v = data.sizes?.[key]; if (Number.isFinite(v)) out.push(SIZES[key][7](v)); }
    for (const [screen, when] of [['wide', 'min-width:761px'], ['slim', 'max-width:760px']]) {
      const set = Object.entries(data.gaps?.[screen] || {}).filter(([k, v]) => Object.hasOwn(SPACES, k) && Number.isFinite(v)); if (set.length) out.push(`@media(${when}){:root{${set.map(([k, v]) => `--g-${k}:${v}px`).join(';')}}}`);
    }
    for (const [screen, when] of [['wide', 'min-width:761px'], ['slim', 'max-width:760px']]) for (const key in PRINTS) { const o = data.prints?.[screen]?.[key]; if (o) out.push(`@media(${when}){${printed(key, o, screen === 'slim')}}`); }
    for (const [screen, when] of [['wide', 'min-width:761px'], ['slim', 'max-width:760px']]) for (const key in MOVES) { const o = data.moves?.[screen]?.[key]; if (o) out.push(`@media(${screen === 'wide' && MOVES[key][1].startsWith('.head') ? 'min-width:1000px' : when}){${moved(key, o, screen === 'slim')}}`); }
    // The glow beside the sidebar: none, or not on the ground, or not on the letters, which then lie over it
    if (PAGE) { const g = data.glow || {}; if (g.off) out.push('html .spill.spill.spill{display:none!important}'); if (g.ground) out.push('.hero>.sky{z-index:1}main .plain,footer{z-index:1}'); if (g.words) out.push('main :is(.words,.quotes,.ticker .rail,.end h2,.end .get-box,.end .fits,.sea,.who){position:relative;z-index:1}'); const b = data.bands || {}; for (const [k, s] of [['said', '.ticker'], ['crew', '.backers']]) { if (b[k + 'Off']) out.push(`${s} .tint{display:none}${s}{color:var(--title,var(--ink))}`); if (b[k + 'Line']) out.push(k === 'said' ? '.ticker::before,.ticker::after{display:none}' : '.backers::before{display:none}'); } }
    for (const key in FONTS) { const name = data.fonts?.[key]; if (name && /^[\w ]+$/.test(name)) { fontLink(name); out.push(`:root{--${key}:"${name}",${FONTS[key][2]}}`); } }
    return out.join('\n');
  };

  // Texts: only the words, and the few tags the page itself uses in them
  const WORDS = PAGE ? 'h1 .say,.words h2,.hero p,.words p,.plain h2,.facts li,.end h2' : 'h1 .say,.feature h2,.feature>p,.facts li,.final h2', own = new Map();
  const clean = html => {
    const box = new DOMParser().parseFromString(html, 'text/html').body;
    const pass = node => [...node.childNodes].map(n => {
      if (n.nodeType === 3) return n.cloneNode();
      if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.nodeName)) return '';
      const inner = pass(n), tag = n.nodeName.toLowerCase(), href = n.getAttribute('href') || '';
      if (!['b', 'em', 'u', 'br', 'a'].includes(tag) || (tag === 'a' && !/^(https:\/\/|[\w-]+\.html)/.test(href))) return inner;
      const e = document.createElement(tag); if (tag === 'a') e.href = href; e.append(...inner.flat(9)); return e;
    });
    return pass(box).flat(9);
  };
  const words = () => [...document.querySelectorAll(WORDS)];
  const say = () => words().forEach((e, i) => {
    if (!own.has(e)) own.set(e, e.innerHTML);
    const text = data.words?.[i];
    if (e === document.activeElement || (text ?? null) === (e.said ?? null)) return;
    e.said = text; e.replaceChildren(...clean(text ?? own.get(e)));
  });

  // The links at the foot of the page, in the order given to them (`order`: their addresses). One it does not know stays after the one before it
  let links = null;
  const arrange = () => {
    const nav = document.querySelector('footer nav'); if (!nav) return; links ||= [...nav.children]; const here = href => href.replace(/^index\.html(?=#)/, ''), at = a => here(a.getAttribute('href')), said = Array.isArray(data.order) ? data.order.map(here) : [], out = [];
    for (const href of said) { const a = links.find(a => at(a) === href); if (a && !out.includes(a)) out.push(a); }
    links.forEach((a, i) => { if (!out.includes(a)) out.splice(i ? out.indexOf(links[i - 1]) + 1 : 0, 0, a); });
    if (out.some((a, i) => nav.children[i] !== a)) nav.append(...out);
  };
  const sheet = document.createElement('style');
  const dress = () => {
    sheet.textContent = css();
    root.dataset.theme = side;
    const own = side === 'front', bar = document.querySelector('meta[name=theme-color]'); if (bar) bar.content = PAGE ? getComputedStyle(root).getPropertyValue('--skin-flat').trim() || colors().band : colors().blue;
    const icon = document.querySelector('link[rel=icon]'), at = own ? 'assets/favicon.svg' : 'assets/favicon-original.svg'; if (icon && icon.getAttribute('href') !== at) icon.href = at;
    document.querySelectorAll(PAGE ? '.flip use' : '.home use,.flip use').forEach(use => use.setAttribute('href', own ? '#mark' : '#mark-original'));
    document.querySelector('.flip')?.classList.toggle('over', ORDER.indexOf(side) % 2 === 1);
    if (PAGE) arrange(); say(); if (PAGE) dispatchEvent(new Event('dressed'));
  };

  // Called at the end of the page, before the other scripts take their texts and measures
  const build = () => {
    document.querySelector('.flip')?.addEventListener('click', () => turn());
    dress();
    // The phone in the editor follows the page it is in
    addEventListener('storage', e => { if (e.key === 'cra-theme-draft' || e.key === 'cra-theme') { data = load(); side = heading = known(read('cra-theme')); dress(); dispatchEvent(new Event('themechange')); } });
    if ((editing || local) && (self === top || asked.has('mini'))) { const s = document.createElement('script'); s.src = 'editor.js'; document.body.append(s); }
  };
  // The next one, unless told which. Its name shows under the button for a moment.
  // Taps in a row all count: each goes on from where the last one is heading, even if that is not on screen yet.
  let turns = 0, heading = side;
  const turn = (to = ORDER[(ORDER.indexOf(heading) + 1) % ORDER.length]) => {
    heading = to;
    const flip = document.querySelector('.flip'), name = document.querySelector('.flip-name'), mine = ++turns;
    const go = () => { side = to; write('cra-theme', side); dress(); dispatchEvent(new Event('themechange')); };
    if (name) name.textContent = THEMES[to][0]; name?.classList.add('on'); setTimeout(() => mine === turns && name?.classList.remove('on'), 1600);
    if (still || !document.startViewTransition) return go();
    const { left, top, width, height } = (flip || document.querySelector('.home')).getBoundingClientRect();
    root.style.setProperty('--sx', left + width / 2 + 'px'); root.style.setProperty('--sy', top + height / 2 + 'px');
    root.classList.add('turning');
    const show = document.startViewTransition(go); show.ready.catch(() => {}); show.finished.catch(() => {}).finally(() => mine === turns && root.classList.remove('turning'));
  };

  if (startPad() && !root.classList.contains('in-pane')) { let kept = null; try { kept = sessionStorage.getItem('cra-sidebar'); } catch {} if (!kept) { root.classList.add('skinned', 'pale'); for (const k in START.css) root.style.setProperty(k, START.css[k]); } }
  document.head.append(sheet); dress();
  return { mini: self !== top && asked.has('mini'), framed, MOVES, build, turn, dress, colors, mix, fontLink, words, clean, start: START, startPad, COLORS, SIZES, SPACES, PRINTS, FONTS, THEMES, editing, local, write, read, whole, take: all => { data = mineOnly(all); dress(); }, page: PAGE,
    get side() { return side; }, get data() { return data; }, set data(v) { data = v; dress(); }, reload: () => { data = load(); dress(); }, published };
})();
