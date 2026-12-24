import type { Request, Response } from 'express'
import { z } from 'zod'
import { assertExists } from '../posts/index.js'
import * as repository from './comments.repository.js'

const params = z.object({ id: z.uuid() })
const body = z.object({ text: z.string().trim().min(1).max(1000) })

type Row = Awaited<ReturnType<typeof repository.create>>
const present = ({ id, body, createdAt, author }: Row) => ({ id, text: body, createdAt, name: author.name })

export async function list(req: Request, res: Response) {
  const { id } = params.parse(req.params)
  await assertExists(id)
  // The newest twenty, shown oldest first as a conversation reads.
  const rows = await repository.findPage(id, 20)
  res.json(rows.reverse().map(present))
}

export async function create(req: Request, res: Response) {
  const { id } = params.parse(req.params)
  const { text } = body.parse(req.body)
  await assertExists(id)
  res.status(201).json(present(await repository.create(id, res.locals.userId, text)))
}
