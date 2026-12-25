const DAY = 86_400_000

/** Whole days left, counting a part of a day as one. Zero once it is over. */
export const daysLeft = (endsAt: string, now = Date.now()) => Math.max(0, Math.ceil((Date.parse(endsAt) - now) / DAY))

export const formatMonth = (date: string, language: string) =>
  new Intl.DateTimeFormat(language === 'bn' ? 'bn-BD' : 'en-GB', { month: 'long', year: 'numeric' }).format(new Date(date))

export const formatDate = (date: string, language: string) =>
  new Intl.DateTimeFormat(language === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long' }).format(new Date(date))
