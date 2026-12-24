import { Router } from 'express'
import { createRateLimit } from '../../middleware/rateLimit.js'
import * as controller from './comments.controller.js'

// Mounted under a post, which has already checked the sign-in.
export const commentsRouter = Router({ mergeParams: true })
commentsRouter.get('/', controller.list)
commentsRouter.post('/', createRateLimit(30, 'rl:comment:'), controller.create)
