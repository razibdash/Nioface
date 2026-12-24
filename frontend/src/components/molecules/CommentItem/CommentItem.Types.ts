export type CommentItemProps = {
  name: string
  avatarUrl?: string
  text: string
  date: string
  onReply: () => void
}
