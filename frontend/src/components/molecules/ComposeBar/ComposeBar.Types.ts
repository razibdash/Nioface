export type ComposeBarProps = {
  name: string
  avatarUrl?: string
  /** The words inside the pill. */
  prompt: string
  photoLabel: string
  /** Opens the writing page. */
  to: string
  /** Sent along so the writing page knows where to return. */
  from: string
  onPhotos: (files: File[]) => void
}
