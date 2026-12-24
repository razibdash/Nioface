import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import PhotoGrid from '.'

describe('PhotoGrid', () => {
  it('says when there are no photos', () => {
    render(<PhotoGrid photos={[]} />)
    expect(screen.getByRole('heading', { name: 'No photos yet' })).toBeInTheDocument()
  })
})
