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

/** A request that changes something. The API refuses it without `X-Requested-With`, which other sites cannot send. */
export const apiSend = <T>(method: 'POST' | 'PUT' | 'DELETE', path: string, body?: object, headers?: Record<string, string>) =>
  request<T>(path, {
    method,
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'nioface', ...headers },
    body: body && JSON.stringify(body),
  })

export const apiPost = <T>(path: string, body: object = {}) => apiSend<T>('POST', path, body)
