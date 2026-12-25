import { deadLetterTopic, handleMessage, type Consumer } from './features/events/index.js'
import { notificationsConsumer } from './features/notifications/index.js'
import { createTopics, kafka } from './lib/kafka.js'
import { logger } from './lib/logger.js'
import { prisma } from './lib/prisma.js'

// Background work, fed by Kafka. More copies share the partitions between them.
const consumers: Consumer[] = [notificationsConsumer]

const topics = [...new Set(consumers.flatMap((consumer) => consumer.topics))]
await createTopics([...topics, ...topics.map(deadLetterTopic)])
const producer = kafka.producer()
await producer.connect()

const running = await Promise.all(
  consumers.map(async (definition) => {
    const consumer = kafka.consumer({ kafkaJS: { groupId: definition.name, fromBeginning: true } })
    await consumer.connect()
    await consumer.subscribe({ topics: definition.topics })
    await consumer.run({
      eachMessage: ({ topic, message }) =>
        handleMessage(definition, topic, message.value?.toString() ?? '', (to, value) =>
          producer.send({ topic: to, messages: [{ key: message.key, value }] }),
        ),
    })
    return consumer
  }),
)
logger.info({ consumers: consumers.map((consumer) => consumer.name) }, 'Worker started')

async function shutdown() {
  await Promise.allSettled(running.map((consumer) => consumer.disconnect()))
  await Promise.allSettled([producer.disconnect(), prisma.$disconnect()])
  process.exit(0)
}

process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)
