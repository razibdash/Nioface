import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import NotificationItem from '.'

describe('NotificationItem', () => {
  it('marks unread notifications', () => {
    render(<NotificationItem name="Rahim" message="liked your post" date="2026-01-01T00:00:00Z" unread onOpen={() => {}} />)
    expect(screen.getByRole('img', { name: 'Unread' })).toBeInTheDocument()
  })
})
