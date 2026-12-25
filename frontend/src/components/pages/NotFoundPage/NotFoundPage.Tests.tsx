import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'
import i18n from '@/i18n'
import NotFoundPage from '.'

describe('NotFoundPage', () => {
  it('leads back home', async () => {
    await i18n.changeLanguage('en')
    render(
      <MemoryRouter initialEntries={['/nowhere']}>
        <Routes>
          <Route path="/" element={<p>Home feed</p>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Go to home' }))
    expect(screen.getByText('Home feed')).toBeInTheDocument()
  })
})
