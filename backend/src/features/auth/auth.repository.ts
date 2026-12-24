import { redis } from '../../lib/redis.js'

// Sign-ups waiting for their code, reset codes and failure counts. All of it expires.
export const CODE_TTL_SECONDS = 15 * 60

export async function savePending(key: string, fields: Record<string, string>) {
  await redis.del(key)
  await redis.hset(key, fields)
  await redis.expire(key, CODE_TTL_SECONDS)
}

export function readPending(key: string) {
  return redis.hgetall(key)
}

export function countAttempt(key: string) {
  return redis.hincrby(key, 'attempts', 1)
}

/** True for only one caller, so a code cannot be used twice. */
export async function consume(key: string) {
  return (await redis.del(key)) === 1
}

/** Adds one to a counter that empties itself after `seconds`. */
export async function increase(key: string, seconds: number) {
  const count = await redis.incr(key)
  if (count === 1) await redis.expire(key, seconds)
  return count
}

export async function readCount(key: string) {
  return Number(await redis.get(key))
}

export async function clear(key: string) {
  await redis.del(key)
}
