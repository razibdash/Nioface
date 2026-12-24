export type Post = {
  id: string
  authorId: string
  text: string
  imageUrl?: string
  /** ISO date string. */
  createdAt: string
  likes: number
  comments: number
  shares: number
  liked: boolean
  saved: boolean
}
