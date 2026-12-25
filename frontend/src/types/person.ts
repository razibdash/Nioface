export type Person = {
  id: string
  name: string
  campus: string
  bio: string
  followers: number
  joinedDaysAgo: number
  /** How many of the people you follow also follow them. */
  mutuals: number
}

/** Why someone is being suggested. */
export type Reason = 'mutual' | 'new' | 'popular' | 'other'

export type FollowStats = { followers: number; following: number; isFollowing: boolean }

export type Suggestion = Person & { reason: Reason }
