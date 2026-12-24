import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import PostHeader from '.'

describe('PostHeader', () => {
  it('opens the post options', () => {
    const onMore = vi.fn()
    render(<PostHeader name="Rahim" date="2026-01-01T00:00:00Z" onMore={onMore} />)
    fireEvent.click(screen.getByRole('button', { name: 'Post options' }))
    expect(onMore).toHaveBeenCalledOnce()
  })
})
