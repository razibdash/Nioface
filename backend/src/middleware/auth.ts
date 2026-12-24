import type { RequestHandler } from 'express'
import { readSession } from '../lib/session.js'
import { HttpError } from './errors.js'

/** Puts the signed-in user's id in `res.locals.userId`, or answers 401. */
export const requireAuth: RequestHandler = async (req, res, next) => {
  const userId = await readSession(req)
  if (!userId) throw new HttpError(401, 'Sign in first', 'unauthorized')
  res.locals.userId = userId
  next()
}
