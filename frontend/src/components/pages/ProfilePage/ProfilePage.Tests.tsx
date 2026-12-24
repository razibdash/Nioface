import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'
import ProfilePage from '.'

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/users/:id" element={<ProfilePage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ProfilePage', () => {
  it('shows my own profile with tabs', () => {
    renderAt('/profile')
    expect(screen.getByRole('button', { name: 'Edit profile' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'About' }))
    expect(screen.getByText('Lives in Dhaka')).toBeInTheDocument()
  })

  it('updates the like count', () => {
    renderAt('/users/2')
    fireEvent.click(screen.getByRole('button', { name: 'Like' }))
    expect(screen.getByText('43')).toBeInTheDocument()
  })

  it('adds a new post at the top', () => {
    renderAt('/profile')
    fireEvent.change(screen.getByRole('textbox', { name: 'New post' }), { target: { value: 'Salam' } })
    fireEvent.click(screen.getByRole('button', { name: 'Post' }))
    expect(screen.getAllByRole('article')[0]).toHaveTextContent('Salam')
  })

  it('handles an unknown user', () => {
    renderAt('/users/99')
    expect(screen.getByRole('heading', { name: 'User not found' })).toBeInTheDocument()
  })
})
