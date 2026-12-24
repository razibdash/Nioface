import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Label from '.'

describe('Label', () => {
  it('names the field it points to', () => {
    render(
      <>
        <Label htmlFor="email">Email</Label>
        <input id="email" />
      </>,
    )
    expect(screen.getByLabelText('Email')).toHaveAttribute('id', 'email')
  })
})
