import type { ReactNode } from 'react'

export type NavbarProps = {
  actions?: ReactNode
  /** New notifications since they were last looked at. */
  unseen?: number
}
