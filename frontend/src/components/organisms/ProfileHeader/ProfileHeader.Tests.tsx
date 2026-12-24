import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import ProfileHeader from '.'

describe('ProfileHeader', () => {
  it('shows the name and friend count', () => {
    render(<ProfileHeader user={{ id: '1', name: 'Rahim' }} friends={[{ id: '2', name: 'Karima' }]} />)
    expect(screen.getByRole('heading', { level: 1, name: 'Rahim' })).toBeInTheDocument()
    expect(screen.getByText('friend', { exact: false })).toHaveTextContent('1 friend')
  })
})
