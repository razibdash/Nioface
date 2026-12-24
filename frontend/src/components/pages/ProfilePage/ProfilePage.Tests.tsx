import { act, fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import i18n from '@/i18n'
import { mockPosts } from '@/mocks/posts'
import { createStore } from '@/store'
import { signedIn } from '@/store/slices/authSlice'
import ProfilePage from '.'

const account = {
  id: 'me',
  email: 'nadia@du.ac.bd',
  name: 'Nadia',
  accountType: 'STUDENT' as const,
  campusVerified: true,
  createdAt: '2026-12-01T00:00:00Z',
}

function renderAt(path: string) {
  const store = createStore()
  store.dispatch(signedIn(account))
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
  beforeEach(() => i18n.changeLanguage('en'))

  it('shows my own new account, with a way to log out', () => {
    renderAt('/profile')

    expect(screen.getByRole('heading', { name: 'Nadia' })).toBeInTheDocument()
    expect(screen.getByText('Campus verified')).toBeInTheDocument()
    expect(screen.getByText('No posts yet')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Log out' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Edit profile' })).toBeDisabled()
  })

  it('shows a member\'s campus pass, won tickets and posts', () => {
    renderAt('/users/1')

    expect(screen.getByText('1,240')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: '760 coins to level 5' })).toHaveAttribute('aria-valuenow', '62')
    expect(screen.getByText('Best photo')).toBeInTheDocument()
    expect(screen.getByText('Notun camera kinlam.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Log out' })).not.toBeInTheDocument()
  })

  it('writes numbers and labels in Bangla', async () => {
    renderAt('/users/1')
    await act(() => i18n.changeLanguage('bn'))

    expect(screen.getByText('১,২৪০')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'জেতা টিকিট' })).toBeInTheDocument()
  })

  it('offers a friend request and a message on another profile', () => {
    renderAt('/users/2')
    fireEvent.click(screen.getByRole('button', { name: 'Add friend' }))
    expect(screen.getByRole('button', { name: 'Cancel request' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Message' })).toBeEnabled()
  })

  it('invites me to act when there is nothing to show yet', () => {
    renderAt('/users/3')
    expect(screen.getByText('No won tickets yet')).toBeInTheDocument()
    expect(screen.getByText('No posts yet')).toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add friend' })).toBeInTheDocument()
  })

  it('counts posts, likes and comments', () => {
    renderAt('/users/1')
    const total = (label: string) => screen.getByText(label, { selector: 'dt' }).parentElement

    expect(total('Posts')).toHaveTextContent('2')
    expect(total('Likes')).toHaveTextContent('1.3K')
    expect(total('Comments')).toHaveTextContent('46')
  })

  it('lets me post', () => {
    renderAt('/profile')
    fireEvent.change(screen.getByRole('textbox', { name: 'New post' }), { target: { value: 'Salam' } })
    fireEvent.click(screen.getByRole('button', { name: 'Post' }))

    expect(screen.getAllByRole('article')[0]).toHaveTextContent('Salam')
  })

  it('lets a student like and comment on a business post', () => {
    renderAt('/users/4')
    expect(screen.getByText('Business page')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Won tickets' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Like' }))
    expect(screen.getByText('211', { selector: 'span' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Comment' }))
    fireEvent.change(screen.getByRole('textbox', { name: 'Write a comment' }), { target: { value: 'Ashbo' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(screen.getByText('Ashbo')).toBeInTheDocument()
    expect(screen.getByText('19', { selector: 'span' })).toBeInTheDocument()
  })

  it('shows a long list of posts a few at a time', () => {
    const before = mockPosts.length
    const extra = Array.from({ length: 23 }, (_, i) => ({ ...mockPosts[1], id: `x${i}`, authorId: '1' }))
    mockPosts.push(...extra)

    try {
      renderAt('/users/1')
      expect(screen.getAllByRole('article')).toHaveLength(10)

      fireEvent.click(screen.getByRole('button', { name: 'Show more' }))
      expect(screen.getAllByRole('article')).toHaveLength(20)

      fireEvent.click(screen.getByRole('button', { name: 'Show more' }))
      expect(screen.getAllByRole('article')).toHaveLength(25)
      expect(screen.queryByRole('button', { name: 'Show more' })).not.toBeInTheDocument()
    } finally {
      mockPosts.length = before
    }
  })

  it('handles an unknown user', () => {
    renderAt('/users/99')
    expect(screen.getByRole('heading', { name: 'User not found' })).toBeInTheDocument()
  })
})
