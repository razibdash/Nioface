import type { IconName } from '@/components/atoms/Icon'

export type NotificationItemProps = {
  name: string
  avatarUrl?: string
  message: string
  date: string
  unread?: boolean
  unreadLabel?: string
  /** A small mark on the avatar saying what kind of thing happened. */
  icon?: IconName
  /** The post it is about. */
  detail?: string
  language?: string
  onOpen: () => void
}
