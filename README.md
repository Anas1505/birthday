# A Little Garden for Malika

A static birthday website: a dreamy invitation, a nickname reveal, and a tulip garden drawn with point-line filaments on HTML Canvas 2D.

## Local preview

Open `index.html` from a simple static server (GitHub Pages, or any local static host). ES modules need `http://`, not `file://`.

```bash
npx --yes serve .
```

Then visit the printed local address.

## Edit the personal bits

All copy you may want to change later lives in `js/config.js`:

- `name`, `nickname`, `birthday`
- `secretMessage` — the hidden ending
- `playlist` — local audio only

Example playlist entry:

```js
playlist: [
  { title: "Arijit Singh — song name", src: "assets/music/track-01.mp3" }
]
```

Drop files into `assets/music/`. The play button never autoplays. If no tracks are listed, or a file is missing, the rest of the site still works.

## GitHub Pages

1. Push this folder as a repository (or put these files at the repo root).
2. Settings → Pages → Deploy from branch → `main` / root.
3. Keep asset paths relative (`css/style.css`, `js/main.js`, `assets/music/...`).
4. A `.nojekyll` file is included so GitHub does not skip files that start with `_`.

If the site is served from a project URL (`https://user.github.io/repo-name/`), relative paths still work as long as you open the site from that folder, not a nested path.

## Structure

```
index.html
css/style.css
js/config.js
js/main.js
js/flowers.js
js/animations.js
js/music.js
assets/images/
assets/music/
```

The garden renderer is in `js/flowers.js`. It builds tulips from longitudinal filaments, cross-ribs, a diagonal weave, and loose edge strands. Stems form first, then leaves, then the bloom. Tap or click the canvas to grow more tulips, up to a device-based limit.
