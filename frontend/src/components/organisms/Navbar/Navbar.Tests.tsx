import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import i18n from '@/i18n'
import Navbar from '.'

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Navbar />
    </MemoryRouter>,
  )
}

describe('Navbar', () => {
  it('marks the link of the current page', () => {
    renderAt('/chat')

    expect(screen.getByRole('link', { name: 'চ্যাট' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'হোম' })).not.toHaveAttribute('aria-current')
  })

  it('shows the menu names in the chosen language', async () => {
    renderAt('/')

    await act(() => i18n.changeLanguage('en'))

    for (const name of ['Home', 'Challenges', 'New post', 'Chat', 'Me', 'Search', 'Friends', 'Notifications']) {
      expect(screen.getByRole('link', { name })).toBeInTheDocument()
    }
  })
})
