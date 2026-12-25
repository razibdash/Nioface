export type StoryAvatarProps = {
  name: string
  avatarUrl?: string
  seen?: boolean
  /** What a screen reader says, in the chosen language. */
  label?: string
  /** Written under the picture instead of the name. */
  caption?: string
  onOpen: () => void
}
