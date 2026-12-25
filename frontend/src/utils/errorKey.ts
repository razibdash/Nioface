import { ApiError } from '@/services/apiClient'

const known = ['invalid_credentials', 'invalid_code', 'too_many_attempts', 'weak_password', 'underage', 'invalid_request', 'banned'] as const

/** The translation key that explains a failed request. */
export function errorKey(error: unknown) {
  if (error instanceof ApiError) {
    const code = known.find((name) => name === error.code)
    if (code) return `errors.${code}` as const
    if (error.status === 429) return 'errors.too_many_attempts' as const
  }
  return 'errors.unknown' as const
}
