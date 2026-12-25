import { render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import { resetPostExtras, setSaved } from '@/mocks/postExtras'
import { createStore } from '@/store'
import { fakeApi, makePost } from '@/test/fakeApi'
import SavedPage from '.'

const renderPage = () =>
  render(
    <Provider store={createStore()}>
      <MemoryRouter>
        <SavedPage />
      </MemoryRouter>
    </Provider>,
  )

describe('SavedPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    resetPostExtras()
  })
  afterEach(() => vi.unstubAllGlobals())

  it('lists what was saved, newest first', async () => {
    fakeApi([[/posts\/a$/, () => ({ body: makePost('a') })], [/posts\/b$/, () => ({ body: makePost('b') })]])
    setSaved('a', true)
    setSaved('b', true)
    renderPage()

    await screen.findByText('Post a')
    await screen.findByText('Post b')
    expect(screen.getAllByRole('article')[0]).toHaveTextContent('Post b')
  })

  it('says how to save when nothing is saved', async () => {
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Nothing saved yet' })).toBeInTheDocument()
  })
})
