// Demo data until the notification API exists. Changes live in memory, so a reload starts again.
import type { NotificationEvent, NotificationKind } from '@/types/notification'
import { groupNotifications } from '@/utils/groupNotifications'

const names = ['রাজীব', 'সজীব', 'করিমা', 'নাদিয়া', 'তানভীর', 'মিতু', 'আরিফ', 'সুমি', 'রাফি', 'ইমরান', 'ফারিয়া', 'শাওন']
const posts = {
  p1: 'লাইব্রেরির জানালার পাশের সিটটা আজ পেয়ে গেছি।',
  p2: 'বৃষ্টির পরে কার্জন হল।',
}
const at = (hoursAgo: number) => new Date(Date.now() - hoursAgo * 3_600_000).toISOString()

let count = 0
function event(kind: NotificationKind, actor: string, hoursAgo: number, postId?: keyof typeof posts): NotificationEvent {
  return { id: `n${count++}`, kind, actor, postId, postText: postId && posts[postId], createdAt: at(hoursAgo) }
}

const seed = () => ({
  events: [
    ...names.slice(0, 9).map((name, i) => event('like', name, 0.2 + i * 0.4, 'p1')),
    event('comment', 'সজীব', 2, 'p1'),
    event('follow', 'নাদিয়া', 5),
    event('follow', 'তানভীর', 8),
    event('share', 'করিমা', 30, 'p2'),
    event('like', 'মিতু', 52, 'p2'),
    event('like', 'আরিফ', 60, 'p2'),
    // Too old to be shown.
    event('comment', 'সুমি', 24 * 9, 'p2'),
  ],
  readAt: { 'share:p2': at(0), 'like:p2': at(0) } as Record<string, string>,
  seenAt: at(24),
})

let state = seed()
export const resetNotifications = () => void (state = seed())

export const notifications = () => groupNotifications(state.events, state.readAt)
/** Lines with something new since the list was last looked at. */
export const unseenCount = () => notifications().filter((group) => group.createdAt > state.seenAt).length

export const markSeen = () => void (state = { ...state, seenAt: new Date().toISOString() })
export function markRead(ids: string[]) {
  const now = new Date().toISOString()
  state = { ...state, readAt: { ...state.readAt, ...Object.fromEntries(ids.map((id) => [id, now])) } }
}

const arriving: [NotificationKind, keyof typeof posts | undefined][] = [
  ['like', 'p2'],
  ['comment', 'p1'],
  ['follow', undefined],
  ['like', 'p1'],
  ['share', 'p1'],
]
let next = 0
/** Stands in for the server pushing something new. */
export function arrive() {
  const [kind, postId] = arriving[next % arriving.length]
  const actor = names[(next * 5 + 9) % names.length]
  next++
  state = { ...state, events: [...state.events, event(kind, actor, 0, postId)] }
}
