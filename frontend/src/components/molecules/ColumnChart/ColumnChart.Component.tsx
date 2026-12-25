import { useState } from 'react'
import type { ColumnChartProps } from './ColumnChart.Types'

/** One measure over many days. Pointing at or focusing a column reads it; the table holds every value. */
export default function ColumnChart({ title, rows, tableLabel }: ColumnChartProps) {
  const [picked, setPicked] = useState<number>()
  const most = Math.max(1, ...rows.map((row) => row.value))
  const shown = rows[picked ?? rows.length - 1]

  return (
    <figure className="flex flex-col gap-element rounded-xl border border-muted bg-surface p-card">
      <figcaption className="flex items-baseline justify-between gap-element">
        <span className="font-heading font-bold">{title}</span>
        {shown && (
          <span className="text-sm text-text-muted">
            {shown.name}: <b className="text-text">{shown.text}</b>
          </span>
        )}
      </figcaption>
      <div className="flex h-32 items-end gap-0.5 border-b border-muted" onPointerLeave={() => setPicked(undefined)}>
        {rows.map((row, i) => (
          <button
            key={row.name}
            type="button"
            aria-label={`${row.name}: ${row.text}`}
            onPointerEnter={() => setPicked(i)}
            onFocus={() => setPicked(i)}
            className="group flex h-full min-w-0 flex-1 items-end"
          >
            <span
              className={`w-full rounded-t-lg group-hover:bg-primary group-focus:bg-primary ${picked === i ? 'bg-primary' : 'bg-(--series-1)'}`}
              style={{ height: `${(row.value / most) * 100}%` }}
            />
          </button>
        ))}
      </div>
      <details>
        <summary className="cursor-pointer text-sm text-text-muted">{tableLabel}</summary>
        <table className="w-full text-sm">
          <tbody>
            {rows.map((row) => (
              <tr key={row.name} className="border-b border-muted">
                <th scope="row" className="text-left font-normal">{row.name}</th>
                <td className="text-right">{row.text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}
