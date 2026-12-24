import type { ReactNode } from 'react'
import type { User } from '@/types/user'

export type ProfileHeaderProps = {
  user: User
  friends: User[]
  /** Buttons such as Edit profile or Add friend. */
  actions?: ReactNode
  tabs?: ReactNode
}
