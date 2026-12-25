import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp } from '../../app.js'
import { createSession } from '../../lib/session.js'
import * as repository from './campus.repository.js'

const users = vi.hoisted(() => new Map<string, any>())
const redis = await vi.hoisted(async () => (await import('../../test/fakeRedis.js')).fakeRedis())

vi.mock('../../lib/redis.js', () => ({ redis }))
vi.mock('../../middleware/rateLimit.js', () => ({
  createRateLimit: () => (_req: unknown, _res: unknown, next: () => void) => next(),
}))
vi.mock('../users/users.repository.js', () => ({
  findAccount: async (where: { id: string }) => users.get(where.id) ?? null,
}))
vi.mock('./campus.repository.js')

const app = createApp()
const id = (n: number) => `00000000-0000-7000-8000-00000000000${n}`
const [student, moderator, general, campus, asked] = [1, 2, 3, 4, 5].map(id)

async function signIn(userId: string) {
  let cookie = ''
  await createSession({ cookie: (name: string, value: string) => (cookie = `${name}=${value}`) } as never, userId)
  return cookie
}

const call = (method: 'get' | 'post' | 'put', path: string, cookie = '', body?: object) =>
  request(app)[method](`/api/v1${path}`).set('x-requested-with', 'nioface').set('cookie', cookie).send(body)

const ask = async (userId: string) => call('post', `/campuses/${campus}/verification`, await signIn(userId))
const decide = async (userId: string, approve: unknown) => call('put', `/admin/verifications/${asked}`, await signIn(userId), { approve })

describe('campus verification', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    redis.store.clear()
    users.clear()
    users.set(student, { id: student, role: 'USER', accountType: 'STUDENT', campusVerifiedAt: null })
    users.set(moderator, { id: moderator, role: 'MODERATOR', accountType: 'STUDENT', campusVerifiedAt: null })
    users.set(general, { id: general, role: 'USER', accountType: 'GENERAL', campusVerifiedAt: null })
    vi.mocked(repository.findCampus).mockResolvedValue({ id: campus })
    vi.mocked(repository.findRequest).mockResolvedValue({ userId: student, name: 'করিমা' })
    vi.mocked(repository.createRequest).mockResolvedValue(true)
    vi.mocked(repository.decide).mockResolvedValue(true)
  })

  it('takes a request from a student', async () => {
    expect((await ask(student)).status).toBe(201)
    expect(repository.createRequest).toHaveBeenCalledWith(student, campus)
  })

  it('refuses the signed-out, non-students, the verified, a second request and an unknown campus', async () => {
    await call('post', `/campuses/${campus}/verification`).expect(401)
    expect((await ask(general)).body.code).toBe('not_student')

    vi.mocked(repository.createRequest).mockResolvedValue(false)
    expect((await ask(student)).body.code).toBe('already_pending')

    users.get(student).campusVerifiedAt = new Date()
    expect((await ask(student)).body.code).toBe('already_verified')

    users.get(student).campusVerifiedAt = null
    vi.mocked(repository.findCampus).mockResolvedValue(null)
    expect((await ask(student)).status).toBe(404)
  })

  it('shows the queue to staff only', async () => {
    vi.mocked(repository.findPending).mockResolvedValue([
      { id: asked, user: { name: 'করিমা', email: 'k@du.ac.bd' }, campus: { name: 'ঢাকা বিশ্ববিদ্যালয়' } },
    ])
    await call('get', '/admin/verifications', await signIn(student)).expect(403)

    const { body } = await call('get', '/admin/verifications', await signIn(moderator)).expect(200)

    expect(body).toEqual({ items: [{ id: asked, name: 'করিমা', email: 'k@du.ac.bd', university: 'ঢাকা বিশ্ববিদ্যালয়' }], nextCursor: null })
  })

  it('records an approval', async () => {
    expect((await decide(moderator, true)).status).toBe(204)
    expect(repository.decide).toHaveBeenCalledWith(asked, true, { actorId: moderator, action: 'verified', note: 'করিমা' })
  })

  it('refuses a second decision, one on oneself, a missing request and a bad body', async () => {
    expect((await decide(student, true)).status).toBe(403)
    expect((await decide(moderator, 'yes')).status).toBe(400)

    vi.mocked(repository.decide).mockResolvedValue(false)
    expect((await decide(moderator, false)).status).toBe(409)

    vi.mocked(repository.findRequest).mockResolvedValue({ userId: moderator, name: 'me' })
    expect((await decide(moderator, true)).status).toBe(403)

    vi.mocked(repository.findRequest).mockResolvedValue(null)
    expect((await decide(moderator, true)).status).toBe(404)
  })
})
