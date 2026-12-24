import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Card from '.'

describe('Card', () => {
  it('shows its content', () => {
    render(<Card>Hello</Card>)
    expect(screen.getByText('Hello')).toBeInTheDocument()
  })
})
