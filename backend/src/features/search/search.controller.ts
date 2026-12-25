import type { Request, Response } from 'express'
import { searchSchema } from './search.schema.js'
import * as service from './search.service.js'

export async function search(req: Request, res: Response) {
  const { q, type, offset } = searchSchema.parse(req.query)
  res.json(await service.search(res.locals.userId, q, type, offset))
}
