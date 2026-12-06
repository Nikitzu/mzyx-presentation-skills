---
title: Diagrams that move
order: 11
group: Skills
---

# Diagrams that move

A diagram earns its slide only when the audience learns more from it than from one sentence. When it does, `<Diagram>` tells it in beats, one click at a time, the way a speaker draws on a whiteboard: edges draw themselves in, boxes appear, the box being talked about fills.

```tsx
<Diagram
  title="From event to answer"
  width={860}
  height={300}
  nodes={[
    { id: 'src', x: 20, y: 90, w: 160, h: 60, label: 'Sources' },
    { id: 'model', x: 240, y: 90, w: 160, h: 60, label: 'Model', at: 1, activeAt: [1], focal: true },
  ]}
  edges={[{ d: 'M180 120 H240', at: 1, focal: true }]}
/>
```

## The rules it follows

- The diagram is complete at rest: thumbnails, grid view and reduced motion show all of it.
- One beat per click, eight at most, matching what the speaker says.
- At most nine boxes and twelve lines; past that it is two slides.
- One highlighted box, two at most.
- Right-angle connectors only; a dashed line is a return or optional path.
- A second, stacked layout for phones when a row would shrink too small to read.
