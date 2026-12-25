import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import { createStore } from '@/store'
import { signedIn } from '@/store/slices/authSlice'
import { fakeApi, makePost, me } from '@/test/fakeApi'
import ProfilePage from '.'

const member = { id: 'me', name: 'Nadia', accountType: 'STUDENT', campusVerified: true, stats: { posts: 50, likes: 1326, comments: 4 } }

function renderAt(path: string) {
  const store = createStore()
  store.dispatch(signedIn(me))
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/users/:id" element={<ProfilePage />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  )
}

describe('ProfilePage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    fakeApi([
      [/counts/, () => ({ body: {} })],
      [/users\/me/, () => ({ body: member })],
      [/users\/cafe/, () => ({ body: { ...member, id: 'cafe', name: 'Cafe', accountType: 'BUSINESS', campusVerified: false } })],
      [/feed/, () => ({ body: { items: [makePost('a')], nextCursor: null } })],
    ])
  })
  afterEach(() => vi.unstubAllGlobals())

  it('shows my pass, totals, posts and the way to edit and settings', async () => {
    renderAt('/profile')

    expect(await screen.findByRole('heading', { name: 'Nadia' })).toBeInTheDocument()
    expect(screen.getByText('1.3K')).toBeInTheDocument()
    expect(await screen.findByText('Post a')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Edit profile' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Settings' })).toBeEnabled()
    expect(screen.getByRole('link', { name: "What's on your mind, Nadia?" })).toBeInTheDocument()
  })

  it('shows a business without coins, and no way to post as them', async () => {
    renderAt('/users/cafe')

    expect(await screen.findByRole('heading', { name: 'Cafe' })).toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /What's on your mind/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Message' })).toBeEnabled()
    expect(screen.getByText('Followers')).toBeInTheDocument()
    const follow = screen.getByRole('button', { name: 'Follow' })
    await waitFor(() => expect(follow).toBeEnabled())
    fireEvent.click(follow)
    expect(await screen.findByRole('button', { name: 'Following' })).toBeInTheDocument()
  })

  it('handles an unknown user', async () => {
    renderAt('/users/99')
    expect(await screen.findByRole('heading', { name: 'User not found' })).toBeInTheDocument()
  })
})
