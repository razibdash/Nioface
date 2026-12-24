import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import StatusDot from '.'

describe('StatusDot', () => {
  it('says whether the user is online', () => {
    render(<StatusDot online />)
    expect(screen.getByRole('img', { name: 'Online' })).toBeInTheDocument()
  })
})
