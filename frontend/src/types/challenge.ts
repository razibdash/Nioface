export type Challenge = {
  id: string
  title: string
  sponsor: string
  brief: string
  /** The headline prize, shown on the ticket. */
  prize: string
  prizes: { reward: string; coins: number }[]
  rules: string[]
  /** ISO date string. */
  endsAt: string
  entrants: number
  winners: number
  needsPhoto: boolean
  /** Set once the signed-in person has entered. */
  myRank: number | null
}

export type Standing = {
  id: string
  rank: number
  name: string
  campus: string
  likes: number
  mine: boolean
}

export type Coupon = {
  code: string
  rank: number
  reward: string
  place: string
  /** ISO date string. */
  validUntil: string
}

export type ChallengeResult = { entrants: number; winners: Standing[]; coupon: Coupon | null }

export type Entry = { challengeId: string; text: string; photo?: File }
