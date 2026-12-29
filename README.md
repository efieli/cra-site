# Cra site

A small site for [Cra](https://crabrowser.app), the free, open-source browser for Mac and iPhone. The layout is a homage to the 2025 arc.net homepage.

**Live:** https://efieli.github.io/cra-site/ (the official Cra site is [crabrowser.app](https://crabrowser.app))

Plain HTML, CSS and JavaScript, with no build step:

```bash
python3 -m http.server 4173
```

## Clips

The clips of the features page get their zooms, cuts and paintings in the browser, from `zooms-data.js`. Open `zooms.html` ([live](https://efieli.github.io/cra-site/zooms.html)) to edit them.

```bash
node tools/clips.mjs new              # puts new recordings from assets/features first in the editor
pbpaste | node tools/clips.mjs apply  # brings what “Copiar ajustes” copied to the site
node tools/clips.mjs check
```

How to record and edit a clip, and the logic behind the zooms: [.claude/skills/edit-clips/SKILL.md](.claude/skills/edit-clips/SKILL.md). Claude Code loads it by itself.

## Credits

- Cra name and mark: the [Cra project](https://github.com/crabrowser/cra) (MIT).
- Quotes: real posts, each linked to its source, as collected on [crabrowser.app](https://crabrowser.app/love). Some are excerpts.
- Fonts: Figtree, Inter and Space Mono (SIL Open Font License).
- Footer seal (`assets/selo.svg`): drawn for this page, lettering outlined; Goudy Bookletter 1911 (SIL Open Font License).
- Screenshots: taken in the real app, with a made-up demo profile. The web pages in them were tidied with Cra's own Boosts.
  The two welcome screens come from the preview of a new first launch for Cra.
  The clips in `assets/features` were recorded in Cra for this page, with photos from Unsplash and art from The Met. The others are Cra's own, from [crabrowser.app/features](https://crabrowser.app/features).
  Flower and lake photos: [Unsplash](https://unsplash.com). Van Gogh, Hokusai and Monet: [The Met](https://www.metmuseum.org/art/collection), public domain.

## License

The code is [MIT](LICENSE): take it, change it, use it. The fonts, quotes, photos, artworks and the Cra name and mark listed above keep their own terms.

Not affiliated with The Browser Company.
