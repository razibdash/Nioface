import { Router } from 'express'
import { requireAuth } from '../../middleware/auth.js'
import { createRateLimit } from '../../middleware/rateLimit.js'
import { commentsRouter } from '../comments/index.js'
import * as controller from './posts.controller.js'

export const feedRouter = Router()
feedRouter.get('/', requireAuth, controller.feed)

export const postsRouter = Router()
postsRouter.use(requireAuth)
postsRouter.get('/counts', controller.counts)
postsRouter.get('/:id', controller.one)
postsRouter.post('/', createRateLimit(20, 'rl:post:'), controller.create)
postsRouter.delete('/:id', controller.remove)
postsRouter.put('/:id/like', controller.like)
postsRouter.delete('/:id/like', controller.unlike)
postsRouter.use('/:id/comments', commentsRouter)
