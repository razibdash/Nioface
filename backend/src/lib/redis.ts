import { Redis } from 'ioredis'
import { env } from '../config/env.js'
import { logger } from './logger.js'

// Fail quickly instead of queueing commands while Redis is down.
export const redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: 1, lazyConnect: true })

redis.on('error', (error) => logger.warn({ error: error.message }, 'redis error'))
