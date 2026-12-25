import type { NotificationEvent, NotificationGroup } from '@/types/notification'

/** Older than this is never shown. */
export const KEEP_DAYS = 7
/** Lines in the list at most. */
const LIMIT = 30

export const isToday = (date: string, now = Date.now()) => new Date(date).toDateString() === new Date(now).toDateString()

/**
 * Turns single events into the lines people read: "A, B and 12 others liked your post".
 * `readAt` says when each line was last opened; anything newer than that makes it unread again.
 */
export function groupNotifications(events: NotificationEvent[], readAt: Record<string, string>, now = Date.now()) {
  const oldest = new Date(now - KEEP_DAYS * 86_400_000).toISOString()
  const groups = new Map<string, NotificationEvent[]>()

  for (const event of events) {
    if (event.createdAt < oldest) continue
    const key = `${event.kind}:${event.postId ?? ''}`
    groups.set(key, [...(groups.get(key) ?? []), event])
  }

  return [...groups]
    .map(([id, list]): NotificationGroup => {
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      // Someone who did it twice is still one person.
      const people = [...new Set(list.map((event) => event.actor))]
      // Three names read worse than two names and a count.
      const names = people.slice(0, 2)
      return {
        id,
        kind: list[0].kind,
        names,
        others: people.length - names.length,
        postText: list[0].postText,
        createdAt: list[0].createdAt,
        unread: !readAt[id] || list[0].createdAt > readAt[id],
      }
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, LIMIT)
}
