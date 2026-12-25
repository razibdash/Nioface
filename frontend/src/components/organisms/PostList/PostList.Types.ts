import type { ReactNode } from 'react'

export type PostListProps = {
  /** Only this person's posts. Leave out for everyone's. */
  author?: string
  /** Shows the box for writing a new post. */
  composer?: boolean
  /** Shown between the third post and the fourth. */
  between?: ReactNode
}
