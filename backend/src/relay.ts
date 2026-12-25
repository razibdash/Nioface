import { setTimeout as sleep } from 'node:timers/promises'
import { deadLetterTopic, relayOnce, removeProcessedBefore, removeSentBefore, TOPICS } from './features/events/index.js'
import { createTopics, kafka } from './lib/kafka.js'
import { logger } from './lib/logger.js'
import { prisma } from './lib/prisma.js'

// Sends what waits in the outbox to Kafka. Several copies may run.
const IDLE_MS = 500
const KEEP_MS = 7 * 24 * 3_600_000

const topics = Object.values(TOPICS)
await createTopics([...topics, ...topics.map(deadLetterTopic)])
// `acks: -1` waits until every copy of the partition has the message.
const producer = kafka.producer({ kafkaJS: { idempotent: true, acks: -1 } })
await producer.connect()
logger.info('Relay started')

let running = true
const stop = () => void (running = false)
process.on('SIGTERM', stop)
process.on('SIGINT', stop)

let cleanedAt = 0
while (running) {
  try {
    if (Date.now() - cleanedAt > 3_600_000) {
      const before = new Date(Date.now() - KEEP_MS)
      await removeSentBefore(before)
      await removeProcessedBefore(before)
      cleanedAt = Date.now()
    }
    const sent = await relayOnce((topic, messages) => producer.send({ topic, messages }))
    if (sent === 0) await sleep(IDLE_MS)
  } catch (error) {
    logger.error({ error }, 'could not send events')
    await sleep(5000)
  }
}

await producer.disconnect()
await prisma.$disconnect()
