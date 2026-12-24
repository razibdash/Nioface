import type { Post } from '@/types/post'
import type { User } from '@/types/user'

export type PostCardProps = {
  post: Post
  author: User
  onLike: () => void
  onSave: () => void
  onComment: () => void
  onShare: () => void
  onMore: () => void
}
