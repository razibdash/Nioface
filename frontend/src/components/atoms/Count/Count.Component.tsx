import { formatCount } from '@/utils/formatNumber'
import type { CountProps } from './Count.Types'

/** Likes, comments and followers: 1200 is shown as 1.2K. */
export default function Count({ value, language = 'en' }: CountProps) {
  return <span className="text-sm text-text-muted">{formatCount(value, language)}</span>
}
