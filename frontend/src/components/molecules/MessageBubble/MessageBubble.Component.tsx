import TimeAgo from '@/components/atoms/TimeAgo'
import type { MessageBubbleProps } from './MessageBubble.Types'

export default function MessageBubble({ text, date, mine = false }: MessageBubbleProps) {
  return (
    <div className={`flex flex-col gap-tight ${mine ? 'items-end' : 'items-start'}`}>
      <p
        className={`max-w-4/5 rounded-xl px-card py-element wrap-break-word whitespace-pre-wrap ${mine ? 'bg-primary text-on-primary' : 'bg-muted text-text'}`}
      >
        {text}
      </p>
      <TimeAgo date={date} />
    </div>
  )
}
