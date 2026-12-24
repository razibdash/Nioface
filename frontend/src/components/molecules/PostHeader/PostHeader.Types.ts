export type PostHeaderProps = {
  moreLabel?: string
  language?: string
  name: string
  avatarUrl?: string
  verified?: boolean
  date: string
  onMore?: () => void
  /** Where the name leads. */
  href?: string
}
