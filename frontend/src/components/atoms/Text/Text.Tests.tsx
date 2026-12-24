import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Text from '.'

describe('Text', () => {
  it('applies the tone colour', () => {
    render(<Text tone="danger">Wrong password</Text>)
    expect(screen.getByText('Wrong password')).toHaveClass('text-danger')
  })
})
