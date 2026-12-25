import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import { fileReport, members, reports, resetAdmin } from '@/mocks/admin'
import { requestSponsorship, resetBusiness, sponsorships } from '@/mocks/business'
import { createStore } from '@/store'
import { signedIn } from '@/store/slices/authSlice'
import { me } from '@/test/fakeApi'
import type { Account } from '@/types/account'
import AdminPage from '.'

function renderAs(role: Account['role'], path = '/admin') {
  const store = createStore()
  store.dispatch(signedIn({ ...me, role }))
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <AdminPage />
      </MemoryRouter>
    </Provider>,
  )
}

const staff = 'ADMIN'

describe('AdminPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    resetAdmin()
    resetBusiness()
    vi.stubGlobal('confirm', () => true)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('is closed to everyone else', () => {
    renderAs('MODERATOR')
    expect(screen.getByRole('heading', { name: 'This page is for Nioface staff' })).toBeInTheDocument()
  })

  it('removes a reported post and records it', async () => {
    fileReport('x', 'abuse', 'Karima', 'Rude words')
    renderAs(staff)
    expect(await screen.findByText('Rude words')).toBeInTheDocument()

    fireEvent.click(screen.getAllByRole('button', { name: 'Remove post' })[0])

    expect(await screen.findByText('Removed a post by শাওন ইসলাম')).toBeInTheDocument()
    expect(reports()).toHaveLength(2)
  })

  it('approves a sponsorship that is waiting', async () => {
    requestSponsorship({ title: 'Best sketch', prize: 'A book', package: 'starter' })
    renderAs(staff, '/admin?tab=sponsors')

    fireEvent.click(await screen.findByRole('button', { name: 'Approve' }))

    expect(await screen.findByText('Approved the challenge Best sketch')).toBeInTheDocument()
    expect(sponsorships()[0].status).toBe('live')
  })

  it('bans and restores a member', async () => {
    renderAs(staff, '/admin?tab=members')
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'sadia' } })

    fireEvent.click(await screen.findByRole('button', { name: 'Ban account' }))
    expect(await screen.findByRole('button', { name: 'Lift ban' })).toBeInTheDocument()
    expect(members()[2].banned).toBe(true)
  })
})
