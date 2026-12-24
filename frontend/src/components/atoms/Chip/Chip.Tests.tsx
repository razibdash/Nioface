import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Chip from '.'

describe('Chip', () => {
  it('shows whether it is selected', () => {
    render(
      <Chip selected onClick={() => {}}>
        People
      </Chip>,
    )
    expect(screen.getByRole('button', { name: 'People' })).toHaveAttribute('aria-pressed', 'true')
  })
})
