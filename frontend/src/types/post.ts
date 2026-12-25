import type { AccountType } from './account'

export type Comment = {
  id: string
  /** Who wrote it. */
  name: string
  text: string
  /** ISO date string. */
  createdAt: string
}

export const FEELINGS = ['happy', 'excited', 'sad', 'studying'] as const
export type Feeling = (typeof FEELINGS)[number]

/** A post while it is being written. */
export type PostDraft = { text: string; photos: string[]; feeling: Feeling | ''; place: string }

export type Post = {
  id: string
  text: string
  /** ISO date string. */
  createdAt: string
  author: { id: string; name: string; accountType: AccountType; verified: boolean }
  likes: number
  comments: number
  liked: boolean
  /** Written by the signed-in person. */
  mine: boolean
}

export type FeedPage = { items: Post[]; nextCursor: string | null }
