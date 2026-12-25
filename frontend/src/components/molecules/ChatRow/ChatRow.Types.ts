export type ChatRowProps = {
  to: string
  name: string
  /** The latest message. */
  preview: string
  time: string
  unread: number
  onlineLabel?: string
  /** The one open beside the list. */
  current?: boolean
}
