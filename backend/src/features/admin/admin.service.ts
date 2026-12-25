import type { Role } from '../../generated/prisma/enums.js'
import { toPage } from '../../lib/page.js'
import { endAllSessions } from '../../lib/session.js'
import { HttpError } from '../../middleware/errors.js'
import { findEntries } from '../audit/index.js'
import { hasRole } from '../users/index.js'
import * as repository from './admin.repository.js'

export type Actor = { id: string; role: Role }

export async function listMembers(limit: number, q?: string, cursor?: string) {
  const { items, nextCursor } = toPage(await repository.findMembers(limit + 1, q, cursor), limit)
  return { items: items.map(({ bannedAt, ...member }) => ({ ...member, banned: Boolean(bannedAt) })), nextCursor }
}

// Staff act only on people below them, never on themselves.
async function memberBelow(actor: Actor, id: string) {
  const member = await repository.findMember(id)
  if (!member) throw new HttpError(404, 'User not found')
  if (member.id === actor.id || hasRole(member.role, actor.role)) throw new HttpError(403, 'Not allowed', 'forbidden')
  return member
}

export async function setBanned(actor: Actor, id: string, banned: boolean) {
  const member = await memberBelow(actor, id)
  if (Boolean(member.bannedAt) !== banned) {
    await repository.setBanned(id, banned, { actorId: actor.id, action: banned ? 'banned' : 'unbanned', note: member.name })
  }
  // Also on a repeat, in case signing them out failed the first time.
  if (banned) await endAllSessions(id)
}

export async function setRole(actor: Actor, id: string, role: Role) {
  const member = await memberBelow(actor, id)
  if (member.role === role) return
  await repository.setRole(id, role, { actorId: actor.id, action: 'role_changed', note: `${member.name}: ${member.role} → ${role}` })
}

export async function listAudit(limit: number, cursor?: string) {
  const { items, nextCursor } = toPage(await findEntries(limit + 1, cursor), limit)
  return { items: items.map(({ actor, ...entry }) => ({ ...entry, actor: actor.name })), nextCursor }
}
