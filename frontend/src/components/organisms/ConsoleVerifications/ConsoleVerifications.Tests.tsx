import { render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { afterEach, expect, it, vi } from 'vitest'
import { createStore } from '@/store'
import { fakeApi } from '@/test/fakeApi'
import ConsoleVerifications from '.'

afterEach(() => vi.unstubAllGlobals())

it('says when nothing is waiting', async () => {
  fakeApi([[/.*/, () => ({ body: { items: [], nextCursor: null } })]])
  render(
    <Provider store={createStore()}>
      <ConsoleVerifications />
    </Provider>,
  )
  expect(await screen.findByText('যাচাইয়ের কোনো আবেদন অপেক্ষায় নেই।')).toBeInTheDocument()
})
