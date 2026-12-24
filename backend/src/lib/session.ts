import { createHash, randomBytes } from 'node:crypto'
import type { CookieOptions, Request, Response } from 'express'
import { env } from '../config/env.js'
import { redis } from './redis.js'

const COOKIE = 'sid'
const TTL_SECONDS = 7 * 24 * 60 * 60

// Only a hash of the token is stored, so a copy of Redis cannot be used to sign in.
export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex')
const sessionKey = (id: string) => `session:${id}`
const userKey = (userId: string) => `user-sessions:${userId}`

const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
}

function readToken(req: Request) {
  const match = req.headers.cookie?.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([A-Za-z0-9_-]+)`))
  return match?.[1]
}

export async function createSession(res: Response, userId: string) {
  const token = randomBytes(32).toString('base64url')
  const id = sha256(token)
  await redis.set(sessionKey(id), userId, 'EX', TTL_SECONDS)
  await redis.sadd(userKey(userId), id)
  await redis.expire(userKey(userId), TTL_SECONDS)
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: TTL_SECONDS * 1000 })
}

export async function readSession(req: Request) {
  const token = readToken(req)
  return token ? redis.get(sessionKey(sha256(token))) : null
}

export async function endSession(req: Request, res: Response) {
  const token = readToken(req)
  if (token) {
    const id = sha256(token)
    const userId = await redis.get(sessionKey(id))
    await redis.del(sessionKey(id))
    if (userId) await redis.srem(userKey(userId), id)
  }
  res.clearCookie(COOKIE, cookieOptions)
}

export async function endAllSessions(userId: string) {
  const ids = await redis.smembers(userKey(userId))
  await redis.del(userKey(userId), ...ids.map(sessionKey))
}
