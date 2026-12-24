import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import CampusPass from '.'

describe('CampusPass', () => {
  it('leaves out what a person does not have', () => {
    render(<CampusPass name="Sajid" details={[]} />)
    expect(screen.getByRole('heading', { name: 'Sajid' })).toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })
})
