# mzyx-presentation-skills

Presentation skills for Claude Code. Part of the [mzyx marketplace](https://github.com/Nikitzu/mzyx-marketplace),
alongside `mzyx-skills` (development) and `mzyx-media-skills` (photo/video).

## Install

```text
/plugin marketplace add Nikitzu/mzyx-marketplace
/plugin install mzyx-presentation-skills@mzyx
```

## Skills

| Skill | Builds | Use when |
|---|---|---|
| `deck-app` | A Vite + React app where every slide is a responsive component | The deck is **presented** from a browser or shared as a **URL**, and wants live data, interactivity, or an embedded prototype |

### deck-app

Classic paged slides — floating dock, thumbnail rail, grid view, click-builds,
annotation, synced presenter mode — but each slide is a plain React component that
reflows to any screen. Fetch live data, mount a 3D scene, embed the actual product.

The engine is vendored at `skills/deck-app/template/` and copied into the target
directory at build time. 25+ components (`Cover`, `Contrast`, `Bento`, `BigNumber`,
`Globe`, `BrowserFrame`, `Comparison`, `Timeline`, charts, and `Diagram` for
animated diagrams that step with the click-builds), themed from one `:root`
token block. Two runtime dependencies, no network calls.

## Routing: deck-app vs frontend-slides

This plugin does **not** replace the [frontend-slides](https://github.com/zarazhangrui/frontend-slides)
plugin — the two are near-opposites and give contradictory layout instructions. The
`deck-app` skill opens with a routing gate so the choice is made before any work starts.

| The deck must… | Use |
|---|---|
| Be presented from a laptop or shared as a URL | `deck-app` |
| Contain live data, interactivity, 3D, an embedded prototype | `deck-app` |
| Reflow correctly on a phone | `deck-app` |
| Ship as a single self-contained `.html` file | `frontend-slides` |
| Export to PDF | `frontend-slides` |
| Be converted from a `.pptx` | `frontend-slides` |

`deck-app` has no PDF export, no PPTX import, and no deploy script.

## Updating the vendored engine

The template tracks [stackblitz/bolt-slides](https://github.com/stackblitz/bolt-slides):

```bash
git remote add upstream-bolt-slides https://github.com/stackblitz/bolt-slides.git
git fetch upstream-bolt-slides
# diff the engine against upstream before pulling changes in
git diff upstream-bolt-slides/main -- skills/deck-app/template/src/deck
```

Do not pull `.bolt/` back in — see `NOTICE` for what was removed and why.

## Licence

MIT. Upstream authorship and all modifications are recorded in [`NOTICE`](NOTICE).
