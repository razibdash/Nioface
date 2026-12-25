export type Offer = {
  id: string
  title: string
  detail: string
  /** A day, as YYYY-MM-DD. */
  validUntil: string
  /** Paused offers give no new coupons. */
  active: boolean
  claimed: number
  used: number
  /** The signed-in person's own code, once taken. */
  myCode: string | null
}

export type NewOffer = Pick<Offer, 'title' | 'detail' | 'validUntil'>

export type RedeemResult = { status: 'ok'; offer: string; name: string } | { status: 'used' | 'unknown' }

export const PACKAGES = ['starter', 'campus', 'multi'] as const
export type Package = (typeof PACKAGES)[number]

export type Sponsorship = { id: string; title: string; prize: string; package: Package; status: 'review' | 'live' | 'ended' | 'rejected' }
export type NewSponsorship = Pick<Sponsorship, 'title' | 'prize' | 'package'>

export type BusinessReport = {
  views: number
  claimed: number
  used: number
  entrants: number
  /** Oldest first. */
  days: { date: string; views: number }[]
}
