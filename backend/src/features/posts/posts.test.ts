import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as likes from '../likes/likes.repository.js'
import { counts, flushCounts, like, unlike } from '../likes/likes.service.js'
import * as repository from './posts.repository.js'
import { feed, getOne, remove } from './posts.service.js'

vi.mock('./posts.repository.js')
vi.mock('../likes/likes.repository.js')

const row = (id: string, authorId = 'me') => ({
  id,
  body: id,
  likeCount: 3,
  commentCount: 0,
  createdAt: new Date(0),
  author: { id: authorId, name: 'n', accountType: 'STUDENT' as const, campusVerifiedAt: null },
})

beforeEach(() => {
  vi.resetAllMocks()
  vi.mocked(likes.likedBy).mockResolvedValue(new Set(['b']))
  vi.mocked(likes.readCached).mockResolvedValue(['9', null])
})

describe('feed', () => {
  it('returns a page, a cursor, cached counts and what I liked', async () => {
    vi.mocked(repository.findPage).mockResolvedValue([row('c'), row('b', 'other'), row('a')])
    const page = await feed('me', 2)

    expect(page.nextCursor).toBe('b')
    expect(page.items.map((p) => [p.id, p.likes, p.liked, p.mine])).toEqual([
      ['c', 9, false, true],
      ['b', 3, true, false],
    ])
    expect(likes.likedBy).toHaveBeenCalledTimes(1)
  })

  it('asks the database for verified students only on the campus feed', async () => {
    vi.mocked(repository.findPage).mockResolvedValue([])
    await feed('me', 2, undefined, undefined, true)
    expect(repository.findPage).toHaveBeenCalledWith(3, undefined, undefined, true)
  })

  it('gives one post, and 404 once it is gone', async () => {
    vi.mocked(repository.findByIds).mockResolvedValueOnce([row('a')]).mockResolvedValueOnce([])
    expect(await getOne('a', 'me')).toMatchObject({ id: 'a', mine: true })
    await expect(getOne('a', 'me')).rejects.toMatchObject({ status: 404 })
  })

  it('does not delete another person\'s post', async () => {
    vi.mocked(repository.markDeleted).mockResolvedValue(false)
    await expect(remove('a', 'me')).rejects.toMatchObject({ status: 404 })
  })
})

describe('likes', () => {
  it('counts a like once however often it is sent', async () => {
    vi.mocked(likes.insert).mockResolvedValueOnce(true).mockResolvedValueOnce(false)
    await like('p', 'me')
    await like('p', 'me')
    await unlike('p', 'me')
    expect(likes.bumpCached).toHaveBeenCalledTimes(1)
  })

  it('still answers from the database when Redis is down', async () => {
    vi.mocked(likes.readCached).mockRejectedValue(new Error('down'))
    expect((await counts([row('a')])).get('a')).toBe(3)
  })

  it('keeps posts marked when storing their counts fails', async () => {
    vi.mocked(likes.takeDirty).mockResolvedValue(['a'])
    vi.mocked(likes.storeCounts).mockRejectedValue(new Error('down') as never)
    await expect(flushCounts()).rejects.toThrow()
    expect(likes.markDirty).toHaveBeenCalledWith(['a'])
  })
})
