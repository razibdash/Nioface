import { render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { expect, it } from 'vitest'
import { createStore } from '@/store'
import ConsoleSignIn from '.'

it('has its own sign-in form', () => {
  render(
    <Provider store={createStore()}>
      <ConsoleSignIn />
    </Provider>,
  )
  expect(screen.getByRole('heading', { name: 'সুপার অ্যাডমিন কনসোল' })).toBeInTheDocument()
})
