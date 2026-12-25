import { prisma } from '../../lib/prisma.js'
import { redis } from '../../lib/redis.js'

const postFields = {
  id: true,
  body: true,
  likeCount: true,
  commentCount: true,
  createdAt: true,
  author: { select: { id: true, name: true, accountType: true, campusVerifiedAt: true } },
} as const

// The cursor uses the primary key, so page 1000 costs the same as page 1.
export function findPage(limit: number, cursor?: string, authorId?: string, campus?: boolean) {
  return prisma.post.findMany({
    where: {
      deletedAt: null,
      authorId,
      id: cursor ? { lt: cursor } : undefined,
      author: campus ? { campusVerifiedAt: { not: null } } : undefined,
    },
    orderBy: { id: 'desc' },
    take: limit,
    select: postFields,
  })
}

export function findByIds(ids: string[]) {
  return prisma.post.findMany({ where: { id: { in: ids }, deletedAt: null }, select: postFields })
}

export function findCounts(ids: string[]) {
  return prisma.post.findMany({
    where: { id: { in: ids }, deletedAt: null },
    select: { id: true, likeCount: true, commentCount: true },
  })
}

export function findById(id: string) {
  return prisma.post.findFirst({ where: { id, deletedAt: null }, select: postFields })
}

export function create(authorId: string, body: string) {
  return prisma.post.create({ data: { authorId, body }, select: postFields })
}

/** Deletes only the author's own post. The row is kept for reports. */
export async function markDeleted(id: string, authorId: string) {
  const { count } = await prisma.post.updateMany({ where: { id, authorId, deletedAt: null }, data: { deletedAt: new Date() } })
  return count === 1
}

export async function totals(authorId: string) {
  const result = await prisma.post.aggregate({
    where: { authorId, deletedAt: null },
    _count: true,
    _sum: { likeCount: true, commentCount: true },
  })
  return { posts: result._count, likes: result._sum.likeCount ?? 0, comments: result._sum.commentCount ?? 0 }
}

// Remembers for a day which post a request made, so a repeated send does not post twice.
const onceKey = (userId: string, key: string) => `post-once:${userId}:${key}`

export async function claimOnce(userId: string, key: string) {
  return (await redis.set(onceKey(userId, key), 'pending', 'EX', 86_400, 'NX')) === 'OK'
}

export async function rememberOnce(userId: string, key: string, postId: string) {
  await redis.set(onceKey(userId, key), postId, 'EX', 86_400)
}

export function readOnce(userId: string, key: string) {
  return redis.get(onceKey(userId, key))
}

export async function forgetOnce(userId: string, key: string) {
  await redis.del(onceKey(userId, key))
}
