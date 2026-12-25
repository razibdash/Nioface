import type { Person, Reason, Suggestion } from '@/types/person'

/** At most this long ago counts as new. */
const NEW_DAYS = 14
const POPULAR_FOLLOWERS = 10_000

// Which kind of person takes each place, repeated down the list: mostly mutuals, now and then the others.
const PATTERN: Reason[] = ['mutual', 'mutual', 'new', 'mutual', 'popular', 'mutual', 'new', 'other']

const reasonFor = (person: Person): Reason =>
  person.mutuals > 0
    ? 'mutual'
    : person.joinedDaysAgo <= NEW_DAYS
      ? 'new'
      : person.followers >= POPULAR_FOLLOWERS
        ? 'popular'
        : 'other'

// More weight means more likely to come early, never certain.
const weight: Record<Reason, (person: Person) => number> = {
  mutual: (person) => person.mutuals,
  new: (person) => NEW_DAYS + 1 - person.joinedDaysAgo,
  popular: (person) => Math.log10(person.followers),
  other: () => 1,
}

// A number from 0 to 1 that depends only on the two inputs, so one visit keeps one order.
function chance(seed: number, id: string) {
  let hash = Math.floor(seed * 2 ** 32)
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 0x5bd1e995)
  return ((hash ^ (hash >>> 15)) >>> 0) / 2 ** 32
}

/** Orders people to follow. The same seed gives the same order; a new seed shuffles it. */
export function suggest(people: Person[], following: ReadonlySet<string>, seed: number): Suggestion[] {
  const pools: Record<Reason, Suggestion[]> = { mutual: [], new: [], popular: [], other: [] }
  for (const person of people) {
    if (following.has(person.id)) continue
    const reason = reasonFor(person)
    pools[reason].push({ ...person, reason })
  }
  // Weighted shuffle: draw^(1/weight), largest first.
  for (const [reason, pool] of Object.entries(pools) as [Reason, Suggestion[]][]) {
    const keys = new Map(pool.map((person) => [person.id, chance(seed, person.id) ** (1 / weight[reason](person))]))
    pool.sort((a, b) => keys.get(a.id)! - keys.get(b.id)!)
  }

  const result: Suggestion[] = []
  const total = Object.values(pools).reduce((sum, pool) => sum + pool.length, 0)
  for (let place = 0; result.length < total; place++) {
    // An empty pool gives its place to whichever still has people.
    const wanted = pools[PATTERN[place % PATTERN.length]]
    const pool = wanted.length ? wanted : Object.values(pools).find((other) => other.length)!
    result.push(pool.pop()!)
  }
  return result
}
