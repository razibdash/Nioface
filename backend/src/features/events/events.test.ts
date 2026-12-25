import { beforeEach, describe, expect, it, vi } from 'vitest'
import { handleMessage } from './consume.service.js'
import * as processed from './processed.repository.js'
import { relayOnce } from './relay.service.js'
import * as outbox from './outbox.repository.js'

vi.mock('./outbox.repository.js')
vi.mock('./processed.repository.js')

const id = '00000000-0000-7000-8000-000000000001'
const row = { id, topic: 'nio.social', key: 'owner', type: 'post.liked', payload: { actorId: id, data: { postId: 'p' } }, createdAt: new Date(0) }
const event = { id, type: 'post.liked', version: 1, at: '1970-01-01T00:00:00.000Z', actorId: id, data: { postId: 'p' } }

describe('relay', () => {
  beforeEach(() => vi.resetAllMocks())

  it('sends waiting events to their topic, keyed so that they stay in order', async () => {
    const send = vi.fn()
    vi.mocked(outbox.sendWaiting).mockImplementation(async (_limit, publish) => {
      await publish([row])
      return 1
    })

    expect(await relayOnce(send)).toBe(1)

    expect(send).toHaveBeenCalledWith('nio.social', [{ key: 'owner', value: JSON.stringify(event) }])
  })
})

describe('consumer', () => {
  const work = vi.fn()
  const deadLetter = vi.fn()
  const consumer = { name: 'test', topics: ['nio.social'], handle: work }
  const deliver = (value: string) => handleMessage(consumer, 'nio.social', value, deadLetter, 0)

  beforeEach(() => {
    vi.resetAllMocks()
    // Like the database: a failed piece of work leaves no mark behind.
    const done = new Set<string>()
    vi.mocked(processed.once).mockImplementation(async (name, eventId, run) => {
      if (done.has(name + eventId)) return
      await run({} as never)
      done.add(name + eventId)
    })
  })

  it('does the work once, however often the event arrives', async () => {
    await deliver(JSON.stringify(event))
    await deliver(JSON.stringify(event))
    expect(work).toHaveBeenCalledTimes(1)
  })

  it('tries again after a failure', async () => {
    work.mockRejectedValueOnce(new Error('database away'))
    await deliver(JSON.stringify(event))
    expect(work).toHaveBeenCalledTimes(2)
    expect(deadLetter).not.toHaveBeenCalled()
  })

  it('puts an event aside after five failures, so the ones behind it are not stuck', async () => {
    work.mockRejectedValue(new Error('bug'))
    await deliver(JSON.stringify(event))
    expect(work).toHaveBeenCalledTimes(5)
    expect(deadLetter).toHaveBeenCalledWith('nio.social.dlq', JSON.stringify(event))
  })

  it('puts an unreadable message aside at once', async () => {
    await deliver('not json')
    await deliver('{"id":1}')
    expect(work).not.toHaveBeenCalled()
    expect(deadLetter).toHaveBeenCalledTimes(2)
  })
})
