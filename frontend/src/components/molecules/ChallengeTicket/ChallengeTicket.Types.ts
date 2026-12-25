export type ChallengeTicketProps = {
  href: string
  sponsor: string
  title: string
  /** The prize, and the time or place in the table. Already translated. */
  lines: string[]
  /** Text on the tear-off end. */
  stub: string
  /** The reader has entered, or it is over: drawn as their torn-off stub. */
  kept?: boolean
  /** The one open beside the list. */
  current?: boolean
}
