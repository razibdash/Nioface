import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Switch from '.'

describe('Switch', () => {
  it('reports the opposite value on click', () => {
    const onChange = vi.fn()
    render(<Switch label="Private account" checked={false} onChange={onChange} />)
    fireEvent.click(screen.getByRole('switch', { name: 'Private account' }))
    expect(onChange).toHaveBeenCalledWith(true)
  })
})
