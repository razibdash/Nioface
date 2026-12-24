import type { Request, Response } from 'express'
import { listUsersSchema, userIdSchema } from './users.schema.js'
import * as service from './users.service.js'

export async function getUser(req: Request, res: Response) {
  const { id } = userIdSchema.parse(req.params)
  res.json(await service.getUser(id))
}

export async function listUsers(req: Request, res: Response) {
  const { limit, cursor } = listUsersSchema.parse(req.query)
  res.json(await service.listUsers(limit, cursor))
}
