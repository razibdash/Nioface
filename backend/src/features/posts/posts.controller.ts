import type { Request, Response } from 'express'
import { z } from 'zod'
import * as likes from '../likes/index.js'
import * as schema from './posts.schema.js'
import * as service from './posts.service.js'

export async function feed(req: Request, res: Response) {
  const { limit, cursor, author, campus } = schema.feedSchema.parse(req.query)
  res.json(await service.feed(res.locals.userId, limit, cursor, author, campus === 'true'))
}

export async function one(req: Request, res: Response) {
  const { id } = schema.postIdSchema.parse(req.params)
  res.json(await service.getOne(id, res.locals.userId))
}

export async function create(req: Request, res: Response) {
  const { text } = schema.createPostSchema.parse(req.body)
  const onceKey = z.uuid().optional().parse(req.get('idempotency-key'))
  res.status(201).json(await service.create(res.locals.userId, text, onceKey))
}

export async function remove(req: Request, res: Response) {
  const { id } = schema.postIdSchema.parse(req.params)
  await service.remove(id, res.locals.userId)
  res.status(204).end()
}

export async function counts(req: Request, res: Response) {
  const { ids } = schema.countsSchema.parse(req.query)
  res.json(await service.latestCounts(ids))
}

export async function like(req: Request, res: Response) {
  const { id } = schema.postIdSchema.parse(req.params)
  await service.assertExists(id)
  await likes.like(id, res.locals.userId)
  res.status(204).end()
}

export async function unlike(req: Request, res: Response) {
  const { id } = schema.postIdSchema.parse(req.params)
  await likes.unlike(id, res.locals.userId)
  res.status(204).end()
}
