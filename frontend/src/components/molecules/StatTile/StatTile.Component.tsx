import type { StatTileProps } from './StatTile.Types'

export default function StatTile({ label, value }: StatTileProps) {
  return (
    <div className="flex flex-col-reverse gap-tight rounded-xl border border-muted bg-surface p-card">
      <dt className="text-sm text-text-muted">{label}</dt>
      <dd className="font-heading text-3xl font-bold">{value}</dd>
    </div>
  )
}
