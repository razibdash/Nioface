import type { ComponentProps } from 'react'

export type CheckboxProps = Omit<ComponentProps<'input'>, 'className' | 'type'>
