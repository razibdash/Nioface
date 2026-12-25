import { Prisma } from '../../generated/prisma/client.js'
import { prisma } from '../../lib/prisma.js'
import { record } from '../audit/index.js'

export function findAll() {
  return prisma.campus.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } })
}

export function findCampus(id: string) {
  return prisma.campus.findUnique({ where: { id }, select: { id: true } })
}

/** False when the person already has a request waiting. The database index decides, so two at once cannot both pass. */
export async function createRequest(userId: string, campusId: string) {
  try {
    await prisma.campusVerification.create({ data: { userId, campusId }, select: { id: true } })
    return true
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return false
    throw error
  }
}

// Oldest first: the longest wait is answered first.
export function findPending(limit: number, cursor?: string) {
  return prisma.campusVerification.findMany({
    where: { status: 'PENDING', ...(cursor && { id: { gt: cursor } }) },
    orderBy: { id: 'asc' },
    take: limit,
    select: { id: true, user: { select: { name: true, email: true } }, campus: { select: { name: true } } },
  })
}

export async function findRequest(id: string) {
  const request = await prisma.campusVerification.findUnique({ where: { id }, select: { userId: true, user: { select: { name: true } } } })
  return request && { userId: request.userId, name: request.user.name }
}

/** False when someone else decided it first. */
export function decide(id: string, approve: boolean, entry: { actorId: string; action: string; note: string }) {
  return prisma.$transaction(async (tx) => {
    const now = new Date()
    const { count } = await tx.campusVerification.updateMany({
      where: { id, status: 'PENDING' },
      data: { status: approve ? 'APPROVED' : 'REFUSED', reviewedById: entry.actorId, reviewedAt: now },
    })
    if (count === 0) return false

    const { userId } = await tx.campusVerification.findUniqueOrThrow({ where: { id }, select: { userId: true } })
    if (approve) await tx.user.update({ where: { id: userId }, data: { campusVerifiedAt: now }, select: { id: true } })
    await record(tx, { ...entry, targetType: 'USER', targetId: userId })
    return true
  })
}
