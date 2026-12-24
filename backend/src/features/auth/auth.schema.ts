import { z } from 'zod'

// The most guessed passwords that are long enough to pass the length rule.
const COMMON = new Set([
  'password', 'password1', 'password123', '12345678', '123456789', '1234567890', 'qwertyui',
  'qwerty123', 'iloveyou', '11111111', '00000000', 'abc12345', 'bangladesh', 'nioface123',
])

const email = z.string().trim().toLowerCase().pipe(z.email().max(254))
const newPassword = z
  .string()
  .min(8)
  .max(128)
  .refine((value) => !COMMON.has(value.toLowerCase()), 'weak_password')
const code = z.string().regex(/^\d{6}$/)

export function isAdult(birthDate: string, today = new Date()) {
  const limit = new Date(Date.UTC(today.getUTCFullYear() - 18, today.getUTCMonth(), today.getUTCDate()))
  return new Date(birthDate) <= limit
}

export const signupSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email,
  password: newPassword,
  birthDate: z.iso.date().refine((value) => isAdult(value), 'underage'),
  accountType: z.enum(['STUDENT', 'GENERAL', 'BUSINESS']),
})

// Old passwords are only compared, so the rules for new ones do not apply.
export const loginSchema = z.object({ email, password: z.string().min(1).max(128) })
export const verifySchema = loginSchema.extend({ code })
export const forgotSchema = z.object({ email })
export const resetSchema = z.object({ email, code, password: newPassword })

export type SignupInput = z.infer<typeof signupSchema>
