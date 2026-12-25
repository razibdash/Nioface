import type { Chat, Message, Thread } from '@/types/chat'

// Demo conversations kept in memory. The listeners stand in for the server pushing over a socket.
type Stored = Thread & { id: string; name: string; unread: number }

export const REPLY_MS = 1500
const replies = ['আচ্ছা, দেখছি।', 'হ্যাঁ, ঠিক আছে 👍', 'একটু পরে জানাচ্ছি।', 'দারুণ তো!', 'কাল ক্যাম্পাসে দেখা হবে।']

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()
let count = 0
const message = (text: string, mine: boolean, minutesAgo = 0, photo?: string): Message => ({
  id: `m${count++}`,
  text,
  mine,
  photo,
  createdAt: ago(minutesAgo),
})

const talk = (id: string, name: string, online: boolean, unread: number, messages: Message[]): Stored => ({
  id,
  name,
  online,
  unread,
  typing: false,
  seen: messages.at(-1)?.mine ?? false,
  messages,
})

const start = () => [
  talk('p0', 'তাসনিম আহমেদ', true, 2, [
    message('কাল কি লাইব্রেরিতে আসবে?', true, 60 * 26),
    message('হ্যাঁ, ১০টার দিকে।', false, 60 * 25),
    message('গত বছরের প্রশ্নটা পেয়েছি!', false, 12),
    message('ছবি তুলে পাঠাব?', false, 11),
  ]),
  talk('p1', 'রাফি সুলতানা', true, 0, [message('ক্রিকেট ম্যাচটা শুক্রবার।', false, 200), message('ঠিক আছে, থাকব।', true, 190)]),
  talk('p4', 'ফারিয়া আহমেদ', false, 0, [message('নোটগুলোর জন্য ধন্যবাদ।', false, 60 * 50)]),
]

let chats = start()
let replied = 0
const listeners = new Set<() => void>()
const timers = new Set<ReturnType<typeof setTimeout>>()

export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

function change(id: string, update: (chat: Stored) => Stored) {
  chats = chats.map((chat) => (chat.id === id ? update(chat) : chat))
  listeners.forEach((listener) => listener())
}

/** Newest conversation first. */
export const chatList = (): Chat[] =>
  chats
    .map(({ id, name, online, unread, messages }) => ({ id, name, online, unread, last: messages[messages.length - 1] }))
    .sort((a, b) => b.last.createdAt.localeCompare(a.last.createdAt))

/** A person never written to has an empty thread. */
export function thread(id: string): Thread {
  const chat = chats.find((other) => other.id === id)
  return chat
    ? { online: chat.online, typing: chat.typing, seen: chat.seen, messages: chat.messages }
    : { online: false, typing: false, seen: false, messages: [] }
}

export function send(id: string, name: string, text: string, photo?: string) {
  if (!chats.some((chat) => chat.id === id)) chats = [...chats, talk(id, name, true, 0, [])]
  change(id, (chat) => ({ ...chat, seen: false, messages: [...chat.messages, message(text, true, 0, photo)] }))

  const later = (ms: number, run: () => void) => {
    const timer = setTimeout(() => {
      timers.delete(timer)
      run()
    }, ms)
    timers.add(timer)
  }
  later(REPLY_MS / 3, () => change(id, (chat) => ({ ...chat, seen: true, typing: true })))
  later(REPLY_MS, () =>
    change(id, (chat) => ({
      ...chat,
      typing: false,
      unread: chat.unread + 1,
      messages: [...chat.messages, message(replies[replied++ % replies.length], false)],
    })),
  )
}

export function markRead(id: string) {
  if (chats.some((chat) => chat.id === id && chat.unread > 0)) change(id, (chat) => ({ ...chat, unread: 0 }))
}

export function resetChats() {
  timers.forEach(clearTimeout)
  timers.clear()
  chats = start()
  replied = 0
}
