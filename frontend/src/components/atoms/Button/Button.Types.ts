import type { ComponentProps } from 'react'

export type ButtonProps = Omit<ComponentProps<'button'>, 'className'> & {
  variant?: 'action' | 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md'
  fullWidth?: boolean
}
