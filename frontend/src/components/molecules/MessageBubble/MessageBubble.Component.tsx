import type { MessageBubbleProps } from './MessageBubble.Types'

export default function MessageBubble({ text, time, photo, photoLabel = '', mine = false }: MessageBubbleProps) {
  return (
    <div className={`flex flex-col gap-tight ${mine ? 'items-end' : 'items-start'}`}>
      {photo && <img src={photo} alt={photoLabel} loading="lazy" className="max-h-64 max-w-4/5 rounded-xl object-cover" />}
      {text && (
        <p
          className={`max-w-4/5 rounded-xl px-card py-element wrap-break-word whitespace-pre-wrap ${mine ? 'bg-primary text-on-primary' : 'bg-muted text-text'}`}
        >
          {text}
        </p>
      )}
      <span className="text-xs text-text-muted">{time}</span>
    </div>
  )
}
