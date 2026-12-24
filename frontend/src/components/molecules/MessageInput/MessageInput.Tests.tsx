import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import MessageInput from '.'

describe('MessageInput', () => {
  it('sends trimmed text and clears the field', () => {
    const onSend = vi.fn()
    render(<MessageInput onSend={onSend} />)
    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: '  hello  ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(onSend).toHaveBeenCalledWith('hello')
    expect(input).toHaveValue('')
  })
})
