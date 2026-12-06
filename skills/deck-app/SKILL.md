---
name: deck-app
description: "Builds a presentation as a real, responsive web app — every slide a React component, with live data, interactive prototypes, 3D, click-builds, and synced presenter mode. Use when the deck will be presented from a laptop or shared as a URL. Not for a deck that must ship as a file (use frontend-slides for single-file HTML, PDF export, or PPTX conversion)."
when_to_use: "build a deck, make a presentation, pitch deck, slides with live data, interactive deck, demo the product inside the slides, deck I can share as a link, responsive slides"

metadata:
  version: "0.2.0"
  upstream: "https://github.com/stackblitz/bolt-slides"
---

# Deck App — a presentation that is a working web app

Classic **paged** slides — advance one at a time, present over them — rebuilt in
**Vite + React** so each slide is a **responsive web layout** instead of a fixed
canvas that clips. Floating dock, thumbnail rail, grid view, click-builds,
annotation, synced presenter mode. And because a slide is just a React component,
it can fetch live data, mount a 3D scene, or embed the actual product.

## ⚠️ Route first — this skill or `frontend-slides`?

These two skills give **contradictory** layout instructions. Picking the wrong one
wastes the whole build. Decide before Step 1.

| The deck must… | Use |
|---|---|
| Be **presented** from a laptop or shared as a **URL** | **`deck-app`** (this skill) |
| Contain **live data, interactivity, 3D, or an embedded prototype** | **`deck-app`** |
| Reflow correctly on a phone | **`deck-app`** |
| Ship as a **single self-contained `.html` file** | `frontend-slides` |
| Export to **PDF** | `frontend-slides` |
| Be converted **from a `.pptx`** | `frontend-slides` |
| Be emailed or handed over as an artifact | `frontend-slides` |

`deck-app` has **no PDF export, no PPTX import, and no deploy script.** If the user
needs any of those, stop and use `frontend-slides` instead.

If the request is ambiguous — "make me a deck about X" with no delivery hint — **ask
one question**: "Will you present this from a browser, or do you need a file to send?"

---

## Two halves — keep them separate

- **The engine + UI are pre-built.** `template/` in this skill is a complete, runnable
  Vite + React app: the paged engine (`src/deck/`), the dock and thumbnail rail, the
  section components (`src/components/`), the shared CSS. **Leave the engine as-is.
  Never regenerate it.**
- **The content is authored fresh, every time.** Topic, structure, copy, visuals, and
  theme are designed from scratch for *this* request.

> **Theme surface.** All color, type, radius, depth, and motion live in the `:root`
> token vocabulary of `src/styles/tokens.css`. Theme a brand once, there.

## ⛔ Three hard rules

1. **Don't touch the engine** — leave `src/deck/` (`Deck`, `Slide`, `Build`, `Reveal`,
   `DeckContext`, `icons`, `Annotator`, `useInView`) untouched. Author *around* it.
2. **Author the deck from the user's REAL input — do not reskin the starter.**
   `src/App.tsx` ships a throwaway demo that only proves the app runs. **Delete its
   slides and write a new deck.** Never reuse its order, copy, placeholders, or fake names.
3. **Center what stands alone.** Ask of every slide: *does it have a side visual*
   (a `Split` media panel, an image, a `BrowserFrame`, a chart beside text)?
   - **No side visual** (only text, or one structured block like `Comparison` /
     `Tabs` / `Timeline` / `Accordion` / `StatGrid`) → the slide MUST be centered:
     use `<Slide center>`, or a `textAlign:'center'` heading with
     `marginInline:'auto'` on every block below it.
   - **Yes** → left-aligned/asymmetric is allowed; the visual balances the text.

   A lone left-anchored block floating in empty space is the #1 alignment bug —
   never ship one. (The structured blocks self-center with built-in max-widths as a
   safety net, but headings and paragraphs around them are YOUR job to center.)

---

## Step 0 — Ground the deck in the user's real input

Use the user's real topic, brand, document, facts. Never fabricate a placeholder
company, logo, or quote for a real subject. If a URL or brand is given, the theme comes
from that brand — fetch the page for real colors/font/logo, or use the brand's known
palette, or **STOP and ask**. Report which colors and fonts you used and where they came from.

---

## Step 1 — Copy the template into the target directory

The template lives inside this skill. Copy it out; never author inside the skill directory.

```bash
# pick a target the user names, or ./<deck-name> in the current directory
TARGET=~/Decks/acme-series-a
mkdir -p "$TARGET"
cp -R "<skill-dir>/template/." "$TARGET/"
cd "$TARGET" && npm install && npm run dev
```

`<skill-dir>` is this skill's own folder — under a plugin install that is
`${CLAUDE_PLUGIN_ROOT}/skills/deck-app`. Resolve it before copying; do not guess a path.

Layout you now have:

```
package.json  vite.config.ts  tsconfig*.json  index.html   src/main.tsx
src/App.tsx                 ← THROWAWAY. delete its slides; author the real deck.
src/styles/   tokens.css (edit :root ONLY) · base.css   ← don't edit base.css
src/deck/   Deck Slide Build Reveal DeckContext useInView icons Annotator   ← engine + UI. LOCKED.
src/components/  Cover BigNumber Contrast Chat Bento Split StatGrid Section
                Quote Pricing Steps Agenda Team Globe Table
                CountUp TiltCard Marquee VisualDashboard Accordion Comparison
                Tabs Timeline CodeWindow BrowserFrame SpotlightCard Charts Diagram
```

Verify the dock, thumbnail rail, and click-builds work, then delete the starter slides
and author the real deck in `App.tsx`.

---

## Step 2 — Theme it (edit only the `:root` block)

All color, type, radius, depth, and motion live in `src/styles/tokens.css` `:root`.
**Change values, never variable names.** Nine ready-made theme families to pull from
(dark product, editorial luxury, Swiss, dark technical, warm minimal, fintech, aurora
glass, cinematic, paper editorial). One accent, used sparingly. Dark vs light: set
`html { color-scheme }` in `base.css` and pick `--bg`/`--fg` accordingly. Set fonts in
`--font-head`/`--font-body` and the `@import` at the top of `base.css`. Derive from the
brand when one is given.

**Tab title + icon — always, unprompted.** Shared decks show the browser tab, so never
leave the `index.html` placeholders: set `<title>` to the deck's real title (e.g.
"Acme — Series A") and swap the emoji in the favicon `<link>` to one that fits the
topic. Do this for every deck without being asked.

---

## Step 3 — Author slides (each child of `<Deck>` is one slide)

Compose slides in `App.tsx`. The building blocks:

- **`<Slide>`** — one slide. `center` for statement/CTA; `full` for edge-to-edge;
  `nav="Label"`; `notes="…"` (editable in the presenter overlay).
- **`<Cover>`** — the opening slide: kicker → display title → subtitle cascade,
  optional full-bleed `image` under a theme-correct scrim, optional `foot` line.
- **`<BigNumber>`** — ONE enormous accent figure (pass a `<CountUp>`) + caption.
  Every deck should have one of these drama beats.
- **`<Contrast>`** — before/after, problem→solution: a muted panel vs an accent-lit
  panel with cross/check points. The classic pitch move.
- **`<Chat>`** — a chat window whose messages reveal one per click — user bubbles on
  the accent, assistant on the surface. For AI-product decks.
- **`<Globe>`** — a rotating, drag-to-spin 3D dotted globe (hand-built canvas, zero
  deps): accent markers at real `[lat, lng]`, optional `label` + `value` chips that
  ride their marker and fade behind the globe, optional `arcs={[{from, to}]}`
  great-circle connections, and stat rows beside it. Label a FEW hero markers, not all.
- **`<Split>`** — text + edge-to-edge media (`flip` swaps). media = `<img>`, a color
  panel, a `<BrowserFrame>`, or `<TiltCard><VisualX/></TiltCard>`.
- **`<Bento>`** — asymmetric tile grid; tiles take `c`/`r` spans + `variant`.
- **`<StatGrid>`** — responsive proof cards; pass a `<CountUp>` as a stat `value`.
- **`<Section>`** — chapter divider: ghost number + accent glows. The full-bleed
  breather for decks without photography; use between parts.
- **`<Agenda>`** — numbered table-of-contents rows (strings, or `{title, hint}`).
- **`<Steps>`** — horizontal numbered process; the connector draws in. Use for
  "how it works" instead of a bulleted list.
- **`<Pricing>`** — 2–4 tier cards; `highlight: true` crowns one with a badge.
- **`<Team>`** — people grid; photos via `img`, else auto-initials on the accent.
- **`<Quote>`** — pull-quote slide with attribution (don't add quotation marks — the
  accent mark provides them).
- **`<Comparison>`** — us-vs-them feature matrix; one column highlighted in the accent.
- **`<Table>`** — a real data table: uppercase ruled header, right-aligned tabular
  numerals, optional `highlightCol`/`highlightRow`, `caption` for the source. Use for
  actual data (pricing tiers → `Pricing`, feature ticks → `Comparison`). Keep ≤5
  columns / ≤7 rows — a paged slide can't scroll.
- **`<Tabs>`** — tabbed content with a sliding accent pill.
- **`<Accordion>`** — expand/collapse panels (FAQ, feature detail).
- **`<Timeline>`** — vertical roadmap that draws its connector + milestones in.
- **`<CodeWindow>`** — macOS code window with line numbers + line highlight.
- **`<BrowserFrame>`** — browser chrome around a screenshot / full-bleed app mock
  (fill it edge-to-edge — a real-looking app screen, not a floating card).
- **`<SpotlightCard>`** — card with a cursor-follow accent glow.
- **`<Diagram>`**: an SVG diagram that steps with the click-builds: nodes pop, edges
  draw in, the current node fills, one optional flow dot. See *Diagrams that move*.
- **Charts** — `<BarChart>` / `<LineChart>` / `<DonutChart>`, all draw-in on view.
- **Atoms** (CSS classes): `.display .headline .lead .subhead .kicker .figure
  .accent-text .rule`. All fluid (`clamp()`).

### ⚠️ Pick layouts for the story — not the showcase

The starter demo uses every layout **because it is a component demo**. A real deck must
not. Every specialty layout has an **entry condition** — if the content doesn't meet it,
the layout does not appear:

- **`<Chat>`** — ONLY if the product genuinely has a conversational / AI interface, and
  the exchange shown is a real, plausible use of it. Never decoration.
- **`<Pricing>`** — only when pricing is actually part of this deck's ask.
- **`<Team>`** — pitch and agency decks; skip in launches, reports, teaching.
- **`<Section>`** — only in decks long enough to have real chapters (~12+ slides).
- **`<BigNumber>`** — needs one real, defensible figure (cite it in `foot`). At most one
  per deck — two giant numbers cancel each other out.
- **`<Contrast>`** — when a genuine before/after exists; don't build a strawman.
- **`<Agenda>`** — formal or long presentations; an 8-slide pitch needs no TOC.
- **`<Globe>`** — ONLY when the story is genuinely geographic (users or revenue by
  country, market entry, global footprint) — and the markers are the REAL locations.
  Never as a generic "we're global" flourish.

The workhorses are `<Slide>`, `<Cover>`, `<Split>`, `<Bento>`, `<StatGrid>` and the
atoms; specialty layouts appear **at most once each**, when the content calls for them.
If you can't say in one sentence why a layout serves *this* deck, cut it.

**Compose like the web, not like slideware:** full-bleed, layered; `Bento`/`Split` over
a centered row of equal cards; oversized type with one accent word; vary the rhythm so
no two adjacent slides share a shape; one idea per slide; open on a cover, close on a CTA.

### Interactivity: click-builds (the signature)

Reveal content in beats with **`<Build at={n}>`** — it stays hidden until you advance to
step `n` on that slide, then animates in. Advancing (→ / space / Next) reveals the next
build, then moves to the next slide. Use it for the punchline after its setup, each step
of a process, items appearing in turn. Use **`<Reveal>`** for an on-enter entrance (no
click needed) on headlines and grids.

```tsx
<Slide center nav="The shift" notes="Pause, then reveal each point.">
  <h2 className="headline" style={{ marginInline: 'auto' }}>Three things changed.</h2>
  <Build at={1}><p className="lead" style={{ marginInline: 'auto' }}>First, the data got bigger.</p></Build>
  <Build at={2}><p className="lead" style={{ marginInline: 'auto' }}>Then, the tools got faster.</p></Build>
  <Build at={3}><p className="lead" style={{ marginInline: 'auto' }}>Now, anyone can ship.</p></Build>
</Slide>
```

---

## Step 4 — Responsive, not fixed (no clipping)

Each slide is a **full-viewport responsive layout**, not a fixed canvas — it reflows to
the screen, so nothing scales-and-clips:

- **Fluid sizing.** The atoms use `clamp()`; use `%`, `vw`, `rem`, `max-width`
  containers — not fixed pixel widths that break on small screens.
- **Never hand-write a fixed column count** (`repeat(3, 1fr)` clips on phones). Use the
  **`.cols`** utility (equal columns that wrap) or
  `repeat(auto-fit, minmax(min(240px, 100%), 1fr))`. For a `BrowserFrame` app mock, build
  the shell with **`.appmock`** (sidebar + content; sidebar collapses on phones) and put
  **`.hide-narrow`** on chrome that should vanish on small screens.
- **One idea per slide**, sized to fill ~one screen with deliberate negative space.
- **Check a narrow viewport** — `Bento`/`Split`/`Steps`/`Pricing`/`Contrast`/`Team` stack
  or compact themselves (built in); make sure headlines don't overflow and nothing needs
  scrolling — a paged slide CANNOT scroll, overflow is truncation.
- **No fixed heights on content** — let it flow; reserve fixed sizes for media panels.

---

## Step 5 — Visuals & imagery

Visuals must fit the topic: data/SaaS → a `.vframe` mock (`VisualDashboard` is an
*example* — build topic-fit ones with real data); brand/product/editorial/real-world →
**generate images** into `public/`, one consistent style, used as `Split` media or
full-bleed slide backgrounds under a gradient scrim (no text in images). A `Split` or
full-bleed image beats a floating card.

**Image-capable layouts** — when the deck calls for photography, these take it directly
(each puts a theme-correct scrim under the text automatically): `<Cover image>`,
`<Section image>`, `<Quote image>` (full-bleed backgrounds), `<Bento>` tiles with `img`
(full-bleed photo tiles, text anchored at the bottom), `<Team>` people with `img`,
`<Split media={<img …/>}>`, and `<BrowserFrame>` around a screenshot. An image-heavy
deck should mix photo Bento tiles and image Sections/Quotes — not repeat the same Split shape.

---

## Step 6 — Motion (with restraint)

`Build` (click reveals), `Reveal` (on-enter entrance), `CountUp` (hero figures),
`VisualDashboard` / `Timeline` / the charts (draw themselves in on view via the
`useInView` hook), `TiltCard` + `SpotlightCard` (cursor interaction), `Marquee` (logo
strip), `Tabs` (sliding pill). The ambient background (drifting spotlights + grain +
vignette) and the slide-change transition are automatic. **One or two motion ideas per
slide**, never a circus. All honors `prefers-reduced-motion`.

---

## Diagrams that move

A diagram earns its slide only when the audience would learn more from it than from one
sentence or a table. When it does, build it with **`<Diagram>`** and let the click-builds
tell it in beats, the way a speaker would draw it on a whiteboard.

```tsx
<Slide center nav="The loop" notes="One click per stage.">
  <h2 className="headline" style={{ marginInline: 'auto' }}>Every answer feeds the next question.</h2>
  <Diagram
    title="From event to answer"
    desc="Events flow through the pipeline into the model and out as an answer."
    width={860} height={300}
    flow="M100 120 H760"
    nodes={[
      { id: 'src', x: 20, y: 90, w: 160, h: 60, label: 'Sources', sub: 'events, tables' },
      { id: 'model', x: 240, y: 90, w: 160, h: 60, label: 'Model', at: 1, activeAt: [1], focal: true },
    ]}
    edges={[{ d: 'M180 120 H240', at: 1, focal: true }]}
    narrow={{ width: 360, height: 220, nodes: [/* stacked */], edges: [/* vertical */] }}
  />
</Slide>
```

- **`at`** on a node or edge: it appears on that click. Edges draw themselves in, nodes
  pop in. **`activeAt`** fills a node on the clicks where the narration is about it.
- **`focal`**: the accent outline. One node, two at most. If you want to accent four,
  you have not decided what matters yet.
- **`flow`**: one dot that keeps circling a path, for something that runs on its own.
  One per diagram, never on a static process.
- **`narrow`**: a second layout for phones (below 700px). A row of four boxes is
  unreadable on a phone; stack it vertically instead of letting it shrink.
- **`title` / `desc`**: the accessible name and one sentence on what the diagram says.

Rules that keep diagrams from looking generated:

- **Complete at rest.** Thumbnails, grid view and reduced motion show the whole diagram.
  Motion only reveals, in order, what is already there; it never carries meaning alone.
- **Motion means something.** Draw is a connection, pop is existence, fill is "we are
  here", the flow dot is "this keeps running". No bounce, glow, zoom or particles.
- **One beat per click, at most eight.** Mirror the speaker notes: if the notes say
  three things, the diagram has three builds.
- **Budget:** at most 9 nodes and 12 edges. Past that it is two slides: an overview and
  a detail.
- **Right angles.** Connectors run horizontal and vertical with small rounded corners
  (`Q` with an 8px radius). No diagonals, no two lines sharing a stroke, no line passing
  behind a box it does not connect to. A dashed line is a return, optional or async path.
- **Delete first.** Two nodes that always travel together are one node. An arrow the
  layout already implies goes. Labels name things; the speaker notes explain them.
- **Same skin as the deck.** `<Diagram>` reads `--fg`, `--bg`, `--fg-muted` and
  `--primary`; never hard-code colors inside it.

### Check it by looking

Step through every build of every diagram slide, wide and narrow, and look at the
screenshots, not the code. If Playwright is available, capture each state; otherwise use
the browser at full width and at 390px. Name at least one defect before you call it
done: clipped or overlapping labels, a line ending in empty space, uneven gaps between
peers, a dense cluster beside an empty band, text too small at phone width.

---

## Extend the system — invent new slides, components & visuals

The kit is a **floor, not a ceiling.** The bundled components cover a lot — but author
new ones for the topic when nothing fits: a Gantt, a device/phone mock, a chat or kanban
mock, a map. Only the token *names* and `src/deck/` (engine + chrome) are off-limits to
rewrite; **adding** components and visuals is encouraged. Every new piece must: use
`var(--…)` tokens only (no raw hex), compose like a web section, be responsive, animate
with `Reveal`/`Build`/`useInView` and honor reduced-motion, use tabular figures, and add
**no new dependencies** (plain React + CSS + SVG — even the `<Globe>` is dependency-free).

---

## Step 7 — Structure & writing

Pick an arc that fits the deck type (pitch, launch, brand, teaching, report) — structure
follows content. Open on a cover, close on a CTA. ~8–16 slides sized to the material.
Headlines short, declarative, specific (sentence case); body 1–3 tight sentences; 1–3
word kickers; one idea per slide. Use the user's real numbers; never invent numbers for
a real brand. Zero lorem, zero placeholder names. Add `notes` for talking points where useful.

---

## Presenting (tell the user these once the deck runs)

| Key | Action |
| --- | --- |
| `→` `↓` `Space` | Next (reveals builds first) |
| `←` `↑` | Previous (rewinds builds) |
| `Home` / `End` | First / last slide |
| `S` | Sidebar — thumbnail rail |
| `G` | Grid view — every slide at once |
| `A` | Annotate — pen, highlighter, eraser |
| `P` | Presenter mode — opens a synced second window |
| `H` | Hide the UI chrome |
| `F` | Fullscreen |

Presenter sync uses `BroadcastChannel` — same browser, no server, nothing over the network.
Annotations and edited notes persist in `localStorage`.

---

## Definition of done (self-check)

- [ ] Routing was checked — the user does **not** need a file/PDF/PPTX (else this is the wrong skill).
- [ ] The engine + chrome in `src/deck/` are **left untouched**; the dock and thumbnail
      rail appear, arrow keys advance AND step back through builds, fullscreen / sidebar
      (S) / grid (G) work, annotation (A) persists per slide, presenter (P) opens a
      synced window, `H` hides the UI, and the URL hash tracks the slide.
- [ ] The deck is **authored, not reskinned** — topic, structure, copy, and names are
      the user's, with no starter leftovers.
- [ ] If a brand or URL was given, `--primary`, fonts, and logo come from that brand.
- [ ] `index.html` has the deck's real `<title>` and a topic-matched favicon emoji — no
      placeholder left behind.
- [ ] Only the `:root` block was edited for the theme.
- [ ] Slides compose like web sections (full-bleed/asymmetric/bento/split), not centered
      card rows; visuals fit the topic; brand decks have generated images.
- [ ] **Alignment audit (hard rule 3):** step through EVERY slide — any slide without a
      side visual is fully centered (heading AND content block); nothing left-anchored
      floats alone in empty space.
- [ ] **No showcase decks:** every specialty layout used meets its entry condition.
      Nothing is included just because the kit has it.
- [ ] **Responsive:** looks right narrow and wide — sections stack, nothing clips or
      needs scrolling. Builds reveal in the intended order.
- [ ] Motion is restrained; reduced-motion respected.
- [ ] **Diagrams:** each one is complete at rest, within budget (9 nodes, 12 edges, one
      focal), right-angle connectors only, one build per spoken beat, and a `narrow`
      layout when a row would shrink below readable on a phone. Every build state was
      looked at, wide and narrow.
- [ ] `npm install && npm run dev` runs with no console errors; `npm run build` passes.
