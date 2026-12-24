import { rateLimit } from 'express-rate-limit'
import { RedisStore, type RedisReply } from 'rate-limit-redis'
import { env } from '../config/env.js'
import { redis } from '../lib/redis.js'

// Counts live in Redis, so all processes and servers share one limit.
export function createRateLimit(limit = env.RATE_LIMIT_PER_MINUTE, prefix = 'rl:') {
  return rateLimit({
    windowMs: 60_000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    // Keep serving if Redis is down.
    passOnStoreError: true,
    store: new RedisStore({
      prefix,
      sendCommand: (command: string, ...args: string[]) =>
        redis.call(command, ...args) as Promise<RedisReply>,
    }),
  })
}
