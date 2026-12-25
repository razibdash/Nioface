import { render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { afterEach, expect, it, vi } from 'vitest'
import { createStore } from '@/store'
import { fakeApi } from '@/test/fakeApi'
import ConsoleOverview from '.'

afterEach(() => vi.unstubAllGlobals())

it('says when the numbers cannot be read', async () => {
  fakeApi([[/.*/, () => ({ status: 500 })]])
  render(
    <Provider store={createStore()}>
      <ConsoleOverview />
    </Provider>,
  )
  expect(await screen.findByText('সংখ্যাগুলো আনা গেল না। পাতাটা আবার খুলে দেখুন।')).toBeInTheDocument()
})
