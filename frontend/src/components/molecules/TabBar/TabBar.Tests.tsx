import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import TabBar from '.'

describe('TabBar', () => {
  it('marks the current tab and reports a change', () => {
    const onChange = vi.fn()
    const options = [{ value: 'a', label: 'Posts' }, { value: 'b', label: 'About' }]
    render(<TabBar label="Sections" options={options} value="a" onChange={onChange} />)
    expect(screen.getByRole('button', { name: 'Posts' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'About' }))
    expect(onChange).toHaveBeenCalledWith('b')
  })
})
