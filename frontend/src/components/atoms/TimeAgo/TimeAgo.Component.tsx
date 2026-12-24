import { formatTimeAgo } from '@/utils/formatTimeAgo'
import type { TimeAgoProps } from './TimeAgo.Types'

export default function TimeAgo({ date }: TimeAgoProps) {
  return (
    <time dateTime={date} title={new Date(date).toLocaleString()} className="text-xs text-text-muted">
      {formatTimeAgo(date)}
    </time>
  )
}
