import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ForgotPasswordPage from '@/components/pages/ForgotPasswordPage'
import LoginPage from '@/components/pages/LoginPage'
import SignupPage from '@/components/pages/SignupPage'
import ThemeProvider from '@/context/ThemeProvider'
import i18n from '@/i18n'
import { createStore } from '@/store'
import { GuestOnly, RequireAuth } from './guards'
import SessionRoot from './SessionRoot'

const account = { id: '1', email: 'rahim@du.ac.bd', name: 'Rahim', accountType: 'STUDENT', campusVerified: true, createdAt: '' }
const reply = (status: number, body?: object) => new Response(body ? JSON.stringify(body) : null, { status })
const api = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>()

function renderAt(path: string) {
  const router = createMemoryRouter(
    [
      {
        element: <SessionRoot />,
        children: [
          {
            element: <GuestOnly />,
            children: [
              { path: '/login', element: <LoginPage /> },
              { path: '/signup', element: <SignupPage /> },
              { path: '/forgot', element: <ForgotPasswordPage /> },
            ],
          },
          { element: <RequireAuth />, children: [{ path: '/', element: <p>Members only</p> }] },
        ],
      },
    ],
    { initialEntries: [path] },
  )
  render(
    <Provider store={createStore()}>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </Provider>,
  )
}

const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

describe('sign-in pages', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    api.mockReset()
    api.mockResolvedValueOnce(reply(401, { code: 'unauthorized' })) // nobody is signed in
    vi.stubGlobal('fetch', api)
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
  })
  afterEach(() => vi.unstubAllGlobals())

  it('sends a visitor to log in, then back to the page they wanted', async () => {
    renderAt('/')
    await screen.findByRole('heading', { name: 'Welcome back' })

    api.mockResolvedValueOnce(reply(200, account))
    type('Email', 'rahim@du.ac.bd')
    type('Password', 'a long secret')
    press('Log in')

    expect(await screen.findByText('Members only')).toBeInTheDocument()
    expect(api.mock.lastCall![1]?.headers).toMatchObject({ 'X-Requested-With': 'nioface' })
  })

  it('does not ask to log in again when the server is only busy', async () => {
    api.mockReset()
    api.mockResolvedValueOnce(reply(429))
    renderAt('/')

    expect(await screen.findByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument()
  })

  it('explains a wrong password', async () => {
    renderAt('/login')
    await screen.findByRole('button', { name: 'Log in' })

    api.mockResolvedValueOnce(reply(401, { code: 'invalid_credentials' }))
    type('Email', 'rahim@du.ac.bd')
    type('Password', 'wrong')
    press('Log in')

    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password.')
  })

  it('tells a banned person why sign-in failed', async () => {
    renderAt('/login')
    await screen.findByRole('button', { name: 'Log in' })

    api.mockResolvedValueOnce(reply(403, { code: 'banned' }))
    type('Email', 'rahim@du.ac.bd')
    type('Password', 'a long secret')
    press('Log in')

    expect(await screen.findByRole('alert')).toHaveTextContent('This account is banned.')
  })

  it('signs up in two steps', async () => {
    renderAt('/signup')
    await screen.findByRole('button', { name: 'Next step' })

    type('Your name', 'Rahim')
    type('Email', 'rahim@du.ac.bd')
    type('Password', 'a long secret')
    type('Date of birth', '2000-05-01')
    api.mockResolvedValueOnce(reply(202))
    press('Next step')

    await screen.findByLabelText('6-digit code')
    type('6-digit code', '123456')
    api.mockResolvedValueOnce(reply(201, account))
    press('Verify')

    expect(await screen.findByText('Members only')).toBeInTheDocument()
    expect(JSON.parse(String(api.mock.lastCall![1]?.body))).toEqual({
      email: 'rahim@du.ac.bd',
      password: 'a long secret',
      code: '123456',
    })
  })

  it('changes a forgotten password with a code', async () => {
    renderAt('/forgot')
    await screen.findByRole('button', { name: 'Send code' })

    type('Email', 'rahim@du.ac.bd')
    api.mockResolvedValueOnce(reply(202))
    press('Send code')

    await screen.findByLabelText('6-digit code')
    type('6-digit code', '123456')
    type('New password', 'another secret')
    api.mockResolvedValueOnce(reply(204))
    press('Change password')

    expect(await screen.findByText('Password changed. Log in with the new one.')).toBeInTheDocument()
  })
})
