import { config } from '@/config'

export class ApiError extends Error {
  status: number
  /** A stable name from the API, such as `invalid_code`. */
  code?: string

  constructor(status: number, code?: string) {
    super(`Request failed with status ${status}`)
    this.status = status
    this.code = code
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${config.apiUrl}${path}`, init)
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new ApiError(response.status, body.code)
  }
  // 202 and 204 carry no body.
  const text = await response.text()
  return (text ? JSON.parse(text) : undefined) as T
}

export const apiGet = <T>(path: string) => request<T>(path)

export const apiPost = <T>(path: string, body: object = {}) =>
  request<T>(path, {
    method: 'POST',
    // The API refuses changes without the second header, which other sites cannot send.
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'nioface' },
    body: JSON.stringify(body),
  })
