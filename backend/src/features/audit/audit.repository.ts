import type { Prisma } from '../../generated/prisma/client.js'
import { prisma } from '../../lib/prisma.js'

export type Entry = { actorId: string; action: string; targetType: string; targetId: string; note?: string }

/** Takes the transaction of the change being recorded, so neither happens without the other. */
export async function record(tx: Prisma.TransactionClient, entry: Entry) {
  await tx.auditLog.create({ data: entry })
}

export function findEntries(limit: number, cursor?: string) {
  return prisma.auditLog.findMany({
    where: cursor ? { id: { lt: cursor } } : undefined,
    orderBy: { id: 'desc' },
    take: limit,
    select: { id: true, action: true, targetType: true, targetId: true, note: true, createdAt: true, actor: { select: { name: true } } },
  })
}
