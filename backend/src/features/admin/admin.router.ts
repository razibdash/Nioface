import { Router } from 'express'
import { requireRole } from '../users/index.js'
import * as controller from './admin.controller.js'

export const adminRouter = Router()

adminRouter.get('/stats', requireRole('SUPER_ADMIN'), controller.getStats)
adminRouter.get('/members', requireRole('ADMIN'), controller.listMembers)
adminRouter.put('/members/:id/ban', requireRole('ADMIN'), controller.ban)
adminRouter.delete('/members/:id/ban', requireRole('ADMIN'), controller.unban)
adminRouter.put('/members/:id/role', requireRole('SUPER_ADMIN'), controller.setRole)
adminRouter.get('/audit', requireRole('ADMIN'), controller.listAudit)
