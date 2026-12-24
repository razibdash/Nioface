import type { CountProps } from './Count.Types'

const format = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

/** Likes, comments and followers: 1200 is shown as 1.2K. */
export default function Count({ value }: CountProps) {
  return <span className="text-sm text-text-muted">{format.format(value)}</span>
}
