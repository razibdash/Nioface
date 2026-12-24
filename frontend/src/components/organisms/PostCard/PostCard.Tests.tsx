import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import PostCard from '.'

describe('PostCard', () => {
  it('shows the post in the chosen language and reports a like', () => {
    const onLike = vi.fn()
    const noop = () => {}
    const post = { id: 'p', authorId: '1', text: 'Hello', createdAt: '2026-01-01T00:00:00Z', likes: 0, comments: 0, shares: 0, liked: false, saved: false }
    render(<PostCard post={post} author={{ id: '1', name: 'Rahim' }} onLike={onLike} onSave={noop} onAddComment={noop} onShare={noop} onMore={noop} />)
    expect(screen.getByText('Hello')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'লাইক' }))
    expect(onLike).toHaveBeenCalledOnce()
  })
})
