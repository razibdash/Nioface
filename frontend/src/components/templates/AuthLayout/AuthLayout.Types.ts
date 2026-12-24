import type { ReactNode } from 'react'

export type AuthLayoutProps = {
  toolbar: ReactNode
  /** A second column on wide screens. */
  aside?: ReactNode
  children: ReactNode
}
