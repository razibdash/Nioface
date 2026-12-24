import type { RequestHandler } from 'express'
import { HttpError } from './errors.js'

const SAFE = new Set(['GET', 'HEAD', 'OPTIONS'])

// Another site cannot add a custom header without passing CORS, so requiring one
// stops forged requests. The SameSite cookie is the second lock.
export const requireCsrfHeader: RequestHandler = (req, _res, next) => {
  if (!SAFE.has(req.method) && req.get('x-requested-with') !== 'nioface') {
    throw new HttpError(403, 'Missing request header', 'forbidden')
  }
  next()
}
