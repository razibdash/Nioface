export type AvatarProps = {
  name: string
  src?: string
  size?: number
  /** Set for images visible as soon as the page opens. Others load when scrolled near. */
  priority?: boolean
}
