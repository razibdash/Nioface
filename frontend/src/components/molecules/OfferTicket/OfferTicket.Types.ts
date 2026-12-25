import type { ReactNode } from 'react'

export type OfferTicketProps = {
  title: string
  detail: string
  /** The last day, or that it is paused. Already translated. */
  note: string
  paused?: boolean
  /** The tear-off end: a button, a code or numbers. */
  stub: ReactNode
}
