import { createApp } from './app.js'
import { env } from './config/env.js'
import { logger } from './lib/logger.js'
import { prisma } from './lib/prisma.js'
import { redis } from './lib/redis.js'

const server = createApp().listen(env.PORT, (error) => {
  if (error) throw error
  logger.info(`API listening on port ${env.PORT}`)
})

// Finish running requests before stopping, so a restart drops nothing.
function shutdown() {
  server.close(async () => {
    await Promise.allSettled([prisma.$disconnect(), redis.quit()])
    process.exit(0)
  })
  setTimeout(() => process.exit(1), 10_000).unref()
}

process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)
