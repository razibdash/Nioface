import type { ReactNode } from 'react'

export type CoinWalletProps = {
  balanceLabel: string
  /** Already formatted for the current language. */
  balance: string
  levelLabel: string
  nextLabel: string
  /** From 0 to 100. */
  percent: number
  children?: ReactNode
}
