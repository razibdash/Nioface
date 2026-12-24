import { z } from 'zod'

export const userIdSchema = z.object({ id: z.uuid() })

export const listUsersSchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(20),
  /** The id of the last user on the previous page. */
  cursor: z.uuid().optional(),
})
