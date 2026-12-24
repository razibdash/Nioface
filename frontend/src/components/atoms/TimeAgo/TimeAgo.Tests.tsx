import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import TimeAgo from '.'

describe('TimeAgo', () => {
  it('describes how long ago it was', () => {
    render(<TimeAgo date={new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()} />)
    expect(screen.getByText('2 hours ago')).toBeInTheDocument()
  })
})
