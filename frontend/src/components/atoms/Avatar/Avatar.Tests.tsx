import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Avatar from '.'

describe('Avatar', () => {
  it('shows the first letter when there is no image', () => {
    render(<Avatar name="rahim" />)
    expect(screen.getByRole('img', { name: 'rahim' })).toHaveTextContent('R')
  })

  it('shows the image when src is given', () => {
    render(<Avatar name="Rahim" src="/rahim.png" />)
    expect(screen.getByRole('img', { name: 'Rahim' })).toHaveAttribute('src', '/rahim.png')
  })

  it('loads lazily unless it has priority', () => {
    render(<Avatar name="Rahim" src="/rahim.png" />)
    render(<Avatar name="Karima" src="/karima.png" priority />)

    expect(screen.getByRole('img', { name: 'Rahim' })).toHaveAttribute('loading', 'lazy')
    expect(screen.getByRole('img', { name: 'Karima' })).toHaveAttribute('fetchpriority', 'high')
  })
})
