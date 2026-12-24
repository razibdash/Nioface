import { Router } from 'express'
import { requireAuth } from '../../middleware/auth.js'
import * as controller from './users.controller.js'

export const usersRouter = Router()

// The member list is for members only.
usersRouter.use(requireAuth)

usersRouter.get('/', controller.listUsers)
usersRouter.get('/:id', controller.getUser)
