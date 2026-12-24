import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ProfileAbout from '.'

describe('ProfileAbout', () => {
  it('shows the joining month', () => {
    render(<ProfileAbout user={{ id: '1', name: 'Rahim', joinedAt: '2026-01-15T00:00:00Z' }} />)
    expect(screen.getByText('Joined January 2026')).toBeInTheDocument()
  })
})
