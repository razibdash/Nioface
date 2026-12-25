export type NotificationKind = 'like' | 'comment' | 'share' | 'follow'

/** One thing that happened, as it is stored. */
export type NotificationEvent = {
  id: string
  kind: NotificationKind
  actor: string
  /** The post it happened to. Not set for a follow. */
  postId?: string
  postText?: string
  /** ISO date string. */
  createdAt: string
}

/** Everything of one kind on one post, shown as a single line. */
export type NotificationGroup = {
  id: string
  kind: NotificationKind
  /** The latest one or two people. */
  names: string[]
  /** How many more besides them. */
  others: number
  postText?: string
  /** When the latest one happened. */
  createdAt: string
  unread: boolean
}
