import type { ReactNode } from 'react'

export type NavbarProps = {
  actions?: ReactNode
  /** The search box, on screens wide enough for it. */
  search?: ReactNode
  /** New notifications since they were last looked at. */
  unseen?: number
  /** Messages not read yet. */
  unread?: number
}
