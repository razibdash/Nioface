import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import TextArea from '.'

describe('TextArea', () => {
  it('passes native props to the textarea', () => {
    render(<TextArea aria-label="New post" maxLength={500} />)
    expect(screen.getByRole('textbox', { name: 'New post' })).toHaveAttribute('maxlength', '500')
  })
})
