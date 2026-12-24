import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import TextLink from '.'

describe('TextLink', () => {
  it('points to the route', () => {
    render(
      <MemoryRouter>
        <TextLink to="/profile">Rahim</TextLink>
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'Rahim' })).toHaveAttribute('href', '/profile')
  })
})
