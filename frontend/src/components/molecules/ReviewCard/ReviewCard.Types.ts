import type { ReactNode } from 'react'

export type ReviewCardProps = {
  title: string
  /** A short mark at the end of the title, such as a count. */
  tag?: string
  lines: string[]
  /** The decision buttons. */
  actions: ReactNode
}
