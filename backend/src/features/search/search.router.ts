import { Router } from 'express'
import { requireAuth } from '../../middleware/auth.js'
import { createRateLimit } from '../../middleware/rateLimit.js'
import * as controller from './search.controller.js'

export const searchRouter = Router()
// Searching as you type sends more requests than other pages, but not without limit.
searchRouter.get('/', requireAuth, createRateLimit(90, 'rl:search:'), controller.search)
