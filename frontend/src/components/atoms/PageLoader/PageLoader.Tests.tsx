import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import PageLoader from '.'

describe('PageLoader', () => {
  it('tells screen readers that something is loading', () => {
    render(<PageLoader label="Loading…" />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading…')
  })
})
