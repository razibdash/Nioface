export type PostActionsProps = {
  /** Button names in the chosen language. */
  labels?: { like: string; comment: string; share: string; save: string }
  language?: string
  liked: boolean
  saved?: boolean
  likes: number
  comments: number
  shares?: number
  onLike: () => void
  onComment: () => void
  onShare?: () => void
  onSave?: () => void
}
