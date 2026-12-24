import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import UserChip from '.'

describe('UserChip', () => {
  it('shows the status only when it is known', () => {
    render(<UserChip name="Rahim" />)
    expect(screen.queryByRole('img', { name: /line$/ })).not.toBeInTheDocument()
  })
})
