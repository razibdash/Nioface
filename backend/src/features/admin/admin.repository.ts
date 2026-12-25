import type { Role } from '../../generated/prisma/enums.js'
import { prisma } from '../../lib/prisma.js'
import { record } from '../audit/index.js'

type Staff = { actorId: string; action: string; note: string }

export type Kind = 'users' | 'posts' | 'comments' | 'likes'
type Totals = Record<'users' | 'newUsers' | 'verifiedStudents' | 'banned' | 'posts' | 'comments' | 'likes' | 'pendingVerifications', number>

// Email is private. Only staff routes use these fields.
const memberFields = { id: true, name: true, email: true, role: true, bannedAt: true } as const

export function findMember(id: string) {
  return prisma.user.findUnique({ where: { id }, select: memberFields })
}

export function findMembers(limit: number, q?: string, cursor?: string) {
  const contains = q ? { contains: q, mode: 'insensitive' as const } : undefined
  return prisma.user.findMany({
    where: {
      ...(cursor && { id: { lt: cursor } }),
      ...(contains && { OR: [{ name: contains }, { email: contains }] }),
    },
    orderBy: { id: 'desc' },
    take: limit,
    select: memberFields,
  })
}

export async function setBanned(id: string, banned: boolean, entry: Staff) {
  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id }, data: { bannedAt: banned ? new Date() : null }, select: { id: true } })
    await record(tx, { ...entry, targetType: 'USER', targetId: id })
  })
}

export async function setRole(id: string, role: Role, entry: Staff) {
  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id }, data: { role }, select: { id: true } })
    await record(tx, { ...entry, targetType: 'USER', targetId: id })
  })
}

export async function countTotals() {
  const [row] = await prisma.$queryRaw<Totals[]>`
    SELECT
      (SELECT count(*) FROM users)::int AS users,
      (SELECT count(*) FROM users WHERE created_at > now() - interval '7 days')::int AS "newUsers",
      (SELECT count(*) FROM users WHERE campus_verified_at IS NOT NULL)::int AS "verifiedStudents",
      (SELECT count(*) FROM users WHERE banned_at IS NOT NULL)::int AS banned,
      (SELECT count(*) FROM posts WHERE deleted_at IS NULL)::int AS posts,
      (SELECT count(*) FROM comments)::int AS comments,
      (SELECT count(*) FROM likes)::int AS likes,
      (SELECT count(*) FROM campus_verifications WHERE status = 'PENDING')::int AS "pendingVerifications"`
  return row
}

export async function countAccountTypes() {
  const rows = await prisma.user.groupBy({ by: ['accountType'], _count: true })
  return rows.map((row) => ({ type: row.accountType, count: row._count }))
}

/** A student belongs to a campus by email address, or by a request that staff approved. */
export function countByCampus() {
  return prisma.$queryRaw<{ name: string; students: number }[]>`
    SELECT c.name, count(DISTINCT u.id)::int AS students
    FROM campuses c
    LEFT JOIN (
      SELECT id, split_part(email, '@', 2) AS domain FROM users WHERE campus_verified_at IS NOT NULL
    ) u ON u.domain = c.email_domain
      OR EXISTS (SELECT 1 FROM campus_verifications v WHERE v.user_id = u.id AND v.campus_id = c.id AND v.status = 'APPROVED')
    GROUP BY c.id
    ORDER BY students DESC, c.name`
}

/** New rows of each kind per day in Bangladesh, from `since` on. Days without any are left out. */
export function countByDay(since: Date) {
  return prisma.$queryRaw<{ date: string; kind: Kind; count: number }[]>`
    SELECT to_char(created_at AT TIME ZONE 'Asia/Dhaka', 'YYYY-MM-DD') AS date, kind, count(*)::int AS count
    FROM (
      SELECT 'users' AS kind, created_at FROM users WHERE created_at >= ${since}
      UNION ALL SELECT 'posts', created_at FROM posts WHERE created_at >= ${since} AND deleted_at IS NULL
      UNION ALL SELECT 'comments', created_at FROM comments WHERE created_at >= ${since}
      UNION ALL SELECT 'likes', created_at FROM likes WHERE created_at >= ${since}
    ) events
    GROUP BY 1, 2`
}
