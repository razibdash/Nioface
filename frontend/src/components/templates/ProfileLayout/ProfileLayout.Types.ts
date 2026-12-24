import type { ReactNode } from 'react'

export type ProfileLayoutProps = {
  header: ReactNode
  /** Leave out to let the content use the full width. */
  sidebar?: ReactNode
  children: ReactNode
}
