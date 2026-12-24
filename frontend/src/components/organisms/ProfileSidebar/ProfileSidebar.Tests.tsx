import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import ProfileSidebar from '.'

describe('ProfileSidebar', () => {
  it('links to friends and opens the full lists', () => {
    const onSeeFriends = vi.fn()
    render(
      <MemoryRouter>
        <ProfileSidebar user={{ id: '1', name: 'Rahim' }} friends={[{ id: '2', name: 'Karima' }]} photos={[]} onSeePhotos={() => {}} onSeeFriends={onSeeFriends} />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: /Karima/ })).toHaveAttribute('href', '/users/2')
    fireEvent.click(screen.getByRole('button', { name: 'See all friends' }))
    expect(onSeeFriends).toHaveBeenCalledOnce()
  })
})
