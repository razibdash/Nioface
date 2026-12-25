import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import { createStore } from '@/store'
import { signedIn } from '@/store/slices/authSlice'
import { fakeApi, makePost, me } from '@/test/fakeApi'
import FeedPage from '.'

function renderFeed() {
  const store = createStore()
  store.dispatch(signedIn(me))
  render(
    <Provider store={store}>
      <MemoryRouter>
        <FeedPage />
      </MemoryRouter>
    </Provider>,
  )
}

const counts: [RegExp, () => { body: unknown }] = [/counts/, () => ({ body: {} })]

describe('FeedPage', () => {
  beforeEach(() => i18n.changeLanguage('en'))
  afterEach(() => vi.unstubAllGlobals())

  it('shows skeletons, then asks for the next page with the cursor', async () => {
    const fetch = fakeApi([
      counts,
      [/cursor=b/, () => ({ body: { items: [makePost('a')], nextCursor: null } })],
      [/feed/, () => ({ body: { items: [makePost('c'), makePost('b')], nextCursor: 'b' } })],
    ])
    renderFeed()

    expect(screen.getAllByRole('status', { name: 'Loading post' })).toHaveLength(3)
    expect(await screen.findByText('Post c')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Show more' }))
    expect(await screen.findByText('Post a')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(3)
    expect(screen.queryByRole('button', { name: 'Show more' })).not.toBeInTheDocument()
    expect(fetch.mock.calls.some(([url]) => url.includes('cursor=b'))).toBe(true)
  })

  it('shows a like at once and takes it back when the server refuses', async () => {
    let refuse = () => {}
    const fetch = fakeApi([
      counts,
      [/PUT .*like/, () => new Promise((resolve) => (refuse = () => resolve({ status: 500 })))],
      [/feed/, () => ({ body: { items: [makePost('a', { likes: 41 })], nextCursor: null } })],
    ])
    renderFeed()

    const like = await screen.findByRole('button', { name: 'Like' })
    fireEvent.click(like)
    expect(await screen.findByText('42')).toBeInTheDocument()

    refuse()
    expect(await screen.findByText('41')).toBeInTheDocument()
    expect(fetch.mock.calls.some(([, init]) => init?.method === 'PUT')).toBe(true)
  })

  it('leads to the writing page, and offers to delete only my own post', async () => {
    fakeApi([counts, [/feed/, () => ({ body: { items: [makePost('a', { mine: true })], nextCursor: null } })]])
    renderFeed()
    await screen.findByText('Post a')

    expect(screen.getByRole('link', { name: "What's on your mind, Nadia?" })).toHaveAttribute('href', '/new')
    fireEvent.click(screen.getByRole('button', { name: 'Post options' }))
    expect(screen.getByRole('button', { name: 'Delete post' })).toBeInTheDocument()
  })

  it('has a campus tab for verified students', async () => {
    const fetch = fakeApi([
      counts,
      [/campus=true/, () => ({ body: { items: [makePost('uni')], nextCursor: null } })],
      [/feed/, () => ({ body: { items: [makePost('a')], nextCursor: null } })],
    ])
    renderFeed()
    await screen.findByText('Post a')

    fireEvent.click(screen.getByRole('button', { name: 'Campus' }))

    expect(await screen.findByText('Post uni')).toBeInTheDocument()
    expect(screen.queryByText('Post a')).not.toBeInTheDocument()
    expect(fetch.mock.calls.some(([url]) => url.includes('campus=true'))).toBe(true)
  })

  it('offers another try when loading fails', async () => {
    let fail = true
    fakeApi([counts, [/feed/, () => (fail ? { status: 500 } : { body: { items: [makePost('a')], nextCursor: null } })]])
    renderFeed()

    const retry = await screen.findByRole('button', { name: 'Try again' })
    fail = false
    fireEvent.click(retry)
    expect(await screen.findByText('Post a')).toBeInTheDocument()
  })
})
