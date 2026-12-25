import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp } from '../../app.js'
import { sendMail } from '../../lib/mailer.js'
import { isAdult } from './auth.schema.js'

// Stand-ins for Redis, the database, mail and rate limiting.
const fake = vi.hoisted(() => {
  const store = new Map<string, any>()
  const users = new Map<string, any>()
  const redis = {
    async get(key: string) { return store.get(key) ?? null },
    async set(key: string, value: string) { store.set(key, value) },
    async del(...keys: string[]) { return keys.filter((key) => store.delete(key)).length },
    async expire() {},
    async incr(key: string) { const n = Number(store.get(key) ?? 0) + 1; store.set(key, String(n)); return n },
    async hset(key: string, fields: object) { store.set(key, { ...store.get(key), ...fields }) },
    async hgetall(key: string) { return { ...store.get(key) } },
    async hincrby(key: string, field: string, by: number) {
      const hash = store.get(key) ?? {}
      hash[field] = Number(hash[field] ?? 0) + by
      store.set(key, hash)
      return hash[field]
    },
    async sadd(key: string, value: string) { store.set(key, (store.get(key) ?? new Set()).add(value)) },
    async srem(key: string, value: string) { store.get(key)?.delete(value) },
    async smembers(key: string) { return [...(store.get(key) ?? [])] },
  }
  return { store, users, redis }
})

vi.mock('../../lib/redis.js', () => ({ redis: fake.redis }))
vi.mock('../../lib/mailer.js', () => ({ sendMail: vi.fn() }))
vi.mock('../../middleware/rateLimit.js', () => ({
  createRateLimit: () => (_req: unknown, _res: unknown, next: () => void) => next(),
}))
vi.mock('../users/users.repository.js', () => ({
  findAccount: async (where: { id?: string; email?: string }) =>
    [...fake.users.values()].find((u) => u.id === where.id || u.email === where.email) ?? null,
  createAccount: async (data: any) => {
    const user = { id: `u${fake.users.size + 1}`, createdAt: new Date(0), role: 'USER', bannedAt: null, ...data }
    fake.users.set(user.id, user)
    return user
  },
  updatePassword: async (id: string, passwordHash: string) => {
    fake.users.get(id).passwordHash = passwordHash
  },
}))

const app = createApp()
const person = { name: 'Rahim', email: 'rahim@du.ac.bd', password: 'a long secret', birthDate: '2000-05-01', accountType: 'STUDENT' }

const post = (path: string, body?: object, cookie = '') =>
  request(app).post(`/api/v1/auth${path}`).set('x-requested-with', 'nioface').set('cookie', cookie).send(body)
const me = (cookie: string) => request(app).get('/api/v1/auth/me').set('cookie', cookie)
const lastText = () => vi.mocked(sendMail).mock.lastCall![2]
const lastCode = () => lastText().match(/\d{6}/)![0]

async function register() {
  await post('/signup', person).expect(202)
  const response = await post('/verify', { email: person.email, password: person.password, code: lastCode() }).expect(201)
  return response.headers['set-cookie'][0]
}

describe('auth', () => {
  beforeEach(() => {
    fake.store.clear()
    fake.users.clear()
    vi.mocked(sendMail).mockClear()
  })

  it('signs up with a code and keeps the session in a locked-down cookie', async () => {
    const cookie = await register()

    expect(cookie).toContain('HttpOnly')
    expect(cookie).toContain('SameSite=Lax')
    const { body } = await me(cookie).expect(200)
    expect(body).toMatchObject({ email: person.email, campusVerified: true })
    expect(body).not.toHaveProperty('passwordHash')
    expect([...fake.users.values()][0].passwordHash).toMatch(/^argon2id\$/)
  })

  it('refuses a request without the anti-forgery header', async () => {
    await request(app).post('/api/v1/auth/login').send(person).expect(403)
  })

  it('refuses children and common passwords', async () => {
    const young = await post('/signup', { ...person, birthDate: '2015-01-01' }).expect(400)
    expect(young.body.code).toBe('underage')
    const weak = await post('/signup', { ...person, password: 'password123' }).expect(400)
    expect(weak.body.code).toBe('weak_password')
    expect(isAdult('2008-12-26', new Date('2026-12-25'))).toBe(false)
    expect(isAdult('2008-12-25', new Date('2026-12-25'))).toBe(true)
  })

  it('does not reveal that an email is taken', async () => {
    await register()
    await post('/signup', person).expect(202)
    expect(lastText()).not.toMatch(/\d{6}/)
  })

  it('stops guessing a code, and needs the same password as sign-up', async () => {
    await post('/signup', person).expect(202)
    const code = lastCode()
    await post('/verify', { email: person.email, password: 'someone else', code }).expect(400)
    for (let i = 0; i < 5; i++) await post('/verify', { email: person.email, password: person.password, code: '000000' === code ? '111111' : '000000' })
    await post('/verify', { email: person.email, password: person.password, code }).expect(400)
    expect(fake.users.size).toBe(0)
  })

  it('pauses sign-in after repeated wrong passwords', async () => {
    await register()
    for (let i = 0; i < 5; i++) await post('/login', { email: person.email, password: 'wrong' }).expect(401)
    await post('/login', person).expect(429)
  })

  it('ends the session on logout', async () => {
    const cookie = await register()
    await post('/logout', {}, cookie).expect(204)
    await me(cookie).expect(401)
  })

  it('signs out every device when the password is reset', async () => {
    const first = await register()
    const second = (await post('/login', person).expect(200)).headers['set-cookie'].at(-1)!

    await post('/forgot', { email: person.email }).expect(202)
    await post('/reset', { email: person.email, code: lastCode(), password: 'another secret' }).expect(204)

    await me(first).expect(401)
    await me(second).expect(401)
    await post('/login', { email: person.email, password: 'another secret' }).expect(200)
  })

  it('tells a new member their role', async () => {
    const cookie = await register()
    expect((await me(cookie).expect(200)).body.role).toBe('USER')
  })

  it('refuses a banned person, without revealing the ban to a wrong password', async () => {
    await register()
    ;[...fake.users.values()][0].bannedAt = new Date()

    expect((await post('/login', person).expect(403)).body.code).toBe('banned')
    await post('/login', { email: person.email, password: 'wrong' }).expect(401)
  })

  it('keeps the member list for members', async () => {
    await request(app).get('/api/v1/users').expect(401)
  })
})
