// The draft and the history of the editor (editor.js), kept in the site's folder by .claude/servidor.py: only on this computer.
// The same draft at any address, its steps after a reload, “Aplicar” into theme-data.js, and every version to go back to.
export const keeping = async ({ S, h, KEY, page, steps, commit, adopt, toast, changed }) => {
  const AT = KEY + '-at', DONE = 'cra-theme-applied', text = x => JSON.stringify(x), flat = x => text(sorted(x));
  const sorted = x => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(k => [k, sorted(x[k])])) : x;
  const ask = (what, body) => fetch('/_editor' + what, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: text(body) });
  let state; try { const r = await ask(''); if (!r.ok) return null; state = await r.json(); } catch { return null; }

  // What is different from one version to another, with the names the panel gives things
  const SCREEN = { wide: 'computador', slim: 'celular' }, MEASURE = { size: 'tamanho', tall: 'altura', x: 'para o lado', y: 'para baixo', l: 'corte à esquerda', r: 'corte à direita', t: 'corte em cima', b: 'corte embaixo', soft: 'lado que esmaece', fade: 'esmaecer' };
  const title = path => {
    const own = path[0] === 'thread', [box, a, b, c] = own ? path.slice(1) : path, where = own || !S.page ? '' : 'Página antiga · ', first = x => Array.isArray(x) ? x[0] : x;
    if (box === 'gaps') return `${where}Espaço (${SCREEN[a] || a}) · ${S.SPACES[b] || b}`;
    if (box === 'prints' || box === 'moves') return `${where}${box === 'prints' ? 'Print' : 'Posição'} (${SCREEN[a] || a}) · ${first(S.PRINTS[b] || S.MOVES[b]) || b}, ${MEASURE[c] || c}`;
    if (box === 'sizes') return where + (first(S.SIZES[a]) || a);
    if (box === 'fonts') return where + (first(S.FONTS[a]) || a);
    if (box === 'words') return `${where}Texto ${+a + 1}`;
    if (box === 'order') return where + 'Ordem dos links do rodapé';
    if (S.THEMES[box]) return `${where}Cor (${first(S.THEMES[box])}) · ${first(S.COLORS[a]) || a}`;
    return where + [box, a, b, c].filter(x => x != null).join(' · ');
  };
  const leaves = (x, path = [], out = new Map()) => { if (x && typeof x === 'object' && !Array.isArray(x)) for (const k in x) leaves(x[k], [...path, k], out); else if (path.length) out.set(path.join('/'), [path, x]); return out; };
  const changes = (from, to) => { const a = leaves(from), b = leaves(to); return [...new Set([...a.keys(), ...b.keys()])].filter(k => text(a.get(k)?.[1]) !== text(b.get(k)?.[1])).map(k => ({ path: k, name: title((a.get(k) || b.get(k))[0]), from: a.get(k)?.[1] ?? null, to: b.get(k)?.[1] ?? null })); };
  const pending = () => changes(state.site, S.whole());

  let timer = 0, sent = '', anyway = false, lost = false;
  const body = () => ({ time: Date.now(), data: S.whole(), pages: { [page]: steps() } });
  const send = () => { clearTimeout(timer); const now = text([S.whole(), steps()]); if (now === sent) return Promise.resolve(); sent = now; return ask('/rascunho', body()).then(r => { if (!r.ok) throw 0; lost = false; }).catch(() => { sent = ''; if (!lost) toast('O servidor do site parou: o rascunho está só neste navegador.'); lost = true; }); };
  const save = () => { S.write(AT, Date.now()); anyway = false; clearTimeout(timer); timer = setTimeout(send, 400); };
  const keep = async (name, data = S.whole()) => { const r = await ask('/guardar', { name, data, changes: changes(state.site, data) }); if (!r.ok) throw 0; state = await r.json(); };
  const settled = () => { window.THEME_DATA = state.site; S.write(DONE, S.read(KEY)); };

  const apply = async () => {
    commit(); const list = pending(); if (!list.length) return toast('Tudo já está aplicado no site.');
    try {
      await send(); const r = await ask('/aplicar', { ...body(), base: state.site, changes: list, anyway }), got = await r.json();
      if (r.status === 409) { state = got; anyway = true; changed(); return toast('O site mudou por fora do editor depois que você abriu esta página. Confira a lista no Histórico e clique em Aplicar de novo para confirmar.'); }
      if (!r.ok) throw 0; state = got; anyway = false; settled(); changed();
      toast(`Aplicado no site deste computador: ${list.length} ${list.length === 1 ? 'mudança' : 'mudanças'}. Ainda não está na internet.`);
    } catch { toast('Não consegui aplicar. O rascunho continua guardado neste navegador.'); }
  };
  const store = async () => { commit(); try { await keep('Rascunho guardado'); changed(); toast('Rascunho guardado no histórico.'); } catch { toast('Não consegui guardar no histórico.'); } };
  // Another version becomes the draft. What was there and not applied is kept first
  const open = async v => { commit(); try { if (pending().length && !state.versions.some(o => flat(o.data) === flat(S.whole()))) await keep('Rascunho antes de abrir outra versão'); adopt(v.data); changed(); toast('Versão aberta como rascunho. Clique em Aplicar para pôr no site, ou em Desfazer para voltar.'); } catch { toast('Não consegui guardar o rascunho de agora, então não abri a outra versão.'); } };

  const date = t => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const said = (v, c) => v == null ? 'original' : Array.isArray(v) ? 'nova ordem' : c.path.includes('words/') ? '“' + new DOMParser().parseFromString(String(v), 'text/html').body.textContent.slice(0, 40) + '”' : String(v);
  const rows = list => h('ul', { class: 'hl' }, list.map(c => h('li', {}, c.name, h('b', {}, `${said(c.from, c)} → ${said(c.to, c)}`))));
  const count = n => `${n} ${n === 1 ? 'mudança' : 'mudanças'}`;
  const view = sec => {
    const whole = x => S.page ? { [S.page]: x } : x, list = pending(), now = flat(S.whole()), { list: all, at, go } = steps(true);
    return [
      sec('Rascunho', h('p', { class: 'tip' }, list.length ? `${count(list.length)} ainda fora do site. O rascunho se guarda sozinho.` : 'Tudo o que você mudou já está aplicado.'), list.length > 0 && rows(list),
        list.length > 0 && h('div', { class: 'rowb' }, h('button', { type: 'button', class: 'b hot', onclick: apply }, 'Aplicar'), h('button', { type: 'button', class: 'b', onclick: store }, 'Guardar no histórico'))),
      all.length > 1 && sec('Passos', h('div', { class: 'hs' }, all.map((s, i) => h('button', { type: 'button', 'aria-current': i === at && 'step', onclick: () => go(i) }, i ? (c => c.length ? c[0].name + (c.length > 1 ? ` e mais ${c.length - 1}` : '') : 'Sem mudança')(changes(whole(all[i - 1]), whole(s))) : 'Início')).reverse())),
      sec('Versões', state.versions.length ? state.versions.map(v => h('div', { class: 'hv' }, h('div', {}, h('b', {}, v.name), h('span', {}, date(v.time)), flat(v.data) === now ? h('em', {}, 'na tela') : h('button', { type: 'button', class: 'b', onclick: () => open(v) }, 'Abrir')), v.changes.length > 0 && h('details', { class: 'hd' }, h('summary', {}, count(v.changes.length)), rows(v.changes)))) : h('p', { class: 'tip' }, 'Cada vez que você aplicar, a versão aparece aqui.')),
    ];
  };

  // Which draft counts: that of this address or that of the folder, whichever is newer. The other goes to the history
  const mine = S.read(KEY), own = mine && mine !== S.read(DONE) ? JSON.parse(mine) : null, disk = state.draft, when = +(S.read(AT) || Infinity);
  const asSite = x => flat(x) === flat(state.site), aside = async (data, name) => { if (!asSite(data) && !state.versions.some(v => flat(v.data) === flat(data))) await keep(name, data); };
  let first = null, restored = null;
  try {
    if (disk && !disk.applied && (!own || (disk.time || 0) > when)) { if (own && flat(own) !== flat(disk.data)) await aside(own, 'Rascunho que estava neste endereço'); first = disk.data; }
    else if (own && disk?.applied && (disk.time || 0) > when) { await aside(own, 'Rascunho que estava neste endereço'); first = state.site; }
    else if (own && disk && !disk.applied && flat(own) !== flat(disk.data)) await aside(disk.data, 'Rascunho que estava na pasta');
  } catch { first = null; toast('Não consegui juntar os rascunhos: ficou o deste navegador.'); }
  restored = disk?.pages?.[page] || null;
  return { save, send, apply, view, pending, first, restored, flat, leave: () => { if (timer) navigator.sendBeacon?.('/_editor/rascunho', new Blob([text(body())], { type: 'application/json' })); } };
};
