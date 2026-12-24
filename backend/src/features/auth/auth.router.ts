import { Router } from 'express'
import { requireAuth } from '../../middleware/auth.js'
import * as controller from './auth.controller.js'

export const authRouter = Router()

authRouter.post('/signup', controller.signup)
authRouter.post('/verify', controller.verify)
authRouter.post('/login', controller.login)
authRouter.post('/logout', controller.logout)
authRouter.post('/logout-all', requireAuth, controller.logoutAll)
authRouter.post('/forgot', controller.forgotPassword)
authRouter.post('/reset', controller.resetPassword)
authRouter.get('/me', requireAuth, controller.me)
