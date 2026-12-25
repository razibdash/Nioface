import Avatar from '@/components/atoms/Avatar'
import Icon from '@/components/atoms/Icon'
import TimeAgo from '@/components/atoms/TimeAgo'
import type { NotificationItemProps } from './NotificationItem.Types'

export default function NotificationItem(props: NotificationItemProps) {
  const { name, avatarUrl, message, date, unread = false, unreadLabel = 'Unread', icon, detail, language, onOpen } = props

  return (
    <button
      type="button"
      onClick={onOpen}
      className={`flex w-full cursor-pointer items-center gap-element rounded-lg p-element text-left hover:bg-muted ${unread ? 'bg-muted/50' : ''}`}
    >
      <span className="relative shrink-0">
        <Avatar name={name} src={avatarUrl} size={48} />
        {icon && (
          <span className="absolute -right-1 -bottom-1 flex size-6 items-center justify-center rounded-full bg-action text-on-action [&_svg]:size-4">
            <Icon name={icon} />
          </span>
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm text-text">
          <strong>{name}</strong> {message}
        </span>
        {detail && <span className="truncate text-sm text-text-muted">{detail}</span>}
        <TimeAgo date={date} language={language} />
      </span>
      {unread && <span role="img" aria-label={unreadLabel} className="size-2 shrink-0 rounded-full bg-primary" />}
    </button>
  )
}
