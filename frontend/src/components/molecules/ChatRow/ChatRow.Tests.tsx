import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import ChatRow from '.'

describe('ChatRow', () => {
  it('links to the conversation and shows what is unread', () => {
    render(
      <MemoryRouter>
        <ChatRow to="/chat/1" name="Rahim" preview="See you" time="10:30" unread={3} onlineLabel="Online" />
      </MemoryRouter>,
    )
    const row = screen.getByRole('link')

    expect(row).toHaveAttribute('href', '/chat/1')
    expect(row).toHaveTextContent('See you')
    expect(row).toHaveTextContent('3')
    expect(screen.getByRole('img', { name: 'Online' })).toBeInTheDocument()
  })
})
