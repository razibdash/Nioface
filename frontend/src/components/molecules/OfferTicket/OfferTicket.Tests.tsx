import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import OfferTicket from '.'

describe('OfferTicket', () => {
  it('shows the offer and its tear-off end', () => {
    render(<OfferTicket title="Free tea" detail="With a meal" note="Until Friday" stub={<button>Take</button>} />)

    expect(screen.getByRole('heading', { name: 'Free tea' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Take' })).toBeInTheDocument()
  })
})
