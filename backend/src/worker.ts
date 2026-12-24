import { logger } from './lib/logger.js'

// Background jobs (image resizing, notifications, feed updates) will start here.
logger.info('Worker started. No jobs yet.')
setInterval(() => {}, 60_000)

process.on('SIGTERM', () => process.exit(0))
process.on('SIGINT', () => process.exit(0))
