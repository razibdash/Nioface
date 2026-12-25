import { render, screen } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import ErrorPage from '.'

function broken(): never {
  throw new Error('broken on purpose')
}

describe('ErrorPage', () => {
  afterEach(() => vi.restoreAllMocks())

  it('replaces a screen that broke', async () => {
    await i18n.changeLanguage('en')
    // The router and React both report the error; it is expected here.
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(<RouterProvider router={createMemoryRouter([{ path: '/', element: <p />, loader: broken, errorElement: <ErrorPage /> }])} />)

    expect(await screen.findByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument()
  })
})
