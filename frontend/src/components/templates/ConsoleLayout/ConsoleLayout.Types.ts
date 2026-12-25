import type { ReactNode } from 'react'

export type ConsoleLayoutProps = {
  navLabel: string
  items: { id: string; label: string }[]
  current: string
  title: string
  /** Who is signed in. */
  account: string
  logoutLabel: string
  onLogout: () => void
  toolbar?: ReactNode
  children: ReactNode
}
