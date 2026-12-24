import type { Request, Response } from 'express'
import { createSession, endAllSessions, endSession } from '../../lib/session.js'
import * as schema from './auth.schema.js'
import * as service from './auth.service.js'

export async function signup(req: Request, res: Response) {
  await service.signup(schema.signupSchema.parse(req.body))
  res.status(202).end()
}

export async function verify(req: Request, res: Response) {
  const { email, password, code } = schema.verifySchema.parse(req.body)
  const account = await service.verify(email, password, code)
  await createSession(res, account.id)
  res.status(201).json(account)
}

export async function login(req: Request, res: Response) {
  const { email, password } = schema.loginSchema.parse(req.body)
  const account = await service.login(email, password, req.ip ?? '')
  // A new session every time, so a token planted before sign-in is useless.
  await endSession(req, res)
  await createSession(res, account.id)
  res.json(account)
}

export async function logout(req: Request, res: Response) {
  await endSession(req, res)
  res.status(204).end()
}

export async function logoutAll(req: Request, res: Response) {
  await endAllSessions(res.locals.userId)
  await endSession(req, res)
  res.status(204).end()
}

export async function forgotPassword(req: Request, res: Response) {
  await service.forgotPassword(schema.forgotSchema.parse(req.body).email)
  res.status(202).end()
}

export async function resetPassword(req: Request, res: Response) {
  const { email, code, password } = schema.resetSchema.parse(req.body)
  await service.resetPassword(email, code, password)
  res.status(204).end()
}

export async function me(_req: Request, res: Response) {
  res.json(await service.me(res.locals.userId))
}
