import { z } from 'zod'

export const idSchema = z.object({ id: z.uuid() })
export const decisionSchema = z.object({ approve: z.boolean() })
