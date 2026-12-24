export type User = {
  id: string
  name: string
  avatarUrl?: string
  coverUrl?: string
  bio?: string
  location?: string
  /** ISO date string. */
  joinedAt?: string
  verified?: boolean
  friendIds?: string[]
}
