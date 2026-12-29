#!/usr/bin/env node
// The clips of the site: zooms-data.js is where their zooms, cuts and paintings live. See .claude/skills/edit-clips/SKILL.md
//   node tools/clips.mjs new [file or URL …] [--title "Name"] [--track cursor.json]
//   node tools/clips.mjs apply [adjustments.json]      what “Copiar ajustes” copied; with no file, from the clipboard pipe
//   node tools/clips.mjs again <id> [--track cursor.json]   the same clip, recorded again
//   node tools/clips.mjs check
import { readFileSync, writeFileSync, existsSync, readdirSync, renameSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));

const DATA = 'zooms-data.js', DIR = 'assets/features/', VEIL = .1;
const source = readFileSync(DATA, 'utf8'), start = source.indexOf('[', source.indexOf('window.ZOOMS'));
const head = source.slice(0, start), clips = JSON.parse(source.slice(start, source.lastIndexOf(']') + 1));
const save = () => writeFileSync(DATA, head + '[\n' + clips.map(c => '  ' + JSON.stringify(c)).join(',\n') + '\n];\n');
const fail = text => { console.error(text); process.exit(1); };

const [command, ...rest] = process.argv.slice(2), options = {}, names = [];
for (let i = 0; i < rest.length; i++) rest[i].startsWith('--') ? options[rest[i].slice(2)] = rest[++i] : names.push(rest[i]);

function probe(src) {
  let out;
  try { out = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', src]); }
  catch (e) { fail(e.code === 'ENOENT' ? 'ffprobe is missing: install ffmpeg first.' : `Cannot read ${src}`); }
  const { streams: [s], format } = JSON.parse(out);
  return { w: s.width, h: s.height, dur: +(+format.duration).toFixed(2) };
}
function track() {
  if (!options.track) return [];
  const t = JSON.parse(readFileSync(options.track, 'utf8'));
  if (!Array.isArray(t) || t.some((p, i) => p.length !== 3 || p.some(n => typeof n !== 'number') || (i && p[0] < t[i - 1][0]))) fail('The track is a list of [seconds, x, y], in order of time, in the pixels of the clip.');
  return t;
}
// A video and a JPEG keep their colours by different sums. Left to itself ffmpeg mixes them up, and the clip changes shade as it starts.
const EXACT = 'accurate_rnd+full_chroma_int+full_chroma_inp', COLOURS = `scale=1080:-2:in_color_matrix=bt709:in_range=tv:flags=lanczos+${EXACT},format=rgb24,scale=out_color_matrix=bt601:out_range=pc:flags=${EXACT},format=yuvj420p`;
// The colours are those of a screen (sRGB). Said to be a television's, a Mac shows them lighter. Only the label changes, not the picture.
const relabel = src => {
  const at = src.replace(/\.mp4$/, '.relabelled.mp4');
  execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-i', src, '-c', 'copy', '-bsf:v', 'h264_metadata=colour_primaries=1:transfer_characteristics=13:matrix_coefficients=1:video_full_range_flag=0',
    '-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1', '-colorspace', 'bt709', '-movflags', '+faststart+write_colr', at]);
  renameSync(at, src);
};
const poster = src => {
  const jpg = src.replace(/\.mp4$/, '.jpg');
  if (src.startsWith(DIR) && !existsSync(jpg)) { execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-i', src, '-frames:v', '1', '-vf', COLOURS, '-color_range', 'pc', '-q:v', '5', jpg]); console.log(`  poster made: ${jpg}`); }
};
// the painting used by the fewest clips
const painting = () => {
  const all = readdirSync('assets/hilma').filter(f => f.endsWith('.jpg') && !f.startsWith('.')).map(f => f.slice(0, -4));
  const used = art => clips.filter(c => c.bg.art === art).length;
  return all.sort((a, b) => used(a) - used(b))[0];
};

function problems() {
  const found = [], say = (c, text) => found.push(`${c.id}: ${text}`), ids = new Set();
  for (const c of clips) {
    if (ids.has(c.id)) say(c, 'the id is used twice');
    ids.add(c.id);
    if (!/^https:/.test(c.src)) { if (!existsSync(c.src)) say(c, `${c.src} does not exist`); else if (!existsSync(c.src.replace(/\.mp4$/, '.jpg'))) say(c, 'it has no poster (.jpg)'); }
    if (!existsSync(`assets/hilma/${c.bg.art}.jpg`)) say(c, `no painting called ${c.bg.art}`);
    if ((c.from || 0) >= (c.to ?? c.dur)) say(c, 'the cut leaves nothing');
    const end = (c.to ?? c.dur) + c.hold;
    [...c.zooms].sort((p, q) => p.a - q.a).forEach((z, i, all) => {
      if (z.b <= z.a) say(c, `the zoom at ${z.a} s ends before it starts`);
      if (all[i + 1] && z.b > all[i + 1].a + .001) say(c, `the zooms at ${z.a} s and ${all[i + 1].a} s overlap`);
      if (z.s < 1.1 || z.s > 3.5) say(c, `the zoom at ${z.a} s is ${z.s}×; the editor goes from 1.1 to 3.5`);
      if (z.follow && !c.track.length) say(c, `the zoom at ${z.a} s follows a cursor, and there is no track`);
      if (!z.follow && (z.x < 0 || z.y < 0 || z.x > c.w || z.y > c.h)) say(c, `the zoom at ${z.a} s looks outside the clip`);
      if (z.a >= end) say(c, `the zoom at ${z.a} s starts after the end`);
    });
  }
  return found;
}

if (command === 'new') {
  const known = new Set(clips.map(c => c.src));
  const list = names.length ? names.map(n => n.replace(/^\.\//, '')) : readdirSync(DIR).filter(f => f.endsWith('.mp4') && !f.startsWith('.')).map(f => DIR + f).filter(f => !known.has(f));
  if (!list.length) { console.log('No new clip: every .mp4 of assets/features is in the editor already.'); process.exit(); }
  if (options.title && list.length > 1) fail('One title, one clip.');
  for (const src of list) {
    if (known.has(src)) fail(`${src} is in the editor already. Recorded again? Use: again <id>`);
    if (!/^https:/.test(src) && !src.startsWith(DIR)) fail(`Put the clip in ${DIR} first.`);
    const id = basename(src, '.mp4');
    if (clips.some(c => c.id === id)) fail(`There is a clip called ${id} already.`);
    const title = options.title || id.replace(/-/g, ' ').replace(/^./, a => a.toUpperCase());
    clips.unshift({ hold: 0, bg: { art: painting(), tone: 'light', veil: VEIL }, id, title, src, ...probe(src), track: track(), zooms: [], new: new Date().toISOString().slice(0, 10) });
    console.log(`+ ${id}, first in the editor`);
    if (src.startsWith(DIR)) relabel(src);
    poster(src);
  }
  save();
} else if (command === 'again') {
  const c = clips.find(c => c.id === names[0]) || fail(`No clip called ${names[0]}.`);
  if (c.src.startsWith(DIR)) relabel(c.src);
  // v: the editor lets go of what was adjusted on the recording of before
  Object.assign(c, probe(c.src), { track: track(), zooms: [], v: (c.v || 0) + 1, new: new Date().toISOString().slice(0, 10) });
  for (const k of ['mine', 'try', 'from', 'to', 'rate']) delete c[k];
  clips.splice(clips.indexOf(c), 1); clips.unshift(c);
  save(); console.log(`${c.id}: recording ${c.v + 1}, first in the editor, with its zooms to be made`);
} else if (command === 'apply') {
  let sent;
  try { sent = JSON.parse(readFileSync(names[0] || 0, 'utf8')); } catch { fail('That is not what “Copiar ajustes” copies.'); }
  for (const [id, s] of Object.entries(sent)) {
    const c = clips.find(c => c.id === id);
    if (!c) { console.log(`? ${id}: no such clip, left out`); continue; }
    if ((s.v || 0) !== (c.v || 0)) { console.log(`? ${id}: adjusted on another recording, left out`); continue; }
    Object.assign(c, { zooms: s.zooms, hold: s.hold, bg: s.bg, mine: 1 });
    // only what differs from the whole clip at its own pace
    for (const [k, plain] of [['from', 0], ['to', c.dur], ['rate', 1]]) if (s[k] === undefined || s[k] === plain) delete c[k]; else c[k] = s[k];
    delete c.new; delete c.try;
    console.log(`✓ ${id}`);
  }
  const bad = problems();
  if (bad.length) fail('Nothing saved:\n' + bad.join('\n'));
  save();
} else if (command === 'check') {
  const bad = problems();
  if (bad.length) fail(bad.join('\n'));
  console.log(`${clips.length} clips, all fine.`);
} else console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 6).map(l => l.replace(/^\/\/ ?/, '')).join('\n'));
