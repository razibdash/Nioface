import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import { createStore } from '@/store'
import { fakeApi, makePost } from '@/test/fakeApi'
import SearchPage from '.'

const person = { id: 'u1', name: 'Karima Akter', accountType: 'STUDENT', verified: true }

const renderAt = (path: string) =>
  render(
    <Provider store={createStore()}>
      <MemoryRouter initialEntries={[path]}>
        <SearchPage />
      </MemoryRouter>
    </Provider>,
  )

describe('SearchPage', () => {
  beforeEach(() => i18n.changeLanguage('en'))
  afterEach(() => vi.unstubAllGlobals())

  const type = (value: string) => fireEvent.change(screen.getByRole('searchbox'), { target: { value } })

  it('waits for typing to stop, then shows people and posts', async () => {
    const fetch = fakeApi([[/search/, () => ({ body: { people: [person], posts: [makePost('a')], nextOffset: null } })]])
    renderAt('/search')

    for (const value of ['k', 'ka', 'kar', 'karima']) type(value)
    expect(await screen.findByRole('link', { name: /Karima Akter/ })).toHaveAttribute('href', '/users/u1')
    expect(screen.getByText('Post a')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(fetch.mock.calls[0][0]).toContain('q=karima')
  })

  it('likes a post in the results at once', async () => {
    fakeApi([
      [/PUT/, () => ({ status: 204 })],
      [/search/, () => ({ body: { people: [], posts: [makePost('a', { likes: 41 })], nextOffset: null } })],
    ])
    renderAt('/search?q=post')

    fireEvent.click(await screen.findByRole('button', { name: 'Like' }))
    expect(await screen.findByText('42')).toBeInTheDocument()
  })

  it('says when nothing matches, and remembers searches', async () => {
    fakeApi([[/search/, () => ({ body: { people: [], posts: [], nextOffset: null } })]])
    renderAt('/search')

    type('zzzz')
    expect(await screen.findByText('Nothing found for “zzzz”')).toBeInTheDocument()

    fireEvent.submit(screen.getByRole('search'))
    type('')
    expect(await screen.findByRole('button', { name: 'zzzz' })).toBeInTheDocument()
  })
})
