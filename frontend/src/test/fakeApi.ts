import { vi } from 'vitest'
import type { Post } from '@/types/post'

export const me = {
  id: 'me',
  email: 'nadia@du.ac.bd',
  name: 'Nadia',
  accountType: 'STUDENT' as const,
  role: 'USER' as const,
  campusVerified: true,
  createdAt: '2026-12-01T00:00:00Z',
}

export const makePost = (id: string, changes: Partial<Post> = {}): Post => ({
  id,
  text: `Post ${id}`,
  createdAt: '2026-12-01T00:00:00Z',
  author: { id: 'other', name: 'Karima', accountType: 'STUDENT', verified: false },
  likes: 1200,
  comments: 0,
  liked: false,
  mine: false,
  ...changes,
})

type Answer = { status?: number; body?: unknown }

/** Replaces `fetch`. The first route whose "METHOD url" pattern matches answers. */
export function fakeApi(routes: [RegExp, (url: string, init?: RequestInit) => Answer | Promise<Answer>][]) {
  const fetch = vi.fn(async (url: string, init?: RequestInit) => {
    const call = `${init?.method ?? 'GET'} ${url}`
    const { status = 200, body } = (await routes.find(([pattern]) => pattern.test(call))?.[1](url, init) ?? { status: 404 })
    return new Response(body === undefined ? null : JSON.stringify(body), { status })
  })
  vi.stubGlobal('fetch', fetch)
  return fetch
}
