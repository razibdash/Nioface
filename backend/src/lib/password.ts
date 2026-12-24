import { argon2, randomBytes, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const derive = promisify(argon2)

// argon2id with the minimum settings OWASP recommends.
const MEMORY = 19_456 // KiB
const PASSES = 2
const PARALLELISM = 1

function hashWith(password: string, salt: Buffer, memory: number, passes: number, parallelism: number) {
  return derive('argon2id', { message: password, nonce: salt, memory, passes, parallelism, tagLength: 32 })
}

/** The settings are stored with the hash, so they can be raised later. */
export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  const hash = await hashWith(password, salt, MEMORY, PASSES, PARALLELISM)
  return ['argon2id', MEMORY, PASSES, PARALLELISM, salt.toString('base64'), hash.toString('base64')].join('$')
}

export async function verifyPassword(password: string, stored: string) {
  const [, memory, passes, parallelism, salt, expected] = stored.split('$')
  const hash = await hashWith(password, Buffer.from(salt, 'base64'), Number(memory), Number(passes), Number(parallelism))
  return timingSafeEqual(hash, Buffer.from(expected, 'base64'))
}
