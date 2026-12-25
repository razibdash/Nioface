import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp } from '../../app.js'
import { createSession } from '../../lib/session.js'
import * as repository from './admin.repository.js'

const users = vi.hoisted(() => new Map<string, any>())
const redis = await vi.hoisted(async () => (await import('../../test/fakeRedis.js')).fakeRedis())

vi.mock('../../lib/redis.js', () => ({ redis }))
vi.mock('../../middleware/rateLimit.js', () => ({
  createRateLimit: () => (_req: unknown, _res: unknown, next: () => void) => next(),
}))
vi.mock('../users/users.repository.js', () => ({
  findAccount: async (where: { id: string }) => users.get(where.id) ?? null,
}))
vi.mock('./admin.repository.js')

const app = createApp()
const id = (n: number) => `00000000-0000-7000-8000-00000000000${n}`
const [member, moderator, admin, otherAdmin, boss] = [1, 2, 3, 4, 5].map(id)
const roles = [['USER', member], ['MODERATOR', moderator], ['ADMIN', admin], ['ADMIN', otherAdmin], ['SUPER_ADMIN', boss]]

async function signIn(userId: string) {
  let cookie = ''
  await createSession({ cookie: (name: string, value: string) => (cookie = `${name}=${value}`) } as never, userId)
  return cookie
}

const call = (method: 'get' | 'put' | 'delete', path: string, cookie = '', body?: object) =>
  request(app)[method](`/api/v1/admin${path}`).set('x-requested-with', 'nioface').set('cookie', cookie).send(body)

describe('admin', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    redis.store.clear()
    users.clear()
    for (const [role, userId] of roles) users.set(userId, { id: userId, name: `n${userId.at(-1)}`, role })
    vi.mocked(repository.findMember).mockImplementation(async (userId) => users.get(userId) ?? null)
  })

  it('is closed to the signed-out and to ordinary members', async () => {
    await call('get', '/members').expect(401)
    await call('get', '/members', await signIn(member)).expect(403)
    await call('get', '/members', await signIn(moderator)).expect(403)
    await call('get', '/audit', await signIn(moderator)).expect(403)
  })

  it('shows the numbers to the super admin only, with every day of the month', async () => {
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' }).format(new Date())
    vi.mocked(repository.countTotals).mockResolvedValue({ users: 5 } as never)
    vi.mocked(repository.countAccountTypes).mockResolvedValue([{ type: 'STUDENT', count: 5 }])
    vi.mocked(repository.countByCampus).mockResolvedValue([{ name: 'বুয়েট', students: 2 }])
    vi.mocked(repository.countByDay).mockResolvedValue([{ date: today, kind: 'users', count: 3 }])
    await call('get', '/stats', await signIn(admin)).expect(403)

    const cookie = await signIn(boss)
    const { body } = await call('get', '/stats', cookie).expect(200)

    expect(body.totals.users).toBe(5)
    expect(body.days).toHaveLength(30)
    expect(body.days.at(-1)).toEqual({ date: today, users: 3, posts: 0, comments: 0, likes: 0 })
    expect(body.days[0]).toMatchObject({ users: 0 })

    // Counting is expensive, so the answer is kept for a while.
    await call('get', '/stats', cookie).expect(200)
    expect(repository.countTotals).toHaveBeenCalledTimes(1)
  })

  it('lists members with a cursor', async () => {
    const row = (userId: string) => ({ id: userId, name: 'n', email: 'e@x.com', role: 'USER' as const, bannedAt: null })
    vi.mocked(repository.findMembers).mockResolvedValue([row(id(2)), row(id(1))])

    const { body } = await call('get', '/members?limit=1&q=rah', await signIn(admin)).expect(200)

    expect(body).toEqual({ items: [{ id: id(2), name: 'n', email: 'e@x.com', role: 'USER', banned: false }], nextCursor: id(2) })
    expect(repository.findMembers).toHaveBeenCalledWith(2, 'rah', undefined)
  })

  it('bans a member, records it and signs them out', async () => {
    const theirs = await signIn(member)
    await call('put', `/members/${member}/ban`, await signIn(admin)).expect(204)

    expect(repository.setBanned).toHaveBeenCalledWith(member, true, { actorId: admin, action: 'banned', note: 'n1' })
    expect((await request(app).get('/api/v1/users').set('cookie', theirs)).status).toBe(401)
  })

  it('writes nothing when nothing would change', async () => {
    await call('delete', `/members/${member}/ban`, await signIn(admin)).expect(204)
    expect(repository.setBanned).not.toHaveBeenCalled()
  })

  it('refuses action on an equal, a higher rank and on oneself', async () => {
    const cookie = await signIn(admin)
    for (const target of [otherAdmin, boss, admin]) await call('put', `/members/${target}/ban`, cookie).expect(403)
    await call('put', `/members/${id(9)}/ban`, cookie).expect(404)
    expect(repository.setBanned).not.toHaveBeenCalled()
  })

  it('lets only the super admin change roles, effective at once', async () => {
    const theirs = await signIn(admin)
    await call('put', `/members/${member}/role`, theirs, { role: 'MODERATOR' }).expect(403)

    await call('put', `/members/${admin}/role`, await signIn(boss), { role: 'USER' }).expect(204)
    expect(repository.setRole).toHaveBeenCalledWith(admin, 'USER', { actorId: boss, action: 'role_changed', note: 'n3: ADMIN → USER' })

    users.get(admin).role = 'USER'
    await call('get', '/members', theirs).expect(403)
  })

  it('refuses a role that does not exist and a change to oneself', async () => {
    const cookie = await signIn(boss)
    await call('put', `/members/${member}/role`, cookie, { role: 'KING' }).expect(400)
    await call('put', `/members/${boss}/role`, cookie, { role: 'USER' }).expect(403)
  })
})
