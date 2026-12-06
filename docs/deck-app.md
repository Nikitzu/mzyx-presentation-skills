---
title: deck-app
order: 10
group: Skills
---

# deck-app

Builds a presentation as a real web app: every slide is a responsive React component, so a slide can hold live data, an interactive prototype or the product itself. Slides reflow to the screen instead of scaling a fixed canvas.

## When to use it

Use deck-app when the deck is presented from a browser or shared as a link. When you need a single file to send, a PDF or a PowerPoint conversion, it is the wrong tool: deck-app has no PDF export and no PPTX import.

## What you get

The skill copies its engine into a folder of your choice and writes your deck from your real material, never a reskinned demo.

```bash
cd ~/Decks/q3-launch
npm install
npm run dev
```

## Presenting

| Key | Action |
| --- | --- |
| Right, Down, Space | next, revealing builds first |
| Left, Up | previous, rewinding builds |
| S | thumbnail rail |
| G | every slide at once |
| A | annotate |
| P | presenter mode, in a synced second window |
| F | fullscreen |

Presenter sync stays in the browser: nothing goes over the network.
