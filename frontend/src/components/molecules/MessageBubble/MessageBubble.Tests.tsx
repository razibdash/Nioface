import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import MessageBubble from '.'

describe('MessageBubble', () => {
  it('styles my own messages differently', () => {
    render(<MessageBubble text="Hi" date="2026-01-01T00:00:00Z" mine />)
    expect(screen.getByText('Hi')).toHaveClass('bg-primary')
  })
})
