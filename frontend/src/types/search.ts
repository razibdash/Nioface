import type { AccountType } from './account'
import type { Post } from './post'

export type FoundPerson = { id: string; name: string; accountType: AccountType; verified: boolean }

export type SearchPage = { people: FoundPerson[]; posts: Post[]; nextOffset: number | null }

export type SearchType = 'all' | 'people' | 'posts'
