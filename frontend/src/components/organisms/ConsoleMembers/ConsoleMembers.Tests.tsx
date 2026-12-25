import { render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { afterEach, expect, it, vi } from 'vitest'
import { createStore } from '@/store'
import { fakeApi } from '@/test/fakeApi'
import ConsoleMembers from '.'

afterEach(() => vi.unstubAllGlobals())

it('says when nobody matches', async () => {
  fakeApi([[/.*/, () => ({ body: { items: [], nextCursor: null } })]])
  render(
    <Provider store={createStore()}>
      <ConsoleMembers />
    </Provider>,
  )
  expect(await screen.findByText('কাউকে পাওয়া যায়নি।')).toBeInTheDocument()
})
