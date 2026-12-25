// Demo data until the coin API exists. Changes live in memory, so a reload starts again.
import type { CoinEntry, CoinHistory, CoinMonth, CoinSummary, Gift } from '@/types/coins'

const DAY = 86_400_000

const others: [number, CoinEntry['kind'], number, string][] = [
  [1, 'giftReceived', 50, 'নাদিয়া রহমান'],
  [3, 'giftSent', -20, 'মিতু দাস'],
  [10, 'challenge', 100, 'বর্ষার ক্যাম্পাস'],
  [17, 'giftSent', -50, 'আরিফ হোসেন'],
]

const at = (daysAgo: number) => new Date(Date.now() - daysAgo * DAY - 3_600_000).toISOString()

function recent(): CoinEntry[] {
  const likes = Array.from({ length: 30 }, (_, day): CoinEntry => {
    const count = 14 + ((day * 7) % 23)
    return { id: `l${day}`, kind: 'likes', amount: count, who: '', createdAt: at(day) }
  })
  const rest = others.map(([day, kind, amount, who]): CoinEntry => ({ id: `o${day}`, kind, amount, who, createdAt: at(day) }))
  return [...likes, ...rest].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

const months = (): CoinMonth[] =>
  Array.from({ length: 5 }, (_, i) => {
    const date = new Date()
    date.setDate(1)
    date.setMonth(date.getMonth() - i - 1)
    return { month: date.toISOString(), received: 420 - i * 55, spent: i % 2 ? 0 : 60 }
  })

const seed = () => ({
  summary: { balance: 1240, earned: 1340, likedToday: 12, dailyLimit: 50 } satisfies CoinSummary as CoinSummary,
  history: { recent: recent(), months: months() } as CoinHistory,
})

let wallet = seed()
export const resetCoins = () => void (wallet = seed())

export const coinSummary = () => ({ ...wallet.summary })
export const coinHistory = (): CoinHistory => ({ ...wallet.history })

/** People to suggest when no one was chosen. */
export const giftPeople = ['করিমা আক্তার', 'সাজিদ হাসান', 'নাদিয়া রহমান', 'তানভীর আলম']

/** False when there are not enough coins. */
export function sendGift({ to, amount }: Gift) {
  if (!Number.isInteger(amount) || amount < 1 || amount > wallet.summary.balance) return false
  wallet = {
    summary: { ...wallet.summary, balance: wallet.summary.balance - amount },
    history: {
      ...wallet.history,
      recent: [
        { id: `g${wallet.history.recent.length}`, kind: 'giftSent', amount: -amount, who: to, createdAt: new Date().toISOString() },
        ...wallet.history.recent,
      ],
    },
  }
  return true
}
