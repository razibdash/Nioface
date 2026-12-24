import { formatTimeAgo } from '@/utils/formatTimeAgo'
import type { TimeAgoProps } from './TimeAgo.Types'

export default function TimeAgo({ date, language = 'en' }: TimeAgoProps) {
  return (
    <time dateTime={date} title={new Date(date).toLocaleString(language)} className="text-xs text-text-muted">
      {formatTimeAgo(date, undefined, language)}
    </time>
  )
}
