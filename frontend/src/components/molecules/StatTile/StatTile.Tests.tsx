import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import StatTile from '.'

describe('StatTile', () => {
  it('pairs the number with its name', () => {
    render(
      <dl>
        <StatTile label="Views" value="2K" />
      </dl>,
    )
    expect(screen.getByRole('definition')).toHaveTextContent('2K')
    expect(screen.getByRole('term')).toHaveTextContent('Views')
  })
})
