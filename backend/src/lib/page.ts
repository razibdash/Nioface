import { z } from 'zod'

export const pageSchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(20),
  /** The id of the last item on the previous page. */
  cursor: z.uuid().optional(),
})

/** Cuts off the one extra row that was asked for to learn whether another page exists. */
export function toPage<T extends { id: string }>(rows: T[], limit: number) {
  const items = rows.slice(0, limit)
  return { items, nextCursor: rows.length > limit ? items[items.length - 1].id : null }
}
