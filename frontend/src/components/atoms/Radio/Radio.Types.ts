import type { ComponentProps } from 'react'

export type RadioProps = Omit<ComponentProps<'input'>, 'className' | 'type'>
