export type PersonRowProps = {
  name: string
  /** Their profile. */
  href: string
  /** Why they are here, or their campus. */
  note: string
  actionLabel: string
  following: boolean
  onToggle: () => void
}
