import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import i18n from '@/i18n'
import { profileDetails, resetSettings } from '@/mocks/settings'
import { createStore } from '@/store'
import { signedIn } from '@/store/slices/authSlice'
import { me } from '@/test/fakeApi'
import EditProfilePage from '.'

function renderPage() {
  const store = createStore()
  store.dispatch(signedIn(me))
  render(
    <Provider store={store}>
      <MemoryRouter>
        <EditProfilePage />
      </MemoryRouter>
    </Provider>,
  )
}

describe('EditProfilePage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    resetSettings()
  })

  it('shows the pass changing and saves', async () => {
    renderPage()
    const save = await screen.findByRole('button', { name: 'Save changes' })
    expect(save).toBeDisabled()

    fireEvent.change(screen.getByLabelText('About you'), { target: { value: ' Chai and code ' } })
    fireEvent.change(screen.getByLabelText('University'), { target: { value: 'DU' } })
    expect(screen.getByText('Chai and code', { selector: 'p' })).toBeInTheDocument()
    expect(screen.getByText('DU')).toBeInTheDocument()

    fireEvent.click(save)

    expect(await screen.findByRole('status')).toHaveTextContent('Saved')
    expect(profileDetails()).toMatchObject({ name: 'Nadia', bio: 'Chai and code', campus: 'DU' })
  })

  it('does not save a name that is too short, or take a file that is not a picture', async () => {
    renderPage()
    fireEvent.change(await screen.findByLabelText('Your name'), { target: { value: 'N' } })

    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled()

    const file = new File(['x'], 'notes.txt', { type: 'text/plain' })
    fireEvent.change(screen.getByLabelText('Choose a photo'), { target: { files: [file] } })
    expect(screen.getByRole('alert')).toHaveTextContent('5 MB')
  })
})
