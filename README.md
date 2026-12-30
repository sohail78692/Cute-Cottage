# Cute Cottage

An interactive 3D cottage and garden built with procedural Three.js geometry and canvas textures.

![Cute Cottage daytime preview](preview-day.png)

## Features

- Orbit the cottage by dragging; scroll or pinch to zoom. Use the on-screen buttons for zoom and camera reset.
- Switch between day, golden hour, and night lighting.
- Explore a detailed cottage, tiled roof, garden, trees, path, fence, terrain, and animated sky.
- All scene geometry and textures are generated in code. The only external runtime dependency is Three.js, loaded from jsDelivr.

## Run locally

Open `index.html` in a current browser with an internet connection. To rebuild the self-contained page after changing the source, run:

```sh
node src/build.mjs
```

The build script inlines the source modules into the root `index.html`.

## Source layout

| File | Purpose |
| --- | --- |
| `src/template.html` | HTML shell, import map, and interface styles |
| `src/textures.js` | Procedural canvas textures |
| `src/world.js` | Cottage, terrain, garden, lighting, and time-of-day presets |
| `src/main.js` | Renderer, camera controls, interface wiring, and animation loop |
| `src/build.mjs` | Builds the single-file `index.html` |

## GitHub Pages

For the first deployment, open the repository's **Settings → Pages**, then set **Build and deployment → Source** to **GitHub Actions**. After that one-time setup, the workflow in `.github/workflows/deploy-pages.yml` rebuilds and deploys the site whenever changes are pushed to `main`.

The project site URL is:

https://sohail78692.github.io/Cute-Cottage/
