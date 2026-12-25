import type { DayBarsProps } from './DayBars.Types'

/** One measure over a few days. Every bar carries its number, so no axis or hover is needed. */
export default function DayBars({ label, rows }: DayBarsProps) {
  const most = Math.max(1, ...rows.map((row) => row.value))

  return (
    <ul aria-label={label} className="flex flex-col gap-element">
      {rows.map((row) => (
        <li key={row.name} className="flex items-center gap-element text-sm">
          <span className="w-20 shrink-0 text-text-muted">{row.name}</span>
          <span aria-hidden="true" className="h-3 flex-1">
            <span className="block h-full rounded-r-lg bg-primary" style={{ width: `${(row.value / most) * 100}%` }} />
          </span>
          <span className="w-12 shrink-0 text-right font-medium">{row.text}</span>
        </li>
      ))}
    </ul>
  )
}
