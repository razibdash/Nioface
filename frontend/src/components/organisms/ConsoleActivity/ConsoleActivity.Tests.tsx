import { render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { afterEach, expect, it, vi } from 'vitest'
import { createStore } from '@/store'
import { fakeApi } from '@/test/fakeApi'
import ConsoleActivity from '.'

afterEach(() => vi.unstubAllGlobals())

it('says when staff have done nothing', async () => {
  fakeApi([[/.*/, () => ({ body: { items: [], nextCursor: null } })]])
  render(
    <Provider store={createStore()}>
      <ConsoleActivity />
    </Provider>,
  )
  expect(await screen.findByText('এখনো কোনো কাজ রেকর্ড হয়নি।')).toBeInTheDocument()
})
