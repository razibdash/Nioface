import type { CoinPillProps } from './CoinPill.Types'

export default function CoinPill({ amount, label }: CoinPillProps) {
  return (
    <span title={label} className="inline-flex items-center gap-element rounded-full bg-gold px-card py-tight font-bold text-on-gold">
      <svg className="size-3.5" viewBox="0 0 14 14" aria-hidden="true">
        <circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
      <span className="sr-only">{label}: </span>
      <span>{amount}</span>
    </span>
  )
}
