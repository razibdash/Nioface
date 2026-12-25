import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { pinoHttp } from 'pino-http'
import { env } from './config/env.js'
import { adminRouter } from './features/admin/index.js'
import { authRouter } from './features/auth/index.js'
import { campusRouter, verificationsRouter } from './features/campus/index.js'
import { feedRouter, postsRouter } from './features/posts/index.js'
import { searchRouter } from './features/search/index.js'
import { usersRouter } from './features/users/index.js'
import { logger } from './lib/logger.js'
import { prisma } from './lib/prisma.js'
import { redis } from './lib/redis.js'
import { requireCsrfHeader } from './middleware/csrf.js'
import { errorHandler, notFound } from './middleware/errors.js'
import { createRateLimit } from './middleware/rateLimit.js'

export function createApp() {
  const app = express()

  app.set('trust proxy', env.TRUST_PROXY)
  app.use(helmet())
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }))
  app.use(express.json({ limit: '100kb' }))
  app.use(
    pinoHttp({
      logger,
      // Headers make the log large and slow, so only the essentials are kept.
      serializers: {
        req: (req) => ({ id: req.id, method: req.method, url: req.url }),
        res: (res) => ({ statusCode: res.statusCode }),
      },
    }),
  )

  // Health checks sit before the rate limit.
  app.get('/health/live', (_req, res) => {
    res.json({ status: 'ok' })
  })
  app.get('/health/ready', async (_req, res) => {
    const [database, cache] = await Promise.allSettled([prisma.$queryRaw`SELECT 1`, redis.ping()])
    const ready = database.status === 'fulfilled' && cache.status === 'fulfilled'
    res.status(ready ? 200 : 503).json({
      database: database.status === 'fulfilled' ? 'ok' : 'down',
      redis: cache.status === 'fulfilled' ? 'ok' : 'down',
    })
  })

  app.use('/api', createRateLimit())
  app.use('/api', requireCsrfHeader)
  app.use('/api/v1/auth', createRateLimit(env.AUTH_RATE_LIMIT_PER_MINUTE, 'rl:auth:'), authRouter)
  app.use('/api/v1/users', usersRouter)
  app.use('/api/v1/feed', feedRouter)
  app.use('/api/v1/posts', postsRouter)
  app.use('/api/v1/search', searchRouter)
  app.use('/api/v1/campuses', campusRouter)
  app.use('/api/v1/admin/verifications', verificationsRouter)
  app.use('/api/v1/admin', adminRouter)

  app.use(notFound)
  app.use(errorHandler)
  return app
}
