export type CampusPassProps = {
  /** Totals such as posts, likes and comments, already formatted. */
  stats?: { label: string; value: string }[]
  name: string
  /** Use `p` when the page already has its own main heading. */
  nameAs?: 'h1' | 'p'
  avatarUrl?: string
  /** University, department and batch. */
  details: string[]
  /** Leave out for people who are not verified students. */
  verifiedLabel?: string
  bio?: string
  progress?: {
    levelLabel: string
    coins: string
    coinsLabel: string
    nextLabel: string
    /** From 0 to 100. */
    percent: number
    /** Where the coin history is. */
    href?: string
  }
}
