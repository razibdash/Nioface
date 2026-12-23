import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import Navbar from '.'

describe('Navbar', () => {
  it('marks the link of the current page', () => {
    render(
      <MemoryRouter initialEntries={['/chat']}>
        <Navbar user={{ id: '1', name: 'Rahim' }} />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'Chat' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current')
  })
})
