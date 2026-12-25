import type { Prisma } from '../../generated/prisma/client.js'
import { prisma } from '../../lib/prisma.js'

// Only public fields. Email stays private.
const publicFields = { id: true, name: true, createdAt: true } as const
const profileFields = { ...publicFields, accountType: true, campusVerifiedAt: true } as const

export function findById(id: string) {
  return prisma.user.findUnique({ where: { id }, select: profileFields })
}

// UUIDv7 ids grow with time, so ordering by id is ordering by sign-up.
export function findPage(limit: number, cursor?: string) {
  return prisma.user.findMany({
    where: cursor ? { id: { lt: cursor } } : undefined,
    orderBy: { id: 'desc' },
    take: limit,
    select: publicFields,
  })
}

// The rest is for the auth feature. It includes private fields, so never send it as is.
const accountFields = {
  id: true,
  email: true,
  name: true,
  accountType: true,
  passwordHash: true,
  campusVerifiedAt: true,
  createdAt: true,
  role: true,
  bannedAt: true,
} as const

export function findAccount(where: { id: string } | { email: string }) {
  return prisma.user.findUnique({ where, select: accountFields })
}

export function createAccount(data: Prisma.UserCreateInput) {
  return prisma.user.create({ data, select: accountFields })
}

export function updatePassword(id: string, passwordHash: string) {
  return prisma.user.update({ where: { id }, data: { passwordHash }, select: { id: true } })
}
