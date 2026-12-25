import { describe, expect, it } from 'vitest'
import type { NotificationEvent } from '@/types/notification'
import { groupNotifications } from './groupNotifications'

const now = Date.parse('2026-12-25T12:00:00Z')
const event = (actor: string, hoursAgo: number, changes: Partial<NotificationEvent> = {}): NotificationEvent => ({
  id: actor + hoursAgo,
  kind: 'like',
  actor,
  postId: 'p1',
  createdAt: new Date(now - hoursAgo * 3_600_000).toISOString(),
  ...changes,
})

describe('groupNotifications', () => {
  it('puts many likes on one post into one line, latest people first', () => {
    const events = [event('A', 3), event('B', 1), event('C', 5), event('D', 6), event('B', 7)]
    const [group, ...rest] = groupNotifications(events, {}, now)

    expect(rest).toHaveLength(0)
    expect(group.names).toEqual(['B', 'A'])
    expect(group.others).toBe(2)
  })

  it('keeps different posts and kinds apart', () => {
    const events = [event('A', 1), event('A', 2, { postId: 'p2' }), event('A', 3, { kind: 'comment' })]
    expect(groupNotifications(events, {}, now)).toHaveLength(3)
  })

  it('drops anything older than a week', () => {
    expect(groupNotifications([event('A', 24 * 8)], {}, now)).toEqual([])
  })

  it('becomes unread again when something new happens after it was read', () => {
    const readAt = { 'like:p1': new Date(now - 2 * 3_600_000).toISOString() }
    expect(groupNotifications([event('A', 3)], readAt, now)[0].unread).toBe(false)
    expect(groupNotifications([event('A', 3), event('B', 1)], readAt, now)[0].unread).toBe(true)
  })
})
