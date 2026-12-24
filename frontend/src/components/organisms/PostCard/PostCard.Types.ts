import type { Comment, Post } from '@/types/post'

export type PostCardProps = {
  post: Post
  /** The author's profile. */
  authorHref?: string
  comments?: Comment[]
  onCommentsToggle?: (open: boolean) => void
  onAddComment: (text: string) => void
  onLike: () => void
  /** Give it only for the reader's own post. */
  onDelete?: () => void
}
