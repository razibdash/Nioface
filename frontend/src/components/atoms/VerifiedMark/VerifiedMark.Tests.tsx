import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import VerifiedMark from '.'

describe('VerifiedMark', () => {
  it('has a text alternative', () => {
    render(<VerifiedMark />)
    expect(screen.getByRole('img', { name: 'Verified' })).toBeInTheDocument()
  })
})
