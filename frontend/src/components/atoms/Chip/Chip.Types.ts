import type { ReactNode } from 'react'

export type ChipProps = {
  selected?: boolean
  onClick: () => void
  children: ReactNode
}
