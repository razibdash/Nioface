import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import MessageBubble from '.'

describe('MessageBubble', () => {
  it('shows the words, the time and a photo', () => {
    render(<MessageBubble text="Hello" time="10:30" photo="a.png" photoLabel="Sent photo" />)

    expect(screen.getByText('Hello')).toBeInTheDocument()
    expect(screen.getByText('10:30')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Sent photo' })).toBeInTheDocument()
  })
})
