import { HttpError } from '../../middleware/errors.js'
import * as repository from './users.repository.js'

export async function getUser(id: string) {
  const user = await repository.findById(id)
  if (!user) throw new HttpError(404, 'User not found')
  const { campusVerifiedAt, ...rest } = user
  return { ...rest, campusVerified: Boolean(campusVerifiedAt) }
}

export async function listUsers(limit: number, cursor?: string) {
  // One extra row tells whether another page exists.
  const rows = await repository.findPage(limit + 1, cursor)
  const items = rows.slice(0, limit)
  return { items, nextCursor: rows.length > limit ? items[items.length - 1].id : null }
}
