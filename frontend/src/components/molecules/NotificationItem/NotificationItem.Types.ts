export type NotificationItemProps = {
  name: string
  avatarUrl?: string
  message: string
  date: string
  unread?: boolean
  onOpen: () => void
}
