// Makes whats-new.html, and a page for every earlier release, from the release list Cra's site already keeps.
//
//   node whats-new/build.mjs ../cra-website/src/content/releases.ts
//
// Nothing about writing a release changes: the entry, its clips and its fields are the ones in that file. What lies
// between <!-- name --> and <!-- /name --> in whats-new.html is written here; the rest of that page is edited by hand.
// Needs Node 22.18 or later, and nothing else.
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const file = process.argv[2];
if (!file) { console.error('Which release list? node whats-new/build.mjs ../cra-website/src/content/releases.ts'); process.exit(1); }
const { releases } = await import(pathToFileURL(resolve(file)));
const here = new URL('.', import.meta.url), page = new URL('../whats-new.html', here), out = new URL('releases/', here);

// Clips are the ones on Cra's site. Set MEDIA='' to serve them from the same place as the page.
const MEDIA = process.env.MEDIA ?? 'https://crabrowser.app';
const REPO = 'https://github.com/crabrowser/cra';
const PAST = 6;

const esc = text => text.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const day = date => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const plural = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
// "#123" and "Discussion #123" lead to GitHub
const refs = html => html.replace(/(Discussions? )?#(\d+)/g, (all, talk, n) => `<a href="${REPO}/${talk ? 'discussions' : 'issues'}/${n}">${all}</a>`);
// Who asked for it and who made it, in brackets here and there in the notes, goes quiet at the end of the line;
// a long run of numbers is told by the first of them
const CREDIT = /\s*\(([^()]*(?:#\d+| on (?:Reddit|Discord|X|GitHub))[^()]*)\)/g;
const brief = who => who.replace(/(#\d+)((?:(?:,| to| and) #\d+){2,})/g, (_, first, more) => `${first} +${more.match(/#/g).length}`);
const line = text => {
  const credits = [], said = esc(text).replace(CREDIT, (_, who) => { credits.push(refs(brief(who))); return ''; });
  return said + (credits.length ? ` <small>${credits.join('; ')}</small>` : '');
};
// A body's last sentence often says thank you
const parts = body => { const at = (body || '').search(/Thank you, /); return at < 0 ? [body || '', ''] : [body.slice(0, at).trim(), body.slice(at).trim()]; };
const prose = body => { const [text, thanks] = parts(body); return `${text ? `<p>${line(text)}</p>` : ''}${thanks ? `<p class="by">${refs(esc(thanks))}</p>` : ''}`; };
const src = path => /^https?:/.test(path) ? path : MEDIA + path;
const clip = (media, name = '') => {
  const film = /\.mp4$/.test(media.src);
  return `<div class="clip"${name ? ` data-clip="${name}"` : ''} style="aspect-ratio:${media.width}/${media.height}">${film
    ? `<video src="${src(media.src)}"${media.poster ? ` poster="${src(media.poster)}"` : ''} width="${media.width}" height="${media.height}" muted loop playsinline controls preload="none" aria-label="${esc(media.alt)}"></video>`
    : `<img src="${src(media.src)}" width="${media.width}" height="${media.height}" loading="lazy" alt="${esc(media.alt)}">`}</div>`;
};
const list = items => `<ul>${items.map(item => `<li>${line(item)}</li>`).join('')}</ul>`;
// A group of fixes: closed until asked for
const group = h => `<details><summary><b>${esc(h.title)}</b><span>${h.items?.length || ''}</span></summary>${h.body ? `<div class="in">${prose(h.body)}</div>` : ''}${h.items ? list(h.items) : ''}</details>`;
// In two columns of their own, so that one opening moves only what is under it
const groups = all => { const half = Math.ceil(all.length / 2); return `<div class="groups">${[all.slice(0, half), all.slice(half)].filter(some => some.length).map(some => `<div>${some.map(group).join('')}</div>`).join('\n    ')}</div>`; };
const lede = r => r.lede || r.summary.replace(/Thank you[\s\S]*$/, '').split(/(?<=[.!?]) /).slice(0, 2).join(' ').trim();
const thanked = r => [...new Set([...(r.sponsors || []).map(s => s.name), ...((r.summary.match(/Thank you, ([^.]*(?:\.\w[^.]*)*)/) || [])[1] || '').split(/, | and /).filter(name => name && !/^(for|everyone|to)\b/.test(name))])];
// Where each of them is on GitHub: sponsors say so themselves, and the rest are who opened the pull request or issue
// their name stands beside in the notes. What GitHub answers is kept in people.json, where a name can also be added by hand.
const people = JSON.parse(await readFile(new URL('people.json', here), 'utf8'));
const ask = path => fetch(`https://api.github.com/${path}`).then(answer => answer.ok ? answer.json() : null).catch(() => null);
const findPeople = async r => {
  const beside = JSON.stringify(r).split(/[();"]/);
  for (const name of thanked(r)) {
    if (people[name] || r.sponsors?.some(s => s.name === name)) continue;
    const numbers = [...new Set(beside.filter(text => text.includes(name)).flatMap(text => [...text.matchAll(/#(\d+)/g)].map(m => m[1]).reverse()))];
    for (const n of numbers.slice(0, 4)) {
      const login = (await ask(`repos/crabrowser/cra/issues/${n}`))?.user?.login;
      if (login && (login === name || (await ask(`users/${login}`))?.name === name)) { people[name] = login; break; }
    }
    if (!people[name]) console.warn(`No GitHub profile found for ${name}: add it to whats-new/people.json`);
  }
  await writeFile(new URL('people.json', here), `${JSON.stringify(people, null, 2)}\n`);
};
const person = (r, name) => {
  const login = r.sponsors?.find(s => s.name === name)?.login || people[name];
  return `<li>${login ? `<a href="https://github.com/${encodeURIComponent(login)}">${esc(name)}</a>` : `<span>${esc(name)}</span>`}</li>`;
};
const poster = r => { const m = r.highlights.find(h => h.media)?.media; return m && src(m.poster || m.src); };
const count = r => r.highlights.reduce((n, h) => n + (h.items?.length || 0), 0);

// A hotfix leaves the release it repairs at the top, as on Cra's site
const top = releases.find(r => r.version === releases[0].patchOf) || releases[0];
const lead = top.highlights.find(h => h.lead && h.media) || top.highlights.find(h => h.media) || top.highlights[0];
const shown = top.highlights.filter(h => h !== lead && h.media), rest = top.highlights.filter(h => h !== lead && !h.media);
// Under the version: the names of the news that have a clip, the main one first
const heads = [lead, ...shown].slice(0, 6);
const past = releases.filter(r => r !== top);
// Its number among the releases, hotfixes aside: each takes the sticker after the one before it
const turn = releases.slice(releases.indexOf(top)).filter(r => !r.patchOf).length;
await findPeople(top);

const card = r => `<li class="show"><button type="button" class="rel" data-release="${r.version}">${poster(r)
  ? `<span class="rel-pic"><img src="${poster(r)}" width="1520" height="968" loading="lazy" alt=""></span>` : `<span class="rel-pic bare"><em>${r.version}</em></span>`}<span class="rel-tag"><i>${r.version}</i> ${day(r.date)}</span><b>${esc(r.title)}</b></button></li>`;
const row = r => `<li><button type="button" class="rel" data-release="${r.version}"><i>${r.version}</i><b>${esc(r.title)}</b><time datetime="${r.date}">${day(r.date)}</time></button></li>`;

const blocks = {
  head: `<title>What’s new in Cra ${top.version}: ${esc(top.title)}</title>
<meta name="description" content="${esc(lede(top))}">
<meta property="og:title" content="What’s new in Cra ${top.version}">
<meta property="og:description" content="${esc(lede(top))}">`,
  title: `<h1><span class="fall">What’s new in Cra</span><span class="fresh" data-version="${top.version}" data-turn="${turn}"></span></h1>`,
  top: `<ul class="heads" aria-label="The main news">${heads.map(h => `<li>${esc(h.title)}</li>`).join('')}</ul>
  <p class="when"><time datetime="${top.date}">${day(top.date)}</time></p>`,
  film: lead.media ? clip(lead.media, 'news') : '',
  ticker: top.highlights.map(h => `<li class="key">${esc(h.title)}<svg class="star" viewBox="0 0 11.16 11.18" aria-hidden="true"><path fill="currentColor" d="M11.16 5.54C8.07 6.19 6.23 8.07 5.64 11.18C4.99 8.07 3.11 6.22 -0.00 5.63C3.10 4.99 4.94 3.11 5.53 0.00C6.18 3.10 8.05 4.95 11.16 5.54Z"/></svg></li>`).join('\n      '),
  lead: `<h2>${esc(lead.title)}.</h2>
  ${prose(lead.body)}${lead.items ? `<ul class="facts said">${lead.items.map(item => `<li>${line(item)}</li>`).join('')}</ul>` : ''}`,
  news: shown.map(h => `<li class="show">${clip(h.media)}<div class="said"><b>${esc(h.title)}</b>${prose(h.body)}${h.items ? list(h.items) : ''}</div></li>`).join('\n    '),
  fixes: `<h2>And ${plural(rest.reduce((n, h) => n + (h.items?.length || 1), 0), 'little thing')}.</h2>
  ${groups(rest)}`,
  thanks: thanked(top).map(name => person(top, name)).join(''),
  past: past.slice(0, PAST).map(card).join('\n    '),
  older: past.slice(PAST).map(row).join('\n    '),
};

let html = await readFile(page, 'utf8');
for (const [name, text] of Object.entries(blocks)) {
  const spot = new RegExp(`(<!-- ${name} -->)[\\s\\S]*?(<!-- /${name} -->)`);
  if (!spot.test(html)) throw new Error(`whats-new.html has no <!-- ${name} -->`);
  html = html.replace(spot, (_, a, b) => `${a}\n${text}\n${b}`);
}
await writeFile(page, html);

// What a Peek at an earlier release shows: the first clip on top, then everything else about it
const release = r => {
  const first = r.highlights.find(h => h.media), main = first ? clip(first.media) : `<div class="big">${r.version}</div>`;
  const told = r.highlights.filter(h => h !== first && h.media), more = r.highlights.filter(h => !h.media && h.items), said = r.highlights.filter(h => !h.media && !h.items);
  return `<div class="peek-show"><div class="peek-frame">${main}</div></div>
<div class="peek-text"><div class="peek-head"><h2 id="peek-name">${esc(r.title)}</h2></div><p class="peek-line"><b class="ver">${r.version}</b> ${day(r.date)}</p>
<p class="peek-lede">${line(lede(r))}</p>
${first ? `<section class="said"><b>${esc(first.title)}</b>${prose(first.body)}${first.items ? list(first.items) : ''}</section>` : ''}
${said.map(h => `<section class="said"><b>${esc(h.title)}</b>${prose(h.body)}</section>`).join('\n')}
${told.length ? `<ul class="peek-news">${told.map(h => `<li>${clip(h.media)}<div class="said"><b>${esc(h.title)}</b>${prose(h.body)}${h.items ? list(h.items) : ''}</div></li>`).join('')}</ul>` : ''}
${more.length ? groups(more) : ''}</div>`;
};
await mkdir(out, { recursive: true });
const made = new Set(past.map(r => `${r.version}.html`));
for (const name of await readdir(out)) if (/^\d+(\.\d+)+\.html$/.test(name) && !made.has(name)) await rm(new URL(name, out));
await Promise.all(past.map(r => writeFile(new URL(`${r.version}.html`, out), release(r))));
console.log(`What’s new: ${top.version}, ${plural(shown.length + 1, 'highlight')}, ${plural(rest.length, 'group')} and ${plural(past.length, 'earlier release')}.`);
