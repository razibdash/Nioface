import type { Post } from '@/types/post'

export type FeedPostProps = {
  post: Post
  /** Comments are open from the start. */
  startOpen?: boolean
}
