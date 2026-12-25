import { render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { afterEach, expect, it, vi } from 'vitest'
import { createStore } from '@/store'
import { fakeApi } from '@/test/fakeApi'
import ConsoleBusiness from '.'

afterEach(() => vi.unstubAllGlobals())

it('marks the figures as estimates', async () => {
  fakeApi([[/.*/, () => ({ status: 500 })]])
  render(
    <Provider store={createStore()}>
      <ConsoleBusiness />
    </Provider>,
  )
  expect(await screen.findByText('সব লক্ষ্য আর আয়-খরচ business model-এর অনুমান, মাপা সংখ্যা নয়।')).toBeInTheDocument()
})
