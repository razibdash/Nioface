import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import PhotoStrip from '.'

describe('PhotoStrip', () => {
  it('shows each picture and takes out the chosen one', () => {
    const onRemove = vi.fn()
    render(<PhotoStrip photos={['a.png', 'b.png']} label={(n) => `Photo ${n}`} removeLabel={(n) => `Remove ${n}`} onRemove={onRemove} />)

    expect(screen.getAllByRole('img')).toHaveLength(2)
    fireEvent.click(screen.getByRole('button', { name: 'Remove 2' }))
    expect(onRemove).toHaveBeenCalledWith(1)
  })
})
