import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import ComposeBar from '.'

describe('ComposeBar', () => {
  it('leads to the writing page and takes photos straight away', () => {
    const onPhotos = vi.fn()
    render(
      <MemoryRouter>
        <ComposeBar name="Rahim" prompt="Say something" photoLabel="Photos" to="/new" from="/" onPhotos={onPhotos} />
      </MemoryRouter>,
    )
    const file = new File(['x'], 'a.png', { type: 'image/png' })
    fireEvent.change(screen.getByLabelText('Photos'), { target: { files: [file] } })

    expect(screen.getByRole('link', { name: 'Say something' })).toHaveAttribute('href', '/new')
    expect(onPhotos).toHaveBeenCalledWith([file])
  })
})
