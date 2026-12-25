export type PersonCardProps = {
  name: string
  href: string
  bio: string
  note: string
  viewLabel: string
  followLabel: string
  following: boolean
  onToggle: () => void
}
