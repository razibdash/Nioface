import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createStore } from '@/store'
import { fakeApi } from '@/test/fakeApi'
import SearchBox from '.'

describe('SearchBox', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('suggests people while typing and closes with Escape', async () => {
    fakeApi([[/type=people/, () => ({ body: { people: [{ id: 'u1', name: 'করিমা', accountType: 'STUDENT', verified: false }], posts: [], nextOffset: null } })]])
    render(
      <Provider store={createStore()}>
        <MemoryRouter>
          <SearchBox />
        </MemoryRouter>
      </Provider>,
    )
    const box = screen.getByRole('searchbox')

    fireEvent.change(box, { target: { value: 'করি' } })
    expect(await screen.findByRole('link', { name: /করিমা.*স্টুডেন্ট/ })).toHaveAttribute('href', '/users/u1')

    fireEvent.keyDown(box, { key: 'Escape' })
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})
