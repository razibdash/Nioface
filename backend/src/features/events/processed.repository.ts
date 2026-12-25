import type { Prisma } from '../../generated/prisma/client.js'
import { prisma } from '../../lib/prisma.js'

/**
 * Runs the work unless this consumer has done it for this event before. The mark and the work share a
 * transaction, so a failure leaves no mark and the event is tried again.
 */
export async function once(consumer: string, eventId: string, work: (tx: Prisma.TransactionClient) => Promise<void>) {
  await prisma.$transaction(async (tx) => {
    const { count } = await tx.processedEvent.createMany({ data: { consumer, eventId }, skipDuplicates: true })
    if (count === 1) await work(tx)
  })
}

export function removeProcessedBefore(date: Date) {
  return prisma.processedEvent.deleteMany({ where: { processedAt: { lt: date } } })
}
