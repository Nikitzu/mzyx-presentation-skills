import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useDeck } from '../deck/DeckContext';

export type DiagramNode = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sub?: string;
  at?: number;
  activeAt?: number[];
  focal?: boolean;
  solid?: boolean;
};
export type DiagramEdge = {
  d: string;
  at?: number;
  dashed?: boolean;
  focal?: boolean;
  label?: string;
  lx?: number;
  ly?: number;
};

const EASE = [0.16, 1, 0.3, 1] as const;

type Layout = { width: number; height: number; nodes: DiagramNode[]; edges?: DiagramEdge[]; flow?: string };

function useNarrow(query = '(max-width: 700px)') {
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setNarrow(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return narrow;
}

export default function Diagram({
  title,
  desc,
  width,
  height,
  nodes,
  edges = [],
  flow,
  flowSeconds = 6,
  maxWidth = 1000,
  narrow,
}: {
  title: string;
  desc?: string;
  width: number;
  height: number;
  nodes: DiagramNode[];
  edges?: DiagramEdge[];
  flow?: string;
  flowSeconds?: number;
  maxWidth?: number;
  narrow?: Layout;
}) {
  const isNarrow = useNarrow();
  if (isNarrow && narrow) ({ width, height, nodes, edges = [], flow } = narrow);
  const { clicks, isStatic, registerMax } = useDeck();
  const reduce = useReducedMotion();
  const still = isStatic || !!reduce;
  const top = Math.max(0, ...nodes.map((n) => n.at ?? 0), ...edges.map((e) => e.at ?? 0), ...nodes.flatMap((n) => n.activeAt ?? []));
  useEffect(() => {
    if (top > 0) registerMax?.(top);
  }, [top, registerMax]);

  const step = still ? Infinity : clicks;
  const shown = (at = 0) => step >= at;
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-labelledby={`${slug}-title${desc ? ` ${slug}-desc` : ''}`}
      style={{ width: '100%', maxWidth, height: 'auto', display: 'block', marginInline: 'auto', overflow: 'visible' }}
    >
      <title id={`${slug}-title`}>{title}</title>
      {desc && <desc id={`${slug}-desc`}>{desc}</desc>}
      <defs>
        <marker id={`${slug}-arrow`} markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" style={{ fill: 'var(--fg-muted)' }} />
        </marker>
        <marker id={`${slug}-arrow-focal`} markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
          <polygon points="0 0, 8 3, 0 6" style={{ fill: 'var(--primary)' }} />
        </marker>
      </defs>

      {edges.map((e, i) => {
        const on = shown(e.at);
        return (
          <g key={i}>
            <motion.path
              d={e.d}
              fill="none"
              strokeWidth={1.5}
              strokeDasharray={e.dashed ? '5 4' : undefined}
              style={{ stroke: e.focal ? 'var(--primary)' : 'var(--fg-muted)' }}
              markerEnd={`url(#${slug}-arrow${e.focal ? '-focal' : ''})`}
              initial={false}
              animate={still || e.dashed ? { opacity: on ? 1 : 0 } : { pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }}
              transition={{ duration: 0.7, ease: EASE }}
            />
            {e.label && e.lx !== undefined && e.ly !== undefined && (
              <motion.text
                x={e.lx}
                y={e.ly}
                textAnchor="middle"
                style={{ fill: 'var(--fg-muted)', font: '500 13px var(--font-body)', paintOrder: 'stroke', stroke: 'var(--bg)', strokeWidth: 6 }}
                initial={false}
                animate={{ opacity: on ? 1 : 0 }}
                transition={{ duration: 0.4, delay: still ? 0 : 0.3 }}
              >
                {e.label}
              </motion.text>
            )}
          </g>
        );
      })}

      {flow && !still && (
        <circle r={4} aria-hidden="true" style={{ fill: 'var(--primary)' }}>
          <animateMotion dur={`${Math.max(3, flowSeconds)}s`} repeatCount="indefinite" path={flow} />
        </circle>
      )}

      {nodes.map((n) => {
        const on = shown(n.at);
        const active = !still && (n.activeAt ?? []).includes(clicks);
        const filled = active || n.solid;
        return (
          <motion.g
            key={n.id}
            initial={false}
            animate={{ opacity: on ? 1 : 0, scale: on ? 1 : 0.94 }}
            transition={{ duration: 0.45, ease: EASE }}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          >
            <rect
              x={n.x}
              y={n.y}
              width={n.w}
              height={n.h}
              rx={6}
              strokeWidth={n.focal || active ? 2 : 1.25}
              style={{
                fill: filled ? 'var(--fg)' : 'var(--bg)',
                stroke: n.focal ? 'var(--primary)' : 'var(--fg)',
                transition: 'fill var(--dur) var(--ease)',
              }}
            />
            <text
              x={n.x + n.w / 2}
              y={n.y + n.h / 2 + (n.sub ? -4 : 5)}
              textAnchor="middle"
              style={{ fill: filled ? 'var(--bg)' : 'var(--fg)', font: '600 16px var(--font-head)', transition: 'fill var(--dur) var(--ease)' }}
            >
              {n.label}
            </text>
            {n.sub && (
              <text
                x={n.x + n.w / 2}
                y={n.y + n.h / 2 + 15}
                textAnchor="middle"
                style={{ fill: filled ? 'var(--bg)' : 'var(--fg-muted)', font: '400 13px var(--font-body)', opacity: filled ? 0.8 : 1 }}
              >
                {n.sub}
              </text>
            )}
          </motion.g>
        );
      })}
    </svg>
  );
}
