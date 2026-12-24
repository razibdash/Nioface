import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import FriendList from '.'

describe('FriendList', () => {
  it('links each friend to their profile', () => {
    render(
      <MemoryRouter>
        <FriendList friends={[{ id: '2', name: 'Karima' }]} />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link')).toHaveAttribute('href', '/users/2')
  })
})
