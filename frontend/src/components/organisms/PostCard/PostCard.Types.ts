import type { ReactNode } from 'react'
import type { Comment, Post } from '@/types/post'

export type PostCardProps = {
  post: Post
  /** The author's profile. */
  authorHref?: string
  /** The post's own page. */
  postHref?: string
  photos?: string[]
  /** How the writer felt and where they were. */
  meta?: string
  comments?: Comment[]
  /** Comments are open from the start, as on the post's own page. */
  startOpen?: boolean
  onCommentsToggle?: (open: boolean) => void
  onAddComment: (text: string) => void
  onLike: () => void
  onShare?: () => void
  saved?: boolean
  onSave?: () => void
  /** Give it only for the reader's own post. */
  onDelete?: () => void
  /** Give it only for someone else's post. */
  onReport?: () => void
  /** Shown at the bottom, such as a notice or the report form. */
  footer?: ReactNode
}
