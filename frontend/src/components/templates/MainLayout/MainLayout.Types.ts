import type { ReactNode } from 'react'

export type MainLayoutProps = {
  navbar: ReactNode
  children: ReactNode
  /** For pages with more than one column. */
  wide?: boolean
  /** Text of the link that jumps past the menu. */
  skipLabel?: string
}
