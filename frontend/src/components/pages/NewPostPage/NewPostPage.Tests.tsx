import { fireEvent, render, screen, within } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import { postExtras, resetPostExtras } from '@/mocks/postExtras'
import { createStore } from '@/store'
import { signedIn } from '@/store/slices/authSlice'
import { fakeApi, makePost, me } from '@/test/fakeApi'
import NewPostPage from '.'

const photo = new File(['x'], 'tea.png', { type: 'image/png' })

function renderPage(state?: object) {
  const store = createStore()
  store.dispatch(signedIn(me))
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[{ pathname: '/new', state }]}>
        <Routes>
          <Route path="/new" element={<NewPostPage />} />
          <Route path="/profile" element={<p>My profile</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  )
}

describe('NewPostPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    resetPostExtras()
  })
  afterEach(() => vi.unstubAllGlobals())

  it('previews the post while it is written, then goes back where it came from', async () => {
    fakeApi([[/POST .*posts$/, () => ({ status: 201, body: makePost('new', { text: 'Salam', mine: true }) })]])
    renderPage({ from: '/profile', photos: [photo] })
    const preview = screen.getByRole('region', { name: 'Preview' })

    expect(await within(preview).findByRole('img', { name: 'Photo 1 posted by Nadia' })).toBeInTheDocument()
    fireEvent.change(screen.getByRole('textbox', { name: 'New post' }), { target: { value: 'Salam' } })
    fireEvent.click(screen.getByRole('button', { name: '😊 Happy' }))
    expect(within(preview).getByText('Salam')).toBeInTheDocument()
    expect(within(preview).getByText('Feeling 😊 Happy')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Post' }))

    expect(await screen.findByText('My profile')).toBeInTheDocument()
    expect(postExtras().photos.new).toHaveLength(1)
    expect(postExtras().details.new).toEqual({ feeling: 'happy', place: '' })
  })

  it('keeps the text when the server does not take it', async () => {
    fakeApi([[/POST .*posts$/, () => ({ status: 500 })]])
    renderPage()

    const box = screen.getByRole('textbox', { name: 'New post' })
    fireEvent.change(box, { target: { value: 'Salam' } })
    fireEvent.click(screen.getByRole('button', { name: 'Post' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong')
    expect(box).toHaveValue('Salam')
  })
})
