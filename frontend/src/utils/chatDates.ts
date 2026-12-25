import { formatDate } from './challengeDates'

const locale = (language: string) => (language === 'bn' ? 'bn-BD' : 'en-GB')

export const clockTime = (date: string, language: string) =>
  new Intl.DateTimeFormat(locale(language), { hour: 'numeric', minute: '2-digit' }).format(new Date(date))

/** "today", "yesterday" or the date, for the line between two days. */
export function dayOf(date: string, language: string, now = new Date()) {
  const days = Math.round((new Date(now).setHours(0, 0, 0, 0) - new Date(date).setHours(0, 0, 0, 0)) / 86_400_000)
  if (days < 2) return days === 0 ? 'today' : 'yesterday'
  return formatDate(date, language)
}
