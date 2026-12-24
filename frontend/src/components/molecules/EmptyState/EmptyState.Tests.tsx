import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import EmptyState from '.'

describe('EmptyState', () => {
  it('has no button without an action', () => {
    render(<EmptyState icon="chat" title="No messages yet" />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
