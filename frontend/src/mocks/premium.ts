import type { Accent, Membership, PayMethod } from '@/types/premium'

// Demo membership kept in memory: a reload goes back to the free plan. No money moves.
const free: Membership = { method: null, until: null, renews: false, accent: 'blue' }

let membership = free

export const readMembership = () => membership

export function subscribe(method: PayMethod) {
  membership = { ...membership, method, until: new Date(Date.now() + 30 * 86_400_000).toISOString(), renews: true }
}

export function setRenews(renews: boolean) {
  membership = { ...membership, renews }
}

export function setAccent(accent: Accent) {
  if (membership.method) membership = { ...membership, accent }
}

export function resetMembership() {
  membership = free
}
