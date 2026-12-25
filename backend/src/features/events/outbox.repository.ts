import type { Prisma } from '../../generated/prisma/client.js'
import { prisma } from '../../lib/prisma.js'
import type { NewEvent } from './events.schema.js'

export type Row = { id: string; topic: string; key: string; type: string; payload: unknown; createdAt: Date }

/** Takes the transaction of the change that happened, so the two are saved together or not at all. */
export async function addEvent(tx: Prisma.TransactionClient, { topic, key, type, actorId, data }: NewEvent) {
  await tx.outboxEvent.create({ data: { topic, key, type, payload: { actorId, data } }, select: { id: true } })
}

/**
 * Locks some waiting rows, publishes them, then marks them sent. Another relay skips the locked rows.
 * If publishing fails the transaction is undone and the rows wait for the next try.
 */
export function sendWaiting(limit: number, publish: (rows: Row[]) => Promise<void>) {
  return prisma.$transaction(
    async (tx) => {
      const rows = await tx.$queryRaw<Row[]>`
        SELECT id, topic, key, type, payload, created_at AS "createdAt" FROM outbox
        WHERE sent_at IS NULL ORDER BY id LIMIT ${limit} FOR UPDATE SKIP LOCKED`
      if (rows.length === 0) return 0
      await publish(rows)
      await tx.outboxEvent.updateMany({ where: { id: { in: rows.map((row) => row.id) } }, data: { sentAt: new Date() } })
      return rows.length
    },
    { timeout: 30_000 },
  )
}

export function removeSentBefore(date: Date) {
  return prisma.outboxEvent.deleteMany({ where: { sentAt: { lt: date } } })
}
