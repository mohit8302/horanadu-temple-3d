# Horanadu Annapoorneshwari temple in 3D

An interactive 3D model of the Sri Annapoorneshwari temple at Horanadu, Karnataka, plus a live 3D map that puts the model on real satellite imagery and terrain.

- `/` – stylised 3D valley with a 7-stop tour, evening light and lift-off roofs (Three.js)
- `/live-map` – the same model on satellite imagery and real terrain (MapLibre GL)

Plain HTML and JavaScript. No build step, no API keys.

## Run locally

```bash
npm run dev        # serves public/ at http://localhost:3000
```

Open the files through a server, not by double-clicking: the pages use root paths like `/temple.js`.

## Deploy on Vercel

1. Push this repo to GitHub.
2. In Vercel: **Add New → Project**, import the repo.
3. Framework preset: **Other**. Leave build command empty. `vercel.json` already sets the output folder to `public`.
4. Deploy.

Or with the CLI: `npx vercel` (preview), then `npx vercel --prod`.

## Project layout

| File | What it is |
|---|---|
| `public/temple.js` | The temple model, tour stops, descriptions and road data. Both pages use it. |
| `public/index.html` | Three.js scene, tour, controls |
| `public/live-map.html` | MapLibre map. Tile providers are in `CONFIG` at the top of its script. |
| `vercel.json` | Output folder, clean URLs, security headers |

To change the tour text or camera angles, edit `STOPS` in `public/temple.js`.

## Before a public launch

- **Satellite tiles:** `/live-map` uses Esri World Imagery without a key. Fine for testing; for real traffic, get your own key (Esri or MapTiler, both have free tiers), check the terms, and put the URL in `CONFIG.satellite`.
- **Re-align after changing provider:** imagery differs by a few metres. Tweak `CONFIG.shift`.
- **Keep the map credits** (imagery, terrain, OpenStreetMap) visible.
- **Confirm visitor info** (timings, phone) with the temple. It came from public listings.

## Accuracy

Footprints were traced by eye from satellite view and OpenStreetMap. Heights, ornament and the interior are estimates from photos. For a true replica, photograph the temple (with permission) and build a photogrammetry model, then load the `.glb` in place of `Horanadu.build()`.

Temple position: 13.2767224, 75.3438381 (Wikipedia's coordinates are about 700 m south).

## Credits

Three.js, MapLibre GL JS, Esri World Imagery, Mapzen/AWS terrain tiles, © OpenStreetMap contributors.
This is an unofficial project, not affiliated with the temple trust.
