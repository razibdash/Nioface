import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Select from '.'

describe('Select', () => {
  it('lists the options', () => {
    render(<Select aria-label="Audience" options={[{ value: 'public', label: 'Public' }]} />)
    expect(screen.getByRole('option', { name: 'Public' })).toHaveValue('public')
  })
})
