export type PostActionsProps = {
  liked: boolean
  saved: boolean
  likes: number
  comments: number
  shares: number
  onLike: () => void
  onComment: () => void
  onShare: () => void
  onSave: () => void
}
