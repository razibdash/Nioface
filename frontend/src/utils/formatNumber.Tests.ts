import { describe, expect, it } from 'vitest'
import { formatCount } from './formatNumber'

describe('formatCount', () => {
  it('shortens thousands and millions', () => {
    expect([999, 1000, 1500, 1_000_000].map((n) => formatCount(n, 'en'))).toEqual(['999', '1K', '1.5K', '1M'])
  })

  it('keeps K and M with Bangla digits', () => {
    expect([48, 1500, 1_000_000].map((n) => formatCount(n, 'bn'))).toEqual(['৪৮', '১.৫K', '১M'])
  })
})
