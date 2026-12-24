import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import CoinPill from '.'

describe('CoinPill', () => {
  it('shows the amount and says what it counts', () => {
    render(<CoinPill amount="1,240" label="Coins" />)
    expect(screen.getByText('1,240')).toBeInTheDocument()
    expect(screen.getByTitle('Coins')).toBeInTheDocument()
  })
})
