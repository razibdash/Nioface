import type { ComponentProps, ReactNode } from 'react'

export type IconButtonProps = Omit<ComponentProps<'button'>, 'className' | 'aria-label'> & {
  /** Read by screen readers and shown on hover. */
  label: string
  children: ReactNode
}
