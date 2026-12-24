import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Badge from '.'

describe('Badge', () => {
  it('caps large numbers', () => {
    render(<Badge count={120} />)
    expect(screen.getByText('99+')).toBeInTheDocument()
  })

  it('is hidden at zero', () => {
    const { container } = render(<Badge count={0} />)
    expect(container).toBeEmptyDOMElement()
  })
})
