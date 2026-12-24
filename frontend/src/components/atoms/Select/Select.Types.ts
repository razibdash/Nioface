import type { ComponentProps } from 'react'

export type SelectProps = Omit<ComponentProps<'select'>, 'className' | 'children'> & {
  options: { value: string; label: string }[]
}
