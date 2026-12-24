import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Logo from '.'

describe('Logo', () => {
  it('names itself when shown without the word', () => {
    render(<Logo />)
    expect(screen.getByRole('img', { name: 'Nioface' })).toBeInTheDocument()
  })

  it('says the name only once beside the word', () => {
    render(<Logo withName />)
    expect(screen.getByText('Nioface')).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
})
