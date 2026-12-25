import type { DonutChartProps } from './DonutChart.Types'

const COLOURS = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)']
// A circle this wide has a length of 100, so a share in percent is a length.
const R = 100 / (2 * Math.PI)

/** Parts of a whole, three at most. The list beside it carries every number. */
export default function DonutChart({ title, parts }: DonutChartProps) {
  const total = parts.reduce((sum, part) => sum + part.value, 0)
  const shares = parts.map((part) => (total ? (part.value / total) * 100 : 0))

  return (
    <figure className="flex flex-col gap-element rounded-xl border border-muted bg-surface p-card">
      <figcaption className="font-heading font-bold">{title}</figcaption>
      <div className="flex flex-wrap items-center gap-section">
        <svg viewBox="0 0 42 42" className="size-32 -rotate-90" aria-hidden="true">
          <circle cx="21" cy="21" r={R} fill="none" stroke="var(--color-muted)" strokeWidth="7" />
          {shares.map((share, i) => (
            <circle
              key={parts[i].name}
              cx="21"
              cy="21"
              r={R}
              fill="none"
              stroke={COLOURS[i]}
              strokeWidth="7"
              // A small gap keeps neighbours apart.
              strokeDasharray={`${Math.max(0, share - 0.8)} 100`}
              strokeDashoffset={-shares.slice(0, i).reduce((sum, value) => sum + value, 0)}
            />
          ))}
        </svg>
        <ul className="flex min-w-40 flex-1 flex-col gap-element text-sm">
          {parts.map((part, i) => (
            <li key={part.name} className="flex items-center gap-element">
              <span className="size-3 shrink-0 rounded-full" style={{ background: COLOURS[i] }} />
              <span className="flex-1 text-text-muted">{part.name}</span>
              <b>{part.text}</b>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  )
}
