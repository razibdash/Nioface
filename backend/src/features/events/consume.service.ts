import { setTimeout as sleep } from 'node:timers/promises'
import type { Prisma } from '../../generated/prisma/client.js'
import { logger } from '../../lib/logger.js'
import { deadLetterTopic, eventSchema, type Event } from './events.schema.js'
import * as processed from './processed.repository.js'

const ATTEMPTS = 5

export type Consumer = {
  /** Also the consumer group: copies of one consumer share the work. */
  name: string
  topics: string[]
  /** Writes through `tx`, so the work and the mark that it is done are saved together. */
  handle: (event: Event, tx: Prisma.TransactionClient) => Promise<void>
}

function parse(value: string) {
  try {
    return eventSchema.parse(JSON.parse(value))
  } catch {
    return null
  }
}

/**
 * One message, from arrival to done. When this returns, Kafka is told the message was read,
 * so a message that keeps failing is set aside and does not block those behind it.
 */
export async function handleMessage(
  consumer: Consumer,
  topic: string,
  value: string,
  deadLetter: (topic: string, value: string) => Promise<unknown>,
  waitMs = 200,
) {
  const event = parse(value)
  if (!event) {
    logger.error({ consumer: consumer.name, topic }, 'unreadable event')
    await deadLetter(deadLetterTopic(topic), value)
    return
  }

  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      await processed.once(consumer.name, event.id, (tx) => consumer.handle(event, tx))
      return
    } catch (error) {
      logger.warn({ error, consumer: consumer.name, eventId: event.id, attempt }, 'event failed')
      // Longer each time, to give a struggling database room.
      if (attempt < ATTEMPTS) await sleep(waitMs * 2 ** (attempt - 1))
    }
  }
  await deadLetter(deadLetterTopic(topic), value)
}
