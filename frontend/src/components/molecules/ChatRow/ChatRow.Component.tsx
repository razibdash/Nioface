import { Link } from 'react-router'
import Avatar from '@/components/atoms/Avatar'
import Badge from '@/components/atoms/Badge'
import type { ChatRowProps } from './ChatRow.Types'

export default function ChatRow({ to, name, preview, time, unread, onlineLabel, current = false }: ChatRowProps) {
  return (
    <Link
      to={to}
      aria-current={current ? 'page' : undefined}
      className="flex items-center gap-element rounded-lg p-element hover:bg-muted aria-[current=page]:bg-muted"
    >
      <span className="relative shrink-0">
        <Avatar name={name} />
        {onlineLabel && (
          <span role="img" aria-label={onlineLabel} className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-surface bg-success" />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-medium">{name}</span>
        <span className={`truncate text-sm ${unread ? 'font-bold text-text' : 'text-text-muted'}`}>{preview}</span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-tight">
        <span className="text-xs text-text-muted">{time}</span>
        <Badge count={unread} />
      </span>
    </Link>
  )
}
