import { act, fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import { resetNotifications } from '@/mocks/notifications'
import { createStore } from '@/store'
import NotificationsPage from '.'

const renderPage = () =>
  render(
    <Provider store={createStore()}>
      <MemoryRouter>
        <NotificationsPage />
      </MemoryRouter>
    </Provider>,
  )

describe('NotificationsPage', () => {
  beforeEach(async () => {
    vi.useFakeTimers()
    resetNotifications()
    await i18n.changeLanguage('en')
  })
  afterEach(() => void vi.useRealTimers())

  const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

  it('shows many likes as one line and leaves out anything over a week old', async () => {
    renderPage()
    await wait(500)

    expect(screen.getByText('রাজীব, সজীব and 7 others')).toBeInTheDocument()
    expect(screen.queryByText('সুমি')).not.toBeInTheDocument()
  })

  it('adds what arrives while open, and marks everything read', async () => {
    renderPage()
    await wait(500)
    const before = screen.getAllByRole('img', { name: 'Unread' }).length

    fireEvent.click(screen.getByRole('button', { name: 'Mark all as read' }))
    await wait(100)
    expect(screen.queryByRole('img', { name: 'Unread' })).not.toBeInTheDocument()
    expect(before).toBeGreaterThan(0)

    await wait(21_000)
    expect(screen.getAllByRole('img', { name: 'Unread' })).toHaveLength(1)
  })
})
