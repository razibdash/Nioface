import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import CommentItem from '.'

describe('CommentItem', () => {
  it('lets the reader reply', () => {
    const onReply = vi.fn()
    render(<CommentItem name="Karima" text="Nice" date="2026-01-01T00:00:00Z" onReply={onReply} />)
    fireEvent.click(screen.getByRole('button', { name: 'Reply' }))
    expect(onReply).toHaveBeenCalledOnce()
  })
})
