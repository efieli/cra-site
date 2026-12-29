---
name: edit-clips
description: Add, edit or re-record the video clips of the Cra site (zooms, cuts, speed, cursor, painting behind). Use for any work on assets/features/*.mp4, zooms-data.js, zoom.js or the clip editor (zooms.html), and whenever a new Cra feature needs a clip.
---

# The clips of the site

A clip is a plain recording of Cra. The zooms, the cut, the speed and the painting behind it are **not** in the .mp4: the page
adds them as it plays, from `zooms-data.js`. So an adjustment is a change of numbers, never a new render, and the files stay light.

| File | What it is |
| --- | --- |
| `zooms.html`, `zooms.js` | The editor. Open it in a browser. Its interface is in Portuguese (words below). |
| `zooms-data.js` | Every clip and its adjustments. The first is the newest, and the first in the editor. |
| `zoom.js` | The camera. Shared by the editor and the site: what the editor shows is what the site plays. |
| `tools/clips.mjs` | Puts new clips in the editor, brings adjustments to the site, checks them. Needs Node; `new` and `again` also need ffmpeg. |
| `assets/features/<id>.mp4` + `.jpg` | The recording and its poster. |
| `assets/hilma/*.jpg` | The paintings, by Hilma af Klint (public domain). |

## A new clip

1. Record it (see *Recording*) and save it as `assets/features/<id>.mp4`.
2. `node tools/clips.mjs new --title "Name"` finds it, makes its poster and puts it **first in the editor**, marked "Novo, para editar".
   For the camera to follow the cursor, add `--track cursor.json`: a list of `[seconds, x, y]`, in the clip's own pixels.
3. `python3 -m http.server 4173`, then open `http://localhost:4173/zooms.html` and edit it.
   A Claude agent can write a first proposal of zooms in `zooms-data.js`, with `"try": 1` in place of `"new"`: the editor marks it "Sugestão, para revisar".
4. In the list, "Copiar ajustes" copies every change. Then `pbpaste | node tools/clips.mjs apply` (or `apply file.json`) writes them to `zooms-data.js`.
5. `node tools/clips.mjs check`, look at the page itself, commit.
6. To show it on the site, add the feature to `FEATURES` in `features.js`, with the clip as `['assets/features/<id>.mp4', width, height]`.
   The site finds the adjustments by the `src`, so both must be written the same way.

Edits live in that browser's `localStorage` (`cra-zooms`) until they are applied. Never clear it, and never overwrite it while testing: it may hold work nobody has applied yet.

**Recorded the same clip again?** Replace the .mp4, then `node tools/clips.mjs again <id>`. It raises `v`, so the editor lets go of adjustments made on the old recording.
Do the poster again too if the first picture changed.

## The editor, in short

- **Blue strip**: the whole clip. Drag its ends to cut (`from`, `to`).
- **Blocks**: zooms. Drag to move, drag the ends to change how long, double-click an empty place for a new one, `⌘D` duplicates, Delete removes.
- **Hand** (`H`): drag the picture to place the zoom. Off, a click on the picture chooses the point.
- *Seguir o cursor* = follow the cursor. *Ponto fixo* = fixed point. *Aproximação* = how close. *Velocidade* = speed. *Segurar o final* = hold the last picture. *Véu* = veil. *Fundo* = painting. *Aprovar* = approve a proposal as it is. *Voltar ao original* = undo every change to this clip.
- `⇧ ←` and `⇧ →` go to the previous and next clip; Space plays.

## How to edit: the logic

These rules come from the clips adjusted by hand. Follow them for a first proposal; a person's adjustment always wins over them.

1. **Say one thing.** Before touching anything, finish the sentence "this clip shows that…". What does not help say it gets cut. A Library clip shows the Library, not Spaces.
2. **Context, then detail.** A short medium zoom (1.5–2.2×) says where we are; a closer one (2.4–3.3×) shows the thing.
3. **The action is centred.** Follow the cursor only while it travels. When it arrives, use a fixed point framed on the button, the menu or the result, so nothing drifts.
4. **Zoom and action arrive together.** The camera takes about 1 s to get there: start the block about when the cursor sets off, so it is in place at the click.
5. **From one zoom straight to the next.** Make the blocks touch (the end of one is the start of the next). With less than 0.9 s between them the camera does not go back out; leave more only to breathe on purpose.
6. **The result gets its own zoom**, from the moment it appears, close enough to read (1.8–3.3×).
7. **No weak zooms.** Under 1.5× is rarely worth it, unless something wide has to be seen whole (columns, a page). If the whole window already says it, use no zoom at all: some clips have none.
8. **End wide.** Stop the last zoom about 1 s before the end, so the loop has no jump. The camera forces the last 0.95 s wide anyway.
9. **Few blocks.** One to three is usual. Four or five only when there are that many separate actions.
10. **Do not crop what matters**: titles, the end of a menu, the row being clicked. Look at the picture in the middle of every block.

### Painting and veil

- The painting shows around the window and past its edge when the camera goes there; it moves with the window, as one piece.
- **Veil 10% (`0.1`) on every clip.** Change it for all or for none.
- Vary the paintings between neighbours, and choose one whose colours go with the window. `tone` is `light` or `dark`: the colour of the veil and the strength of the shadow.
- The large clips of a page (inside `.stage`) play plain, with no zoom nor painting: only the cut and the speed apply.

### Cut and speed

- Cut dead time at the start and the end, but keep the change itself: after a cut, play it and make sure something still happens.
- Speed is 1 unless the action is too quick to read (0.75) or a wait is long. "Hold" (0.6–1.6 s) gives time to read a result.

## Recording

- **Use a clean copy of Cra with a made-up profile.** Never a real one: no real tabs, history, downloads, names or accounts. Check every frame before publishing. The repository is public.
- 1520×968, 30 frames a second, H.264, `yuv420p`, bt709 matrix, `+faststart`, no sound. Aim for 0.2–0.8 MB and 6–12 s.
- Pages in the clips: paintings by Hilma af Klint, or works in the public domain, tidied with a Cra Boost. Not Cra's own old site.
- Warm everything up first (open every page and panel once), so nothing loads on camera.
- One action at a time, with about 1 s of rest between them. The cursor moves in smooth curves and shows its click.

### Glitches to look for

Go through the frames around every change. Look for a blank page, the page as it was before its Boost, a panel that opens twice, a page that lags behind the sidebar.
Fix them in the .mp4 with a short fade (8–17 frames) from the last clean frame to the next clean one, keeping the length, so the zooms stay in time.
When encoding again convert with the bt709 matrix (`scale=out_color_matrix=bt709`), or the cream of the pages turns pink.

### Colour

A clip must have the same colours paused (its poster) and playing. `new` and `again` see to it: they label the .mp4 as sRGB (labelled bt709, a Mac shows it lighter)
and `new` makes the poster with the right conversion. Do not make posters with a plain `ffmpeg -i clip.mp4 poster.jpg`: its colours are off. To have the poster made again, delete the .jpg,
then use the filter called `COLOURS` in `tools/clips.mjs`, with the frame you want.

## What is in `zooms-data.js`

```js
{ id, title, src, w, h, dur,        // the recording; dur in seconds
  track: [[t, x, y], …],            // the cursor; [] when there is none
  zooms: [{ a, b,                   // from, to: seconds of the whole clip, hold included
            s,                      // how close: 1.1–3.5
            follow,                 // true: with the cursor. false: the fixed point x, y
            x, y,                   // the middle of what is seen, in the clip's pixels
            ox, oy }],              // follow only: how far from the cursor it looks (optional)
  hold,                             // seconds the last picture stays
  from, to, rate,                   // cut and speed; only when changed
  bg: { art, tone, veil },
  v,                                // recording number; raised by `again`
  new, try, mine }                  // new: to be edited. try: a proposal to review. mine: adjusted by a person
```

Times are always those of the whole clip at its own pace: cutting or slowing it down does not move the zooms from their actions.

## Before publishing

- `node tools/clips.mjs check` says all is fine.
- The clip was watched whole, in the editor and in its Peek on `features.html`, at a phone width too.
- With "reduce motion" on, the site shows clips with no camera: the clip must still make sense without zooms.
- Clips marked `mine` were adjusted by a person. Do not change them without being asked.
