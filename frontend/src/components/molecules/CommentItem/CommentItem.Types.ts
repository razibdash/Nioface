export type CommentItemProps = {
  name: string
  avatarUrl?: string
  text: string
  date: string
  /** Leave out to hide the reply button. */
  onReply?: () => void
  language?: string
}
