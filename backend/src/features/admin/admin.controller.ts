import type { Request, Response } from 'express'
import { pageSchema } from '../../lib/page.js'
import { memberIdSchema, membersSchema, roleSchema } from './admin.schema.js'
import * as service from './admin.service.js'
import { stats } from './stats.service.js'

const actor = (res: Response): service.Actor => ({ id: res.locals.userId, role: res.locals.role })

export async function getStats(_req: Request, res: Response) {
  res.json(await stats())
}

export async function listMembers(req: Request, res: Response) {
  const { limit, q, cursor } = membersSchema.parse(req.query)
  res.json(await service.listMembers(limit, q, cursor))
}

export async function ban(req: Request, res: Response) {
  await service.setBanned(actor(res), memberIdSchema.parse(req.params).id, true)
  res.status(204).end()
}

export async function unban(req: Request, res: Response) {
  await service.setBanned(actor(res), memberIdSchema.parse(req.params).id, false)
  res.status(204).end()
}

export async function setRole(req: Request, res: Response) {
  const { id } = memberIdSchema.parse(req.params)
  await service.setRole(actor(res), id, roleSchema.parse(req.body).role)
  res.status(204).end()
}

export async function listAudit(req: Request, res: Response) {
  const { limit, cursor } = pageSchema.parse(req.query)
  res.json(await service.listAudit(limit, cursor))
}
