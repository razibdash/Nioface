export const PREMIUM_PRICE = 149

export const ACCENTS = ['blue', 'green', 'plum'] as const
/** The colour of buttons and links. Blue is everyone's; the others come with Premium. */
export type Accent = (typeof ACCENTS)[number]

export const METHODS = ['bkash', 'nagad', 'card'] as const
export type PayMethod = (typeof METHODS)[number]

export type Membership = {
  /** Null on the free plan. */
  method: PayMethod | null
  /** The end of the paid month, as an ISO date string. */
  until: string | null
  /** False after cancelling: it stays until the date and then stops. */
  renews: boolean
  accent: Accent
}
