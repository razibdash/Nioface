import type { IconName } from '@/components/atoms/Icon'

export type CoinEntryRowProps = {
  icon: IconName
  title: string
  date: string
  language: string
  /** Shown instead of "how long ago", for rows that stand for a whole day. */
  day?: string
  /** Already formatted, with its sign. */
  amount: string
  spent?: boolean
}
