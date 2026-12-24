import { existsSync } from 'node:fs'
import { z } from 'zod'

if (existsSync('.env')) process.loadEnvFile()

// The app refuses to start when a setting is missing or wrong.
export const env = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(4000),
    DATABASE_URL: z.string().min(1),
    REDIS_URL: z.string().min(1),
    CORS_ORIGIN: z.string().default('http://localhost:5173'),
    LOG_LEVEL: z.enum(['silent', 'error', 'warn', 'info', 'debug']).default('info'),
    RATE_LIMIT_PER_MINUTE: z.coerce.number().int().positive().default(300),
    /** How many reverse proxies sit in front, so the real client IP is used. */
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  })
  .parse(process.env)
