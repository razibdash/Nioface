const KEY = 'recent-searches'
const LIMIT = 6

export function recentSearches(): string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(stored) ? stored.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}

export function rememberSearch(query: string) {
  localStorage.setItem(KEY, JSON.stringify([query, ...recentSearches().filter((item) => item !== query)].slice(0, LIMIT)))
}

export const forgetSearches = () => localStorage.removeItem(KEY)
