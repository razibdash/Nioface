import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import StoryAvatar from '.'

describe('StoryAvatar', () => {
  it('says when the story was already seen', () => {
    render(<StoryAvatar name="Rahim" seen onOpen={() => {}} />)
    expect(screen.getByRole('button', { name: "Rahim's story, seen" })).toBeInTheDocument()
  })
})
