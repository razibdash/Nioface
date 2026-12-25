import { HttpError } from '../../middleware/errors.js'
import * as likes from '../likes/index.js'
import * as repository from './posts.repository.js'

type Row = Awaited<ReturnType<typeof repository.findPage>>[number]

// The same two look-ups whatever the number of posts: cached counts, and which ones I liked.
async function present(rows: Row[], viewerId: string) {
  const ids = rows.map((row) => row.id)
  const [counts, liked] = await Promise.all([likes.counts(rows), likes.likedBy(viewerId, ids)])

  return rows.map(({ id, body, commentCount, createdAt, author }) => ({
    id,
    text: body,
    createdAt,
    author: {
      id: author.id,
      name: author.name,
      accountType: author.accountType,
      verified: Boolean(author.campusVerifiedAt),
    },
    likes: counts.get(id) ?? 0,
    comments: commentCount,
    liked: liked.has(id),
    mine: author.id === viewerId,
  }))
}

/** The posts with these ids, in the order given. Deleted ones are left out. */
export async function presentByIds(ids: string[], viewerId: string) {
  if (ids.length === 0) return []
  const rows = new Map((await repository.findByIds(ids)).map((row) => [row.id, row]))
  return present(ids.flatMap((id) => rows.get(id) ?? []), viewerId)
}

export async function getOne(id: string, viewerId: string) {
  const [post] = await presentByIds([id], viewerId)
  if (!post) throw new HttpError(404, 'Post not found', 'not_found')
  return post
}

export async function feed(viewerId: string, limit: number, cursor?: string, authorId?: string, campus?: boolean) {
  // One extra row tells whether another page exists.
  const rows = await repository.findPage(limit + 1, cursor, authorId, campus)
  const items = await present(rows.slice(0, limit), viewerId)
  return { items, nextCursor: rows.length > limit ? items[items.length - 1].id : null }
}

export async function create(authorId: string, text: string, onceKey?: string) {
  if (onceKey && !(await repository.claimOnce(authorId, onceKey))) {
    const made = await repository.readOnce(authorId, onceKey)
    const post = made && made !== 'pending' ? await repository.findById(made) : null
    if (!post) throw new HttpError(409, 'This post is already being sent', 'duplicate')
    return (await present([post], authorId))[0]
  }

  try {
    const post = await repository.create(authorId, text)
    if (onceKey) await repository.rememberOnce(authorId, onceKey, post.id)
    return (await present([post], authorId))[0]
  } catch (error) {
    if (onceKey) await repository.forgetOnce(authorId, onceKey)
    throw error
  }
}

export async function remove(id: string, userId: string) {
  // The same answer for a missing post and someone else's.
  if (!(await repository.markDeleted(id, userId))) throw new HttpError(404, 'Post not found', 'not_found')
}

export async function assertExists(id: string) {
  if ((await repository.findCounts([id])).length === 0) throw new HttpError(404, 'Post not found', 'not_found')
}

/** Fresh numbers for posts already on screen. */
export async function latestCounts(ids: string[]) {
  const rows = await repository.findCounts(ids)
  const counts = await likes.counts(rows)
  return Object.fromEntries(rows.map((row) => [row.id, { likes: counts.get(row.id) ?? 0, comments: row.commentCount }]))
}

export const totals = repository.totals
