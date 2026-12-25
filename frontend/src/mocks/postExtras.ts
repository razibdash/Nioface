import type { Feeling } from '@/types/post'

export type ReportReason = 'spam' | 'abuse' | 'false' | 'adult' | 'other'

/** What the server does not keep yet: photos, feelings, places, saved posts and reports. */
export type PostExtras = {
  photos: Record<string, string[]>
  details: Record<string, { feeling: Feeling | ''; place: string }>
  /** Newest first. */
  saved: string[]
  reported: string[]
}

const start: PostExtras = { photos: {}, details: {}, saved: [], reported: [] }

// Demo data kept in memory: a reload forgets it.
let extras = start

export const postExtras = () => extras

export const addDetails = (id: string, photos: string[], feeling: Feeling | '', place: string) => {
  extras = {
    ...extras,
    photos: { ...extras.photos, [id]: photos },
    details: { ...extras.details, [id]: { feeling, place } },
  }
}

export const setSaved = (id: string, saved: boolean) => {
  const rest = extras.saved.filter((other) => other !== id)
  extras = { ...extras, saved: saved ? [id, ...rest] : rest }
}

export const addReport = (id: string) => {
  extras = { ...extras, reported: [...extras.reported, id] }
}

export function resetPostExtras() {
  extras = start
}
