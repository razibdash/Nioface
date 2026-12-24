import type { AccountType } from './account'

/** A person's public profile. */
export type Member = {
  id: string
  name: string
  accountType: AccountType
  campusVerified: boolean
  stats: { posts: number; likes: number; comments: number }
}
