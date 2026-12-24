import { prisma } from '../../lib/prisma.js'

// Only public fields. Email stays private.
const publicFields = { id: true, name: true, createdAt: true } as const

export function findById(id: string) {
  return prisma.user.findUnique({ where: { id }, select: publicFields })
}

// UUIDv7 ids grow with time, so ordering by id is ordering by sign-up.
export function findPage(limit: number, cursor?: string) {
  return prisma.user.findMany({
    where: cursor ? { id: { lt: cursor } } : undefined,
    orderBy: { id: 'desc' },
    take: limit,
    select: publicFields,
  })
}
