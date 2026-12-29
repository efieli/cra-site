# Posting what's new

Write the release in `src/content/releases.ts` of `cra-website`, exactly as today. Then, from this folder's parent:

```
node whats-new/build.mjs ../cra-website/src/content/releases.ts
```

Commit what changed. That's all: `whats-new.html` now shows the new release, and the one before it moves to the shelf below, where it opens in a Peek.

Needs Node 22.18 or later. Nothing to install.

## Where each field goes

| In `releases.ts` | On the page |
| --- | --- |
| `version` | The sticker after the headline, the next one at each release, back to the first after the last; a hotfix doesn't count. They are in `cra-stickers.js`, where `used` gives their order. Any number works |
| `title` of the highlights that have a clip (the first six), `date` | Under the headline |
| the highlight with `lead: true` (or the first with a clip) | The big clip on top, and the first section |
| other highlights with `media` | "Fresh out of the oven": a clip, its name, a line or two |
| highlights without `media` | "little things": a box that opens, with its count |
| names in `sponsors` and after "Thank you," in `summary` | "Made better by", each a link to their GitHub. The command finds it from the pull request beside their name and keeps it in `people.json`; if it says it found none, add it there |
| `patchOf` | A hotfix goes to the shelf, and the release it repairs stays on top |

Issue numbers become links, and credits in brackets go small and grey at the end of the line.

Clips are played from `https://crabrowser.app/releases/…`. To serve them from the same place as the page, run it with `MEDIA=''`.

## Changing the words

Text outside the `<!-- name -->` marks in `whats-new.html` is yours to edit by hand; the command only writes between them.

A link to one release: `whats-new.html#1.0.5`. The opening is in `whats-new.js`: it plays whole once per visit, short after that, and not at all with reduced motion.
