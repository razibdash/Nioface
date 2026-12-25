export type MessageBubbleProps = {
  text: string
  /** Already formatted. */
  time: string
  photo?: string
  photoLabel?: string
  /** True for messages sent by the signed-in user. */
  mine?: boolean
}
