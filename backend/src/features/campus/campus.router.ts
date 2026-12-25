import { Router } from 'express'
import { requireAuth } from '../../middleware/auth.js'
import { requireRole } from '../users/index.js'
import * as controller from './campus.controller.js'

export const campusRouter = Router()
campusRouter.get('/', requireAuth, controller.listCampuses)
campusRouter.post('/:id/verification', requireAuth, controller.requestVerification)

/** The staff side, mounted under /admin. */
export const verificationsRouter = Router()
verificationsRouter.get('/', requireRole('MODERATOR'), controller.listPending)
verificationsRouter.put('/:id', requireRole('MODERATOR'), controller.decide)
