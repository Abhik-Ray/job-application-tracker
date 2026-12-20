import { motion } from 'motion/react'
import { useLiveQuery } from 'dexie-react-hooks'
import { sankey, sankeyLinkHorizontal, type SankeyLink, type SankeyNode } from 'd3-sankey'
import { db, type Status } from './db.ts'
import { matches, type Filters } from './filters.ts'

const W = 900
const H = 420

const COLORS: Record<string, string> = {
  Applications: '#6366f1',
  Responded: '#0ea5e9',
  'No response': '#94a3b8',
  Waiting: '#f59e0b',
  Ghosted: '#64748b',
  'Exam Given': '#8b5cf6',
  Interview: '#22c55e',
  Rejected: '#ef4444',
}

type N = { name: string }
type L = { source: string; target: string; value: number }

// Each app has one status, so the funnel is inferred: any reply (exam/interview/rejection) counts as "Responded".
function buildLinks(counts: Record<Status, number>): L[] {
  const responded = counts['Exam Given'] + counts.Interview + counts.Rejected
  const silent = counts.Applied + counts.Ghosted
  return [
    { source: 'Applications', target: 'Responded', value: responded },
    { source: 'Applications', target: 'No response', value: silent },
    { source: 'Responded', target: 'Exam Given', value: counts['Exam Given'] },
    { source: 'Responded', target: 'Interview', value: counts.Interview },
    { source: 'Responded', target: 'Rejected', value: counts.Rejected },
    { source: 'No response', target: 'Waiting', value: counts.Applied },
    { source: 'No response', target: 'Ghosted', value: counts.Ghosted },
  ].filter((l) => l.value > 0)
}

export function Sankey({ filters }: { filters: Filters }) {
  const all = useLiveQuery(() => db.apps.toArray())
  if (!all) return null
  if (!all.length) return <p className="empty">Add some applications to see the funnel.</p>
  const apps = all.filter((a) => matches(a, filters))
  if (!apps.length) return <p className="empty">No applications match these filters.</p>

  const counts = { Applied: 0, 'Exam Given': 0, Interview: 0, Rejected: 0, Ghosted: 0 }
  for (const a of apps) counts[a.status]++

  const links = buildLinks(counts)
  const names = [...new Set(links.flatMap((l) => [l.source, l.target]))]
  const graph = sankey<N, L>()
    .nodeId((d) => d.name)
    .nodeWidth(16)
    .nodePadding(24)
    .extent([[1, 10], [W - 1, H - 10]])({ nodes: names.map((name) => ({ name })), links: links.map((l) => ({ ...l })) })

  const path = sankeyLinkHorizontal()
  const nodeName = (n: SankeyNode<N, L> | string | number) => (n as SankeyNode<N, L>).name

  return (
    <svg className="sankey" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Application funnel">
      <g fill="none">
        {graph.links.map((l: SankeyLink<N, L>, i) => (
          <motion.path
            key={`${nodeName(l.source)}-${nodeName(l.target)}`}
            d={path(l) ?? undefined}
            stroke={COLORS[nodeName(l.target)]}
            strokeWidth={Math.max(1, l.width ?? 1)}
            initial={{ pathLength: 0, strokeOpacity: 0.35 }}
            animate={{ pathLength: 1 }}
            whileHover={{ strokeOpacity: 0.7 }}
            transition={{ duration: 0.6, delay: i * 0.08, ease: 'easeOut' }}
          >
            <title>{`${nodeName(l.source)} → ${nodeName(l.target)}: ${l.value}`}</title>
          </motion.path>
        ))}
      </g>
      {graph.nodes.map((n, i) => {
        const x0 = n.x0 ?? 0, x1 = n.x1 ?? 0, y0 = n.y0 ?? 0, y1 = n.y1 ?? 0
        const left = x0 < W / 2
        return (
          <motion.g key={n.name} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}>
            <rect x={x0} y={y0} width={x1 - x0} height={Math.max(1, y1 - y0)} rx={3} fill={COLORS[n.name]} />
            <text x={left ? x1 + 6 : x0 - 6} y={(y0 + y1) / 2} dy="0.35em" textAnchor={left ? 'start' : 'end'}>
              {n.name} ({n.value})
            </text>
          </motion.g>
        )
      })}
    </svg>
  )
}
