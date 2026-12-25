import type { ReactNode } from 'react'

export type PostListProps = {
  /** Only this person's posts. Leave out for everyone's. */
  author?: string
  /** Only posts by campus verified students. */
  campus?: boolean
  /** Shows the box for writing a new post. */
  composer?: boolean
  /** Shown between the third post and the fourth. */
  between?: ReactNode
}
