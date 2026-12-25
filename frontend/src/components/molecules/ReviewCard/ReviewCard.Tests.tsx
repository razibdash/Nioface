import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ReviewCard from '.'

describe('ReviewCard', () => {
  it('shows what is waiting and how to decide', () => {
    render(<ReviewCard title="Rahim" tag="3 reports" lines={['Buy now']} actions={<button>Remove</button>} />)

    expect(screen.getByRole('heading', { name: 'Rahim' })).toBeInTheDocument()
    expect(screen.getByText('3 reports')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Remove' })).toBeInTheDocument()
  })
})
