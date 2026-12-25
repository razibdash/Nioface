import type { RequestHandler } from 'express'
import type { Role } from '../../generated/prisma/enums.js'
import { requireAuth } from '../../middleware/auth.js'
import { HttpError } from '../../middleware/errors.js'
import { findAccount } from './users.repository.js'

// Lowest first.
const RANK: Record<Role, number> = { USER: 0, MODERATOR: 1, ADMIN: 2, SUPER_ADMIN: 3 }

export const hasRole = (role: Role, min: Role) => RANK[role] >= RANK[min]

/** Signed in with at least this role. It is read from the database each time, so a change applies at once. */
export function requireRole(min: Role): RequestHandler[] {
  return [
    requireAuth,
    async (_req, res, next) => {
      const account = await findAccount({ id: res.locals.userId })
      if (!account || !hasRole(account.role, min)) throw new HttpError(403, 'Not allowed', 'forbidden')
      res.locals.role = account.role
      next()
    },
  ]
}
