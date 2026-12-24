import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Spinner from '.'

describe('Spinner', () => {
  it('announces itself to screen readers', () => {
    render(<Spinner />)
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument()
  })
})
