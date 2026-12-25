import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import i18n from '@/i18n'
import DeleteAccount from '.'

describe('DeleteAccount', () => {
  beforeEach(() => i18n.changeLanguage('en'))

  it('warns before doing anything, and says the account is still there', () => {
    render(<DeleteAccount />)
    fireEvent.click(screen.getByRole('button', { name: 'Delete my account' }))
    expect(screen.getByText(/cannot be undone/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Yes, delete' }))
    expect(screen.getByRole('status')).toHaveTextContent('your account has not been deleted')
  })
})
