export type MessageBubbleProps = {
  text: string
  date: string
  /** True for messages sent by the signed-in user. */
  mine?: boolean
}
