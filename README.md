# Cell Wars V2

A single-player 3D WebGL evolution and civilization sandbox. Play as one of six cell teams, collect resources, merge and mutate, build and enter forts and castles, progress through technology ages, and explore planets and galaxies.

Live game: https://cell-wars-v2.maxcoding-sun.chatgpt.site/

## Run locally

No build step or npm dependencies are needed. Serve the directory over HTTP, for example:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000 in a WebGL-capable browser. The game saves progress locally in the browser.

## Controls

- WASD or arrow keys: movement
- Space: attack
- E: reproduce; Q: split
- G: build fort; Enter: enter/exit a friendly fort or castle
- B: build/research; F: orders; T: travel
- Escape: menu

## Test

```sh
node test-rules.cjs
```

## Static hosting

All files in this directory can be served by an ordinary static host. The root contains index.html, so it is suitable for GitHub Pages with the repository root as the source if Pages is enabled. The web manifest and app icons are included.
