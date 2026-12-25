import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import { postExtras, resetPostExtras } from '@/mocks/postExtras'
import { createStore } from '@/store'
import { signedIn } from '@/store/slices/authSlice'
import { fakeApi, makePost, me } from '@/test/fakeApi'
import PostPage from '.'

function renderAt(id: string) {
  const store = createStore()
  store.dispatch(signedIn(me))
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[`/posts/${id}`]}>
        <Routes>
          <Route path="/posts/:id" element={<PostPage />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  )
}

describe('PostPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    resetPostExtras()
    fakeApi([
      [/comments/, () => ({ body: [{ id: 'c', name: 'Rafi', text: 'Nice one', createdAt: '2026-12-01T00:00:00Z' }] })],
      [/PUT .*like/, () => ({ status: 204 })],
      [/posts\/a$/, () => ({ body: makePost('a', { likes: 41 }) })],
    ])
  })
  afterEach(() => vi.unstubAllGlobals())

  it('shows the post with its comments open, and likes it', async () => {
    renderAt('a')

    expect(await screen.findByText('Post a')).toBeInTheDocument()
    expect(await screen.findByText('Nice one')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Like' }))
    expect(await screen.findByText('42')).toBeInTheDocument()
  })

  it('saves, shares the link and reports', async () => {
    const writeText = vi.fn(async () => {})
    vi.stubGlobal('navigator', { ...navigator, share: undefined, clipboard: { writeText } })
    renderAt('a')

    fireEvent.click(await screen.findByRole('button', { name: 'Save' }))
    expect(await screen.findByRole('button', { name: 'Save', pressed: true })).toBeInTheDocument()
    expect(postExtras().saved).toEqual(['a'])

    fireEvent.click(screen.getByRole('button', { name: 'Share' }))
    expect(await screen.findByText('Link copied')).toBeInTheDocument()
    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/posts/a`)

    fireEvent.click(screen.getByRole('button', { name: 'Post options' }))
    fireEvent.click(screen.getByRole('button', { name: 'Report post' }))
    fireEvent.click(screen.getByRole('radio', { name: 'Something else' }))
    fireEvent.click(screen.getByRole('button', { name: 'Send report' }))
    expect(await screen.findByText(/Your report was noted/)).toBeInTheDocument()
  })

  it('says so when the post is gone', async () => {
    renderAt('missing')
    expect(await screen.findByRole('heading', { name: 'This post is no longer here' })).toBeInTheDocument()
  })
})
