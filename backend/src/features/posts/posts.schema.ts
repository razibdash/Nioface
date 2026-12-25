import { z } from 'zod'

export const postIdSchema = z.object({ id: z.uuid() })

export const feedSchema = z.object({
  limit: z.coerce.number().int().min(1).max(20).default(10),
  /** The id of the last post on the previous page. */
  cursor: z.uuid().optional(),
  /** Only this person's posts, for a profile. */
  author: z.uuid().optional(),
  /** Only posts by campus verified students. */
  campus: z.literal('true').optional(),
})

export const createPostSchema = z.object({ text: z.string().trim().min(1).max(2000) })

export const countsSchema = z.object({
  ids: z
    .string()
    .transform((value) => value.split(','))
    .pipe(z.array(z.uuid()).min(1).max(50)),
})
