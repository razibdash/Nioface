import type { Event } from './events.schema.js'
import * as outbox from './outbox.repository.js'

const BATCH = 100

export type Send = (topic: string, messages: { key: string; value: string }[]) => Promise<unknown>

function toEvent({ id, type, createdAt, payload }: outbox.Row): Event {
  const { actorId, data } = payload as Pick<Event, 'actorId' | 'data'>
  return { id, type, version: 1, at: createdAt.toISOString(), actorId, data }
}

/** Moves one batch from the outbox to Kafka. Gives how many were moved. */
export function relayOnce(send: Send) {
  return outbox.sendWaiting(BATCH, async (rows) => {
    for (const topic of new Set(rows.map((row) => row.topic))) {
      const messages = rows.filter((row) => row.topic === topic).map((row) => ({ key: row.key, value: JSON.stringify(toEvent(row)) }))
      await send(topic, messages)
    }
  })
}
