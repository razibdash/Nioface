import { randomInt } from 'node:crypto'
import { sendMail } from '../../lib/mailer.js'
import { hashPassword, verifyPassword } from '../../lib/password.js'
import { endAllSessions, sha256 } from '../../lib/session.js'
import { HttpError } from '../../middleware/errors.js'
import { createAccount, findAccount, updatePassword } from '../users/index.js'
import * as repository from './auth.repository.js'
import type { SignupInput } from './auth.schema.js'

const MAX_CODE_ATTEMPTS = 5
const MAX_CODES_PER_HOUR = 5
const LOCK_SECONDS = 15 * 60
// Failures allowed from one address, and from everywhere, before a pause.
const MAX_FAILURES_PER_IP = 5
const MAX_FAILURES_PER_EMAIL = 20

// University addresses in Bangladesh and abroad.
const CAMPUS_EMAIL = /@([a-z0-9-]+\.)*[a-z0-9-]+\.(edu|ac)(\.bd)?$/

type Account = NonNullable<Awaited<ReturnType<typeof findAccount>>>

export function publicAccount(account: Account) {
  const { id, email, name, role, accountType, campusVerifiedAt, createdAt } = account
  return { id, email, name, role, accountType, campusVerified: Boolean(campusVerifiedAt), createdAt }
}

const newCode = () => String(randomInt(0, 1_000_000)).padStart(6, '0')
const codeMessage = (code: string) =>
  `আপনার Nioface কোড: ${code}\nYour Nioface code: ${code}\n\nকোডটি ১৫ মিনিট কার্যকর। It expires in 15 minutes.\nআপনি না চেয়ে থাকলে এই ইমেইল উপেক্ষা করুন। If you did not ask for this, ignore it.`
const invalidCode = () => new HttpError(400, 'Wrong or expired code', 'invalid_code')
const invalidCredentials = () => new HttpError(401, 'Wrong email or password', 'invalid_credentials')

// Stops someone from filling another person's inbox.
async function mayMail(email: string) {
  return (await repository.increase(`mail-count:${email}`, 3600)) <= MAX_CODES_PER_HOUR
}

// Every code gets a few guesses only.
async function checkCode(key: string, code: string) {
  const pending = await repository.readPending(key)
  if (!pending.codeHash) throw invalidCode()
  if ((await repository.countAttempt(key)) > MAX_CODE_ATTEMPTS) {
    await repository.clear(key)
    throw invalidCode()
  }
  if (pending.codeHash !== sha256(code)) throw invalidCode()
  return pending
}

// The answer is the same whether or not the email has an account, so nobody can
// use this form to find out who is a member.
export async function signup({ password, ...input }: SignupInput) {
  const passwordHash = await hashPassword(password)
  const existing = await findAccount({ email: input.email })
  if (!(await mayMail(input.email))) return

  if (existing) {
    sendMail(input.email, 'You already have an account', 'Sign in, or reset your password if you forgot it.')
    return
  }

  const code = newCode()
  await repository.savePending(`signup:${input.email}`, { ...input, passwordHash, codeHash: sha256(code) })
  sendMail(input.email, 'Your Nioface code', codeMessage(code))
}

// The password is asked again. Without it, someone else could sign up with your
// address just after you, and your code would activate their password.
export async function verify(email: string, password: string, code: string) {
  const key = `signup:${email}`
  const pending = await checkCode(key, code)
  if (!(await verifyPassword(password, pending.passwordHash))) throw invalidCode()
  if (!(await repository.consume(key))) throw invalidCode()

  const accountType = pending.accountType as SignupInput['accountType']
  const account = await createAccount({
    email,
    name: pending.name,
    passwordHash: pending.passwordHash,
    accountType,
    birthDate: new Date(pending.birthDate),
    campusVerifiedAt: accountType === 'STUDENT' && CAMPUS_EMAIL.test(email) ? new Date() : null,
  })
  return publicAccount(account)
}

// Compared against when no account exists, so both cases take the same time.
let decoyHash: Promise<string> | undefined

export async function login(email: string, password: string, ip: string) {
  const byIp = `fail:${email}:${ip}`
  const byEmail = `fail:${email}`
  if (
    (await repository.readCount(byIp)) >= MAX_FAILURES_PER_IP ||
    (await repository.readCount(byEmail)) >= MAX_FAILURES_PER_EMAIL
  ) {
    throw new HttpError(429, 'Too many attempts, try again later', 'too_many_attempts')
  }

  const account = await findAccount({ email })
  const matches = await verifyPassword(password, account?.passwordHash ?? (await (decoyHash ??= hashPassword(newCode()))))

  if (!account?.passwordHash || !matches) {
    await repository.increase(byIp, LOCK_SECONDS)
    await repository.increase(byEmail, LOCK_SECONDS)
    throw invalidCredentials()
  }

  await repository.clear(byIp)
  // Said only to someone who knows the password.
  if (account.bannedAt) throw new HttpError(403, 'This account is banned', 'banned')
  return publicAccount(account)
}

export async function forgotPassword(email: string) {
  const account = await findAccount({ email })
  if (!account || !(await mayMail(email))) return

  const code = newCode()
  await repository.savePending(`reset:${email}`, { codeHash: sha256(code) })
  sendMail(email, 'Reset your Nioface password', codeMessage(code))
}

export async function resetPassword(email: string, code: string, password: string) {
  const key = `reset:${email}`
  await checkCode(key, code)
  const account = await findAccount({ email })
  if (!account || !(await repository.consume(key))) throw invalidCode()

  await updatePassword(account.id, await hashPassword(password))
  // Whoever knew the old password is signed out everywhere.
  await endAllSessions(account.id)
  await repository.clear(`fail:${email}`)
}

export async function me(userId: string) {
  const account = await findAccount({ id: userId })
  if (!account) throw new HttpError(401, 'Sign in first', 'unauthorized')
  return publicAccount(account)
}
