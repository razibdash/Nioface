import { z } from 'zod'

export const searchSchema = z.object({
  q: z.string().trim().min(2).max(80),
  type: z.enum(['all', 'people', 'posts']).default('all'),
  /** How many posts have already been shown. */
  offset: z.coerce.number().int().min(0).max(100).default(0),
})

export type SearchType = z.infer<typeof searchSchema>['type']
