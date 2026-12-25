import { redis } from '../../lib/redis.js'
import * as repository from './admin.repository.js'

const DAYS = 30
const DAY_MS = 24 * 3_600_000
const CACHE_KEY = 'admin:stats'
// Counting reads whole tables, so all staff share one answer for a while.
const CACHE_SECONDS = 5 * 60

const dhakaDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dhaka' })

async function daily() {
  const now = Date.now()
  const dates = Array.from({ length: DAYS }, (_, i) => dhakaDay.format(now - (DAYS - 1 - i) * DAY_MS))
  // Bangladesh is six hours ahead and has no summer time.
  const rows = await repository.countByDay(new Date(`${dates[0]}T00:00:00+06:00`))
  const days = dates.map((date) => ({ date, users: 0, posts: 0, comments: 0, likes: 0 }))
  for (const row of rows) {
    const day = days.find((one) => one.date === row.date)
    if (day) day[row.kind] = row.count
  }
  return days
}

export async function stats() {
  const cached = await redis.get(CACHE_KEY)
  if (cached) return JSON.parse(cached)

  const [totals, accountTypes, campuses, days] = await Promise.all([
    repository.countTotals(),
    repository.countAccountTypes(),
    repository.countByCampus(),
    daily(),
  ])
  const result = { totals, accountTypes, campuses, days, generatedAt: new Date().toISOString() }
  await redis.set(CACHE_KEY, JSON.stringify(result), 'EX', CACHE_SECONDS)
  return result
}
