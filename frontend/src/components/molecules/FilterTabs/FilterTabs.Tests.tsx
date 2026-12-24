import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import FilterTabs from '.'

describe('FilterTabs', () => {
  it('reports the chosen tab', () => {
    const onChange = vi.fn()
    const options = [{ value: 'all', label: 'All' }, { value: 'people', label: 'People' }]
    render(<FilterTabs label="Search type" options={options} value="all" onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: 'People' }))
    expect(onChange).toHaveBeenCalledWith('people')
  })
})
