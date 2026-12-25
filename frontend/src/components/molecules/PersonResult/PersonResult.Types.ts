export type PersonResultProps = {
  name: string
  note: string
  href: string
  /** The part of the name that matches this is marked. */
  query: string
  verified?: boolean
  onOpen?: () => void
}
