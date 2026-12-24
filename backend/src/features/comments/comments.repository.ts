import { prisma } from '../../lib/prisma.js'

const commentFields = {
  id: true,
  body: true,
  createdAt: true,
  author: { select: { id: true, name: true } },
} as const

export function findPage(postId: string, limit: number, cursor?: string) {
  return prisma.comment.findMany({
    where: { postId, id: cursor ? { lt: cursor } : undefined },
    orderBy: { id: 'desc' },
    take: limit,
    select: commentFields,
  })
}

export async function create(postId: string, authorId: string, body: string) {
  const [comment] = await prisma.$transaction([
    prisma.comment.create({ data: { postId, authorId, body }, select: commentFields }),
    prisma.post.update({ where: { id: postId }, data: { commentCount: { increment: 1 } }, select: { id: true } }),
  ])
  return comment
}
