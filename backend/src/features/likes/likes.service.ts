import { logger } from '../../lib/logger.js'
import * as repository from './likes.repository.js'

const FLUSH_EVERY_MS = 5000
const FLUSH_BATCH = 500

export async function like(postId: string, userId: string) {
  if (await repository.insert(postId, userId)) await repository.bumpCached(postId, 1)
}

export async function unlike(postId: string, userId: string) {
  if (await repository.remove(postId, userId)) await repository.bumpCached(postId, -1)
}

export const likedBy = repository.likedBy

/** Like counts from Redis. `stored` is what the database has, used and cached on a miss. */
export async function counts(stored: { id: string; likeCount: number }[]) {
  if (stored.length === 0) return new Map<string, number>()
  try {
    const cached = await repository.readCached(stored.map((post) => post.id))
    return new Map(
      await Promise.all(
        stored.map(async (post, i) => {
          if (cached[i] !== null) return [post.id, Number(cached[i])] as const
          await repository.cacheIfMissing(post.id, post.likeCount)
          return [post.id, post.likeCount] as const
        }),
      ),
    )
  } catch (error) {
    // The feed still works without Redis, a few seconds behind.
    logger.warn({ error }, 'like cache unavailable')
    return new Map(stored.map((post) => [post.id, post.likeCount]))
  }
}

/** Writes pending counts to the database. Safe to run in several processes at once. */
export async function flushCounts() {
  const postIds = await repository.takeDirty(FLUSH_BATCH)
  if (postIds.length === 0) return
  try {
    for (const row of await repository.storeCounts(postIds)) await repository.cache(row.id, row.likes)
  } catch (error) {
    await repository.markDirty(postIds)
    throw error
  }
}

export function startCountFlusher() {
  const timer = setInterval(() => {
    flushCounts().catch((error) => logger.error({ error }, 'could not store like counts'))
  }, FLUSH_EVERY_MS)
  return () => clearInterval(timer)
}
