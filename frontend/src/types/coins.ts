export type CoinSummary = {
  /** What can be given away now. */
  balance: number
  /** Everything ever earned. Levels come from this, so giving never lowers them. */
  earned: number
  /** Coins earned today by liking, which has a daily limit. */
  likedToday: number
  dailyLimit: number
}

export type CoinEntry = {
  id: string
  /** `likes` is one whole day of likes, given and received, in a single row. */
  kind: 'likes' | 'giftSent' | 'giftReceived' | 'challenge'
  /** Negative when coins left the wallet. */
  amount: number
  /** The other person, or the challenge. Empty for likes. */
  who: string
  /** ISO date string. */
  createdAt: string
}

/** One older month, added up. */
export type CoinMonth = { month: string; received: number; spent: number }

/** The last 30 days one by one, then a year of months. Anything older is archived. */
export type CoinHistory = { recent: CoinEntry[]; months: CoinMonth[] }

export type Gift = { to: string; amount: number }
