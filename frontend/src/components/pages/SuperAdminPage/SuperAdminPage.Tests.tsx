import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import { createStore } from '@/store'
import { signedIn, signedOut } from '@/store/slices/authSlice'
import { fakeApi, me } from '@/test/fakeApi'
import type { Account } from '@/types/account'
import SuperAdminPage from '.'

const stats = {
  totals: { users: 1234, newUsers: 12, verifiedStudents: 40, banned: 1, posts: 500, comments: 60, likes: 900, pendingVerifications: 2 },
  accountTypes: [{ type: 'STUDENT', count: 1000 }, { type: 'GENERAL', count: 234 }],
  campuses: [{ name: 'BUET', students: 40 }, { name: 'DU', students: 0 }],
  days: [{ date: '2026-12-26', users: 3, posts: 4, comments: 5, likes: 6 }],
  generatedAt: '2026-12-26T00:00:00Z',
}
const member = { id: 'u1', name: 'Shaon', email: 'shaon@example.com', role: 'USER', banned: false }

function renderAs(role: Account['role'] | null, path = '/super-admin') {
  const store = createStore()
  store.dispatch(role ? signedIn({ ...me, role }) : signedOut())
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <SuperAdminPage />
      </MemoryRouter>
    </Provider>,
  )
  return store
}

describe('SuperAdminPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    vi.stubGlobal('confirm', () => true)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('asks a signed-out visitor to sign in, and opens for a super admin', async () => {
    fakeApi([
      [/POST .*auth\/login/, () => ({ body: { ...me, role: 'SUPER_ADMIN' } })],
      [/admin\/stats/, () => ({ body: stats })],
    ])
    renderAs(null)

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'a@b.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret12' } })
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByText('1,234')).toBeInTheDocument()
  })

  it('stays closed to an admin', () => {
    renderAs('ADMIN')
    expect(screen.getByRole('alert')).toHaveTextContent('This account is not a super admin.')
  })

  it('compares the business model with what exists', async () => {
    fakeApi([[/admin\/stats/, () => ({ body: stats })]])
    renderAs('SUPER_ADMIN', '/super-admin?view=business')

    expect(await screen.findByRole('meter', { name: 'Campuses with students' })).toHaveAttribute('aria-valuenow', '1')
    fireEvent.click(screen.getByRole('button', { name: 'Hopeful' }))
    expect(screen.getByRole('meter', { name: 'Campuses with students' })).toHaveAttribute('aria-valuemax', '12')
  })

  it('bans a member through the API', async () => {
    const fetch = fakeApi([
      [/GET .*admin\/members/, () => ({ body: { items: [member], nextCursor: null } })],
      [/PUT .*admin\/members\/u1\/ban/, () => ({ status: 204 })],
    ])
    renderAs('SUPER_ADMIN', '/super-admin?view=members')

    fireEvent.click(await screen.findByRole('button', { name: 'Ban' }))

    await vi.waitFor(() => expect(fetch.mock.calls.some(([url, init]) => init?.method === 'PUT' && url.endsWith('/ban'))).toBe(true))
  })
})
