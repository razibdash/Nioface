import type { ReactNode } from 'react'

export type ProfileLayoutProps = {
  /** Who this is, with the main actions. Stays in view on wide screens. */
  aside: ReactNode
  children: ReactNode
}
