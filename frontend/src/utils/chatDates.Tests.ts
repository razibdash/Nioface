import { describe, expect, it } from 'vitest'
import { dayOf } from './chatDates'

describe('dayOf', () => {
  const now = new Date(2026, 11, 25, 0, 30)

  it('names today and yesterday by the calendar, not by hours', () => {
    expect(dayOf(new Date(2026, 11, 25, 0, 1).toISOString(), 'en', now)).toBe('today')
    expect(dayOf(new Date(2026, 11, 24, 23, 59).toISOString(), 'en', now)).toBe('yesterday')
    expect(dayOf(new Date(2026, 11, 20, 12, 0).toISOString(), 'en', now)).toBe('20 December')
  })
})
