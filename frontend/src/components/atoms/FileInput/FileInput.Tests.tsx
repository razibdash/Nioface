import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import FileInput from '.'

describe('FileInput', () => {
  it('passes the chosen files on', () => {
    const onSelect = vi.fn()
    const file = new File(['x'], 'cat.png', { type: 'image/png' })
    render(<FileInput label="Add photo" onSelect={onSelect} />)
    fireEvent.change(screen.getByLabelText('Add photo'), { target: { files: [file] } })
    expect(onSelect).toHaveBeenCalledWith([file])
  })
})
