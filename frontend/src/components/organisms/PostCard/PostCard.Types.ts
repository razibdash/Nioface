import type { Comment, Post } from '@/types/post'
import type { User } from '@/types/user'

export type PostCardProps = {
  post: Post
  author: User
  comments?: Comment[]
  onAddComment: (text: string) => void
  onLike: () => void
  onSave: () => void
  onShare: () => void
  onMore: () => void
}
