import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import WonTicket from '.'

describe('WonTicket', () => {
  it('shows the challenge and the result', () => {
    render(<WonTicket title="Quiz night" detail="October, 2nd" />)
    expect(screen.getByText('Quiz night')).toBeInTheDocument()
    expect(screen.getByText('October, 2nd')).toBeInTheDocument()
  })
})
