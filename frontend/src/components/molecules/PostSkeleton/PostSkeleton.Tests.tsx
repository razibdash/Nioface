import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import PostSkeleton from '.'

describe('PostSkeleton', () => {
  it('announces that a post is loading', () => {
    render(<PostSkeleton />)
    expect(screen.getByRole('status', { name: 'Loading post' })).toBeInTheDocument()
  })
})
