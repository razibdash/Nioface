import { Prisma } from '../../generated/prisma/client.js'
import { prisma } from '../../lib/prisma.js'
import { redis } from '../../lib/redis.js'
import { addEvent, TOPICS } from '../events/index.js'

// Cached counts expire, so a wrong one cannot live long.
const TTL_SECONDS = 60
const countKey = (postId: string) => `likes:${postId}`
/** Posts whose stored count is behind the likes table. */
const DIRTY = 'likes:dirty'

// Changes a count only if it is cached. Creating it here would start from zero.
const BUMP = `if redis.call('exists', KEYS[1]) == 1 then redis.call('incrby', KEYS[1], ARGV[1]) end`

/** True when this is a new like. The primary key makes a repeat do nothing. */
export function insert(postId: string, userId: string) {
  return prisma.$transaction(async (tx) => {
    const { count } = await tx.like.createMany({ data: { postId, userId }, skipDuplicates: true })
    if (count === 0) return false

    const { authorId } = await tx.post.findUniqueOrThrow({ where: { id: postId }, select: { authorId: true } })
    // Nobody is told about their own like. Keyed by the person told, so their events stay in order.
    if (authorId !== userId) {
      await addEvent(tx, { topic: TOPICS.social, key: authorId, type: 'post.liked', actorId: userId, data: { postId, ownerId: authorId } })
    }
    return true
  })
}

export async function remove(postId: string, userId: string) {
  const { count } = await prisma.like.deleteMany({ where: { postId, userId } })
  return count === 1
}

export async function likedBy(userId: string, postIds: string[]) {
  const rows = await prisma.like.findMany({ where: { userId, postId: { in: postIds } }, select: { postId: true } })
  return new Set(rows.map((row) => row.postId))
}

export async function bumpCached(postId: string, by: 1 | -1) {
  await redis.eval(BUMP, 1, countKey(postId), by)
  await redis.sadd(DIRTY, postId)
}

export function readCached(postIds: string[]) {
  return redis.mget(postIds.map(countKey))
}

/** Keeps a newer value if another request cached one first. */
export async function cacheIfMissing(postId: string, count: number) {
  await redis.set(countKey(postId), count, 'EX', TTL_SECONDS, 'NX')
}

export async function cache(postId: string, count: number) {
  await redis.set(countKey(postId), count, 'EX', TTL_SECONDS)
}

export function takeDirty(limit: number) {
  return redis.spop(DIRTY, limit)
}

export async function markDirty(postIds: string[]) {
  await redis.sadd(DIRTY, ...postIds)
}

/** Counts the likes of many posts in one statement. */
export function storeCounts(postIds: string[]) {
  return prisma.$queryRaw<{ id: string; likes: number }[]>`
    UPDATE posts
    SET like_count = (SELECT count(*) FROM likes WHERE likes.post_id = posts.id)
    WHERE id = ANY(ARRAY[${Prisma.join(postIds)}]::uuid[])
    RETURNING id, like_count AS likes`
}
