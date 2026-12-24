import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Heading from '.'

describe('Heading', () => {
  it('renders the requested level', () => {
    render(<Heading level={1}>Profile</Heading>)
    expect(screen.getByRole('heading', { level: 1, name: 'Profile' })).toBeInTheDocument()
  })
})
