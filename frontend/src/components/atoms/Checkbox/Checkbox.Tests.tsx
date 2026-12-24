import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Checkbox from '.'

describe('Checkbox', () => {
  it('can be checked', () => {
    render(<Checkbox aria-label="Remember me" />)
    const box = screen.getByRole('checkbox', { name: 'Remember me' })
    fireEvent.click(box)
    expect(box).toBeChecked()
  })
})
