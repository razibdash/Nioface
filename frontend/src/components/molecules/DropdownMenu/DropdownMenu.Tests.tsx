import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import DropdownMenu from '.'

describe('DropdownMenu', () => {
  it('opens, runs the choice and closes', () => {
    const onSelect = vi.fn()
    render(<DropdownMenu label="Post options" items={[{ label: 'Delete', onSelect }]} />)
    fireEvent.click(screen.getByRole('button', { name: 'Post options' }))
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onSelect).toHaveBeenCalledOnce()
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument()
  })

  it('closes on Escape', () => {
    render(<DropdownMenu label="More" items={[{ label: 'Report', onSelect: () => {} }]} />)
    fireEvent.click(screen.getByRole('button', { name: 'More' }))
    fireEvent.keyDown(screen.getByRole('button', { name: 'Report' }), { key: 'Escape' })
    expect(screen.queryByRole('button', { name: 'Report' })).not.toBeInTheDocument()
  })
})
