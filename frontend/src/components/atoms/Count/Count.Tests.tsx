import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Count from '.'

describe('Count', () => {
  it('shortens large numbers', () => {
    render(<Count value={1200} />)
    expect(screen.getByText('1.2K')).toBeInTheDocument()
  })
})
