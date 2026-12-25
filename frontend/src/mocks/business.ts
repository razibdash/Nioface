import type { BusinessReport, NewOffer, NewSponsorship, Offer, RedeemResult, Sponsorship } from '@/types/business'

// Demo data for one shop, kept in memory: a reload brings the first values back.
type Code = { code: string; offerId: string; name: string; used: boolean }

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10)

const start = () => ({
  offers: [
    { id: 'o1', title: 'চায়ের সাথে সিঙ্গারা ফ্রি', detail: 'যেকোনো দুধ চায়ের সাথে একটি সিঙ্গারা।', validUntil: inDays(12), active: true, claimed: 86, used: 41, myCode: null },
    { id: 'o2', title: 'স্টুডেন্ট কফি ২০% ছাড়', detail: 'বিকেল ৩টা থেকে ৬টা, সব ধরনের কফিতে।', validUntil: inDays(25), active: true, claimed: 54, used: 19, myCode: null },
  ] as Offer[],
  codes: [
    { code: 'KG-7Q4M', offerId: 'o1', name: 'সাজিদ হাসান', used: false },
    { code: 'KG-2M8T', offerId: 'o2', name: 'করিমা আক্তার', used: true },
  ] as Code[],
  sponsorships: [{ id: 's1', title: 'ক্যাম্পাসের সেরা চায়ের আড্ডার ছবি', prize: 'এক মাস ফ্রি চা', package: 'campus', status: 'live' }] as Sponsorship[],
})

let data = start()

export const offers = () => data.offers
export const sponsorships = () => data.sponsorships

export function createOffer(offer: NewOffer) {
  data.offers = [{ ...offer, id: crypto.randomUUID(), active: true, claimed: 0, used: 0, myCode: null }, ...data.offers]
}

export function setOfferActive(id: string, active: boolean) {
  data.offers = data.offers.map((offer) => (offer.id === id ? { ...offer, active } : offer))
}

/** One coupon a person for each offer. */
export function claimOffer(id: string, name: string) {
  const offer = data.offers.find((other) => other.id === id)
  if (!offer?.active || offer.myCode) return
  const code = `KG-${crypto.randomUUID().slice(0, 4).toUpperCase()}`
  data.codes = [...data.codes, { code, offerId: id, name, used: false }]
  data.offers = data.offers.map((other) => (other.id === id ? { ...other, claimed: other.claimed + 1, myCode: code } : other))
}

/** A code works once. */
export function redeemCode(input: string): RedeemResult {
  const found = data.codes.find((other) => other.code === input.trim().toUpperCase())
  if (!found) return { status: 'unknown' }
  if (found.used) return { status: 'used' }
  data.codes = data.codes.map((other) => (other === found ? { ...other, used: true } : other))
  data.offers = data.offers.map((offer) => (offer.id === found.offerId ? { ...offer, used: offer.used + 1 } : offer))
  return { status: 'ok', name: found.name, offer: data.offers.find((offer) => offer.id === found.offerId)?.title ?? '' }
}

export function requestSponsorship(request: NewSponsorship) {
  data.sponsorships = [{ ...request, id: crypto.randomUUID(), status: 'review' }, ...data.sponsorships]
}

export function setSponsorshipStatus(id: string, status: Sponsorship['status']) {
  data.sponsorships = data.sponsorships.map((one) => (one.id === id ? { ...one, status } : one))
}

const VIEWS = [180, 240, 205, 310, 420, 380, 295]

export function businessReport(): BusinessReport {
  const total = (key: 'claimed' | 'used') => data.offers.reduce((sum, offer) => sum + offer[key], 0)
  return {
    views: VIEWS.reduce((sum, value) => sum + value, 0),
    claimed: total('claimed'),
    used: total('used'),
    entrants: 128,
    days: VIEWS.map((views, index) => ({ date: inDays(index - VIEWS.length + 1), views })),
  }
}

export function resetBusiness() {
  data = start()
}
