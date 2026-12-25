import { describe, expect, it } from 'vitest'
import type { Person } from '@/types/person'
import { suggest } from './suggest'

const person = (id: string, changes: Partial<Person>): Person => ({
  id,
  name: id,
  campus: '',
  bio: '',
  followers: 10,
  joinedDaysAgo: 100,
  mutuals: 0,
  ...changes,
})
const many = (prefix: string, changes: Partial<Person>) => Array.from({ length: 8 }, (_, i) => person(prefix + i, changes))
const people = [...many('m', { mutuals: 3 }), ...many('n', { joinedDaysAgo: 2 }), ...many('p', { followers: 20_000 })]
const ids = (seed: number, following = new Set<string>()) => suggest(people, following, seed).map((p) => p.id)

describe('suggest', () => {
  it('mixes mutuals, new people and popular ones from the start', () => {
    const top = suggest(people, new Set(), 0.3).slice(0, 5)
    expect(top.map((p) => p.reason)).toEqual(['mutual', 'mutual', 'new', 'mutual', 'popular'])
  })

  it('leaves out people already followed, and lists everyone else once', () => {
    const order = ids(0.3, new Set(['m0']))
    expect(order).not.toContain('m0')
    expect(new Set(order).size).toBe(people.length - 1)
  })

  it('keeps one order for one seed and shuffles for another', () => {
    expect(ids(0.3)).toEqual(ids(0.3))
    expect(ids(0.3)).not.toEqual(ids(0.8))
  })
})
