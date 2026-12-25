import { z } from 'zod'

export const TOPICS = { social: 'nio.social' } as const

export const deadLetterTopic = (topic: string) => `${topic}.dlq`

/** What travels through Kafka. Only ids: no names, emails or message text. */
export const eventSchema = z.object({
  /** The outbox row's id. Consumers use it to notice a repeat. */
  id: z.uuid(),
  type: z.string(),
  version: z.literal(1),
  at: z.iso.datetime(),
  actorId: z.uuid(),
  data: z.record(z.string(), z.string()),
})

export type Event = z.infer<typeof eventSchema>

export type NewEvent = { topic: string; key: string; type: string; actorId: string; data: Record<string, string> }
