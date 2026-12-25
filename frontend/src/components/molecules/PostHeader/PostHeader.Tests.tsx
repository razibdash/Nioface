import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import PostHeader from '.'

describe('PostHeader', () => {
  it('links the name and the time, and keeps room for a menu', () => {
    render(
      <MemoryRouter>
        <PostHeader name="Rahim" date="2026-01-01T00:00:00Z" href="/users/1" dateHref="/posts/2" trailing={<button>menu</button>} />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'Rahim' })).toHaveAttribute('href', '/users/1')
    expect(screen.getAllByRole('link')[1]).toHaveAttribute('href', '/posts/2')
    expect(screen.getByRole('button', { name: 'menu' })).toBeInTheDocument()
  })
})
