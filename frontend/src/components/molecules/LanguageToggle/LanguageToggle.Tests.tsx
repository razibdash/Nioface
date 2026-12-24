import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import LanguageToggle from '.'

describe('LanguageToggle', () => {
  it('offers the other language and reports a click', () => {
    const onToggle = vi.fn()
    render(<LanguageToggle language="bn" onToggle={onToggle} />)

    fireEvent.click(screen.getByRole('button', { name: 'Switch to English' }))
    expect(onToggle).toHaveBeenCalledOnce()
  })
})
