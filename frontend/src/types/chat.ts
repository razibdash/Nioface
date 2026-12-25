export type Message = {
  id: string
  text: string
  photo?: string
  /** ISO date string. */
  createdAt: string
  mine: boolean
}

/** One line of the conversation list. The id is the other person's. */
export type Chat = {
  id: string
  name: string
  online: boolean
  last: Message
  unread: number
}

export type Thread = {
  online: boolean
  /** The other person is writing now. */
  typing: boolean
  /** They have read my latest message. */
  seen: boolean
  messages: Message[]
}
