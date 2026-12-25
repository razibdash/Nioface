import type { GoalTrackProps } from './GoalTrack.Types'

/** How far something has come towards its target. Without a value, `note` says why there is none. */
export default function GoalTrack({ label, value, target, text, note }: GoalTrackProps) {
  return (
    <div className="flex flex-col gap-tight">
      <div className="flex flex-wrap items-baseline justify-between gap-element">
        <span className="font-medium">{label}</span>
        <span className="text-sm text-text-muted">{text}</span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={target}
        aria-valuenow={value ?? 0}
        aria-valuetext={note ?? text}
        className={`h-3 overflow-hidden rounded-full ${value === null ? 'border border-dashed border-muted' : 'bg-muted'}`}
      >
        <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, ((value ?? 0) / target) * 100)}%` }} />
      </div>
      {note && <span className="text-sm text-text-muted">{note}</span>}
    </div>
  )
}
