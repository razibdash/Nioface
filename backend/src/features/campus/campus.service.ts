import { toPage } from '../../lib/page.js'
import { HttpError } from '../../middleware/errors.js'
import { findAccount } from '../users/index.js'
import * as repository from './campus.repository.js'

export const listCampuses = repository.findAll

export async function requestVerification(userId: string, campusId: string) {
  const account = await findAccount({ id: userId })
  if (account?.accountType !== 'STUDENT') throw new HttpError(403, 'Only students can be verified', 'not_student')
  if (account.campusVerifiedAt) throw new HttpError(409, 'Already verified', 'already_verified')
  if (!(await repository.findCampus(campusId))) throw new HttpError(404, 'Campus not found')
  if (!(await repository.createRequest(userId, campusId))) throw new HttpError(409, 'A request is already waiting', 'already_pending')
}

export async function listPending(limit: number, cursor?: string) {
  const { items, nextCursor } = toPage(await repository.findPending(limit + 1, cursor), limit)
  return { items: items.map(({ id, user, campus }) => ({ id, name: user.name, email: user.email, university: campus.name })), nextCursor }
}

export async function decide(actorId: string, id: string, approve: boolean) {
  const request = await repository.findRequest(id)
  if (!request) throw new HttpError(404, 'Request not found')
  if (request.userId === actorId) throw new HttpError(403, 'Not allowed', 'forbidden')
  const done = await repository.decide(id, approve, { actorId, action: approve ? 'verified' : 'refused', note: request.name })
  if (!done) throw new HttpError(409, 'Already decided', 'already_decided')
}
