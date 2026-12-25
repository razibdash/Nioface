import { beforeEach, describe, expect, it, vi } from 'vitest'
import { redis } from '../../lib/redis.js'
import * as posts from '../posts/index.js'
import { cached, cacheKey } from './search.cache.js'
import * as repository from './search.repository.js'
import { searchSchema } from './search.schema.js'
import { search } from './search.service.js'

vi.mock('./search.repository.js')
vi.mock('../posts/index.js', () => ({ presentByIds: vi.fn(async (ids: string[]) => ids.map((id) => ({ id }))) }))
vi.mock('../../lib/redis.js', () => {
  const store = new Map<string, string>()
  const redis = {
    store,
    get: vi.fn(async (key: string) => store.get(key) ?? null),
    set: vi.fn(async (key: string, value: string) => (store.has(key) ? null : (store.set(key, value), 'OK'))),
    multi: () => {
      const chain = {
        set: (key: string, value: string) => (store.set(key, value), chain),
        del: (key: string) => (store.delete(key), chain),
        exec: async () => [],
      }
      return chain
    },
  }
  return { redis }
})

const store = (redis as unknown as { store: Map<string, string> }).store
const ids = Array.from({ length: 25 }, (_, i) => `p${i}`)

beforeEach(() => {
  vi.clearAllMocks()
  store.clear()
  vi.mocked(repository.prepare).mockResolvedValue({ fold: 'করিমা', skeleton: 'krm' })
  vi.mocked(repository.findPeople).mockResolvedValue([{ id: 'u', name: 'করিমা', accountType: 'STUDENT', verified: true }])
  vi.mocked(repository.findPostIds).mockResolvedValue(ids)
})

describe('search', () => {
  it('asks the database once, then answers from the cache for other spellings too', async () => {
    await search('me', 'করিমা', 'all', 0)
    const second = await search('me', '  করীমা'.trim(), 'all', 0)

    expect(second.people).toHaveLength(1)
    expect(repository.findPeople).toHaveBeenCalledTimes(1)
    expect(repository.findPostIds).toHaveBeenCalledTimes(1)
    expect(repository.prepare).toHaveBeenCalledTimes(1)
  })

  it('pages through the matching posts', async () => {
    const first = await search('me', 'করিমা', 'posts', 0)
    const last = await search('me', 'করিমা', 'posts', 20)

    expect([first.posts.length, first.nextOffset]).toEqual([10, 10])
    expect([last.posts.length, last.nextOffset]).toEqual([5, null])
    expect(posts.presentByIds).toHaveBeenLastCalledWith(ids.slice(20), 'me')
    expect(repository.findPeople).not.toHaveBeenCalled()
  })

  it('remembers that nothing was found', async () => {
    const find = vi.fn(async () => [])
    await cached('k', find)
    await cached('k', find)
    expect(find).toHaveBeenCalledTimes(1)
  })

  it('still searches when Redis is down', async () => {
    vi.mocked(redis.get).mockRejectedValueOnce(new Error('down'))
    expect(await cached('k', async () => ['a'])).toEqual(['a'])
  })

  it('makes one of many waiting callers run the query', async () => {
    const find = vi.fn(async () => ['a'])
    const results = await Promise.all([cached('same', find), cached('same', find), cached('same', find)])
    expect(results).toEqual([['a'], ['a'], ['a']])
    expect(find).toHaveBeenCalledTimes(1)
  })

  it('refuses a query that is too short', () => {
    expect(searchSchema.safeParse({ q: ' a ' }).success).toBe(false)
    expect(cacheKey('posts', 'Karima   Akter')).toBe(cacheKey('posts', 'karima akter'))
  })
})
