import { KafkaJS } from '@confluentinc/kafka-javascript'
import { env } from '../config/env.js'

export const PARTITIONS = 6

export const kafka = new KafkaJS.Kafka({
  kafkaJS: { clientId: 'nioface', brokers: env.KAFKA_BROKERS.split(','), logLevel: KafkaJS.logLevel.WARN },
})

/** Topics are made on purpose, never by a typo. Making one that exists does nothing. */
export async function createTopics(topics: string[]) {
  const admin = kafka.admin()
  await admin.connect()
  try {
    await admin.createTopics({ topics: topics.map((topic) => ({ topic, numPartitions: PARTITIONS, replicationFactor: 1 })) })
  } finally {
    await admin.disconnect()
  }
}
