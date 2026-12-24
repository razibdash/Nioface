import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import PostComposer from '.'

describe('PostComposer', () => {
  it('posts trimmed text and clears the box', () => {
    const onPost = vi.fn()
    render(<PostComposer name="Rahim" onPost={onPost} />)
    const box = screen.getByRole('textbox', { name: 'New post' })
    fireEvent.change(box, { target: { value: ' Hello ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Post' }))
    expect(onPost).toHaveBeenCalledWith('Hello')
    expect(box).toHaveValue('')
  })
})
