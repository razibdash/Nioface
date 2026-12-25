import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import StorySlide from '.'

describe('StorySlide', () => {
  it('shows the words and the photo', () => {
    render(<StorySlide text="Rain" tone="blue" photo="a.png" photoLabel="Story photo" />)

    expect(screen.getByText('Rain')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Story photo' })).toBeInTheDocument()
  })
})
