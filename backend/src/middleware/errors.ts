import type { ErrorRequestHandler, RequestHandler } from 'express'
import { ZodError } from 'zod'
import { logger } from '../lib/logger.js'

export class HttpError extends Error {
  status: number
  /** A stable name the frontend can translate. */
  code?: string

  constructor(status: number, message: string, code?: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

export const notFound: RequestHandler = () => {
  throw new HttpError(404, 'Not found')
}

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error)

  if (error instanceof ZodError) {
    // A custom check names itself in its message, so the frontend can explain it.
    const code = error.issues.find((issue) => issue.code === 'custom')?.message ?? 'invalid_request'
    res.status(400).json({ error: 'Invalid request', code, details: error.issues })
    return
  }

  // Express and its parsers put a status on client errors such as bad JSON.
  const status = typeof error?.status === 'number' ? error.status : 500
  if (status >= 500) logger.error({ err: error }, 'request failed')

  res.status(status).json({ error: status >= 500 ? 'Internal server error' : error.message, code: error?.code })
}
