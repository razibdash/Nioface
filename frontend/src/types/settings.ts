/** What a person says about themselves, shown on their campus pass. */
export type ProfileDetails = {
  /** Null until it is changed here; the account's name is used then. */
  name: string | null
  bio: string
  campus: string
  department: string
  city: string
  photo: string | null
}

export type Audience = 'everyone' | 'following' | 'nobody'

export type Settings = {
  messagesFrom: Audience
  followingSeenBy: Audience
  suggested: boolean
  searchable: boolean
  notify: { likes: boolean; comments: boolean; shares: boolean; follows: boolean; challenges: boolean }
}
