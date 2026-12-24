import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Image from '.'

describe('Image', () => {
  it('loads lazily by default', () => {
    render(<Image src="/a.jpg" alt="Sunset" />)
    expect(screen.getByRole('img', { name: 'Sunset' })).toHaveAttribute('loading', 'lazy')
  })
})
