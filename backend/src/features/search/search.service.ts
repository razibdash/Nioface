import { presentByIds } from '../posts/index.js'
import { cached, cacheKey } from './search.cache.js'
import * as repository from './search.repository.js'
import type { SearchType } from './search.schema.js'

const PAGE = 10
const MAX_POSTS = 60
const MAX_PEOPLE = 20
const PEOPLE_IN_ALL = 5

/**
 * Only what is the same for everyone is cached: the people, and which posts match.
 * What the viewer liked and the latest counts are added on the way out, which also drops deleted posts.
 */
export async function search(viewerId: string, query: string, type: SearchType, offset: number) {
  let terms: ReturnType<typeof repository.prepare> | undefined
  // Asked of the database only when something is not cached, and then only once.
  const prepared = () => (terms ??= repository.prepare(query))

  const findPeople = async () =>
    cached(cacheKey('people', query), async () => {
      const t = await prepared()
      return t.fold ? repository.findPeople(t, MAX_PEOPLE) : []
    })
  const findPosts = async () =>
    cached(cacheKey('posts', query), async () => {
      const t = await prepared()
      return t.fold ? repository.findPostIds(t, MAX_POSTS) : []
    })

  const [people, ids] = await Promise.all([
    type === 'posts' ? [] : findPeople(),
    type === 'people' ? [] : findPosts(),
  ])
  const end = offset + PAGE

  return {
    people: type === 'all' ? people.slice(0, PEOPLE_IN_ALL) : people,
    posts: await presentByIds(ids.slice(offset, end), viewerId),
    nextOffset: ids.length > end ? end : null,
  }
}
