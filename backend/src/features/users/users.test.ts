import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as repository from './users.repository.js'
import { listUsers } from './users.service.js'

vi.mock('./users.repository.js')

const user = (id: string) => ({ id, name: id, createdAt: new Date(0) })

describe('listUsers', () => {
  beforeEach(() => vi.resetAllMocks())

  it('gives a cursor when more users exist', async () => {
    vi.mocked(repository.findPage).mockResolvedValue([user('c'), user('b'), user('a')])
    const page = await listUsers(2)
    expect(page.items).toHaveLength(2)
    expect(page.nextCursor).toBe('b')
  })

  it('gives no cursor on the last page', async () => {
    vi.mocked(repository.findPage).mockResolvedValue([user('a')])
    expect((await listUsers(2)).nextCursor).toBeNull()
  })
})
