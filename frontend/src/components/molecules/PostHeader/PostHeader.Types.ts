import type { ReactNode } from 'react'

export type PostHeaderProps = {
  language?: string
  name: string
  avatarUrl?: string
  verified?: boolean
  date: string
  /** A control at the end, such as the post's menu. */
  trailing?: ReactNode
  /** Where the time leads: the post's own page. */
  dateHref?: string
  /** Where the name leads. */
  href?: string
}
