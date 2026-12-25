import type { Request, Response } from 'express'
import { pageSchema } from '../../lib/page.js'
import { decisionSchema, idSchema } from './campus.schema.js'
import * as service from './campus.service.js'

export async function listCampuses(_req: Request, res: Response) {
  res.json(await service.listCampuses())
}

export async function requestVerification(req: Request, res: Response) {
  await service.requestVerification(res.locals.userId, idSchema.parse(req.params).id)
  res.status(201).end()
}

export async function listPending(req: Request, res: Response) {
  const { limit, cursor } = pageSchema.parse(req.query)
  res.json(await service.listPending(limit, cursor))
}

export async function decide(req: Request, res: Response) {
  const { id } = idSchema.parse(req.params)
  await service.decide(res.locals.userId, id, decisionSchema.parse(req.body).approve)
  res.status(204).end()
}
