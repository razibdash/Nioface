import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Radio from '.'

describe('Radio', () => {
  it('can be selected', () => {
    render(<Radio aria-label="Public" name="audience" />)
    const radio = screen.getByRole('radio', { name: 'Public' })
    fireEvent.click(radio)
    expect(radio).toBeChecked()
  })
})
