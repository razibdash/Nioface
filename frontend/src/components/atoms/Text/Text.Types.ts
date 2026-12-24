import type { ReactNode } from 'react'

export type TextProps = {
  tone?: 'default' | 'muted' | 'success' | 'danger'
  size?: 'xs' | 'sm' | 'md'
  children: ReactNode
}
