import type { ReactNode } from 'react'
import type { User } from '@/types/user'

export type NavbarProps = {
  user: User
  actions?: ReactNode
}
