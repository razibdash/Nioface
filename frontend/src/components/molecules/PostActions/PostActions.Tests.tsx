import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import PostActions from '.'

describe('PostActions', () => {
  it('shows the like state and reports a click', () => {
    const onLike = vi.fn()
    const noop = () => {}
    render(
      <PostActions liked saved={false} likes={1200} comments={3} shares={1}
        onLike={onLike} onComment={noop} onShare={noop} onSave={noop} />,
    )
    const like = screen.getByRole('button', { name: 'Like' })
    expect(like).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(like)
    expect(onLike).toHaveBeenCalledOnce()
    expect(screen.getByText('1.2K')).toBeInTheDocument()
  })
})
