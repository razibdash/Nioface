import { describe, expect, it } from 'vitest'
import { levelOf } from './levels'

describe('levelOf', () => {
  it('starts at level 1', () => expect(levelOf(0)).toEqual({ level: 1, remaining: 500, percent: 0 }))
  it('moves up exactly at a step', () => expect(levelOf(500).level).toBe(2))
  it('stops at the top level', () => expect(levelOf(99999)).toEqual({ level: 9, remaining: 0, percent: 100 }))
})
