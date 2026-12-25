import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ThemeProvider from '@/context/ThemeProvider'
import i18n from '@/i18n'
import { resetSettings, userSettings } from '@/mocks/settings'
import { createStore } from '@/store'
import { signedIn } from '@/store/slices/authSlice'
import { fakeApi, me } from '@/test/fakeApi'
import SettingsPage from '.'

function renderPage() {
  const store = createStore()
  store.dispatch(signedIn(me))
  render(
    <Provider store={store}>
      <ThemeProvider>
        <MemoryRouter>
          <SettingsPage />
        </MemoryRouter>
      </ThemeProvider>
    </Provider>,
  )
  return store
}

describe('SettingsPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    resetSettings()
    // The theme asks for the system's choice, which jsdom does not have.
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
  })
  afterEach(() => vi.unstubAllGlobals())

  it('keeps a changed switch and a changed audience', async () => {
    renderPage()
    const likes = await screen.findByRole('switch', { name: 'Likes' })

    fireEvent.click(likes)
    expect(await screen.findByRole('switch', { name: 'Likes', checked: false })).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('radio', { name: 'No one' })[0])

    await vi.waitFor(() => expect(userSettings().messagesFrom).toBe('nobody'))
    expect(userSettings().notify.likes).toBe(false)
  })

  it('logs out and forgets the changes', async () => {
    fakeApi([[/logout/, () => ({ status: 204 })]])
    const store = renderPage()

    fireEvent.click(await screen.findByRole('switch', { name: 'Likes' }))
    fireEvent.click(screen.getByRole('button', { name: 'Log out' }))

    await vi.waitFor(() => expect(store.getState().auth.account).toBeNull())
    expect(userSettings().notify.likes).toBe(true)
  })
})
