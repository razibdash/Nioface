import Avatar from '@/components/atoms/Avatar'
import TimeAgo from '@/components/atoms/TimeAgo'
import type { NotificationItemProps } from './NotificationItem.Types'

export default function NotificationItem(props: NotificationItemProps) {
  const { name, avatarUrl, message, date, unread = false, onOpen } = props

  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full cursor-pointer items-center gap-element rounded-lg p-element text-left hover:bg-muted"
    >
      <Avatar name={name} src={avatarUrl} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm text-text">
          <strong>{name}</strong> {message}
        </span>
        <TimeAgo date={date} />
      </span>
      {unread && <span role="img" aria-label="Unread" className="size-2 shrink-0 rounded-full bg-primary" />}
    </button>
  )
}
