import { z } from 'zod'
import { Role } from '../../generated/prisma/enums.js'
import { pageSchema } from '../../lib/page.js'

export const memberIdSchema = z.object({ id: z.uuid() })
export const membersSchema = pageSchema.extend({ q: z.string().trim().max(100).optional() })
export const roleSchema = z.object({ role: z.enum(Role) })
