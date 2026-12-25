import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ChoiceGroup from '.'

describe('ChoiceGroup', () => {
  it('marks the current answer and reports another', () => {
    const onChange = vi.fn()
    const options = [
      { value: 'all', label: 'Everyone' },
      { value: 'none', label: 'No one' },
    ]
    render(<ChoiceGroup legend="Who" value="all" options={options} onChange={onChange} />)

    expect(screen.getByRole('radio', { name: 'Everyone' })).toBeChecked()
    fireEvent.click(screen.getByRole('radio', { name: 'No one' }))
    expect(onChange).toHaveBeenCalledWith('none')
  })
})
