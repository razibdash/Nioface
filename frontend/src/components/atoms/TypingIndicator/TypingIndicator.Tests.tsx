import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import TypingIndicator from '.'

describe('TypingIndicator', () => {
  it('says who is typing', () => {
    render(<TypingIndicator name="Karima" />)
    expect(screen.getByRole('status', { name: 'Karima is typing' })).toBeInTheDocument()
  })
})
