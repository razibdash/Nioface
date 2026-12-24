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
  /** Set for a business page, such as a cafe. */
  business?: { category?: string }
  university?: string
  department?: string
  /** Year the student started. */
  batch?: number
  /** Reward points and level. Coins are not money. */
  rewards?: { coins: number; level: number; nextLevelAt: number }
  /** Sponsored challenges this person placed in. */
  wins?: { id: string; title: string; place: 1 | 2 | 3; wonAt: string }[]
}
