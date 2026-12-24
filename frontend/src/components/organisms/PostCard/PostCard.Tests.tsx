import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import PostCard from '.'

const post = {
  id: 'p',
  text: 'Hello',
  createdAt: '2026-01-01T00:00:00Z',
  author: { id: '1', name: 'Rahim', accountType: 'STUDENT' as const, verified: true },
  likes: 0,
  comments: 0,
  liked: false,
  mine: false,
}

describe('PostCard', () => {
  it('shows the post in the chosen language and reports a like', () => {
    const onLike = vi.fn()
    render(<PostCard post={post} onLike={onLike} onAddComment={() => {}} />)

    expect(screen.getByText('Hello')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'লাইক' }))
    expect(onLike).toHaveBeenCalledOnce()
  })

  it('offers no delete on someone else\'s post', () => {
    render(<PostCard post={post} onLike={() => {}} onAddComment={() => {}} />)
    expect(screen.queryByRole('button', { name: 'পোস্ট মুছুন' })).not.toBeInTheDocument()
  })
})
