import { redis } from '../../lib/redis.js'

const TTL = 60
// Nothing found is remembered too, for less long, so a new post shows up soon.
const EMPTY_TTL = 30
const WAIT_MS = 50
const WAITS = 10

/** Spellings that give the same results share one cache entry. */
export const cacheKey = (kind: string, query: string) =>
  `search:v1:${kind}:${query.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').replace(/ী/g, 'ি').replace(/ূ/g, 'ু')}`

/**
 * Answers from Redis, or runs `find` and remembers its answer.
 * When many ask for the same new thing at once, one runs it and the others wait for that.
 * Without Redis every call simply runs `find`.
 */
export async function cached<T>(key: string, find: () => Promise<T[]>): Promise<T[]> {
  const lock = `${key}:lock`
  try {
    for (let tries = 0; ; tries++) {
      const hit = await redis.get(key)
      if (hit) return JSON.parse(hit) as T[]
      if (tries === WAITS || (await redis.set(lock, '1', 'PX', WAIT_MS * WAITS, 'NX'))) break
      await new Promise((resolve) => setTimeout(resolve, WAIT_MS))
    }
  } catch {
    return find()
  }

  const found = await find()
  await redis
    .multi()
    .set(key, JSON.stringify(found), 'EX', found.length ? TTL : EMPTY_TTL)
    .del(lock)
    .exec()
    .catch(() => {})
  return found
}
