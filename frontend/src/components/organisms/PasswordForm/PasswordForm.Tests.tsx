import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import i18n from '@/i18n'
import PasswordForm from '.'

describe('PasswordForm', () => {
  beforeEach(() => i18n.changeLanguage('en'))

  it('waits for two matching passwords, then says nothing was changed', () => {
    render(<PasswordForm />)
    fireEvent.click(screen.getByRole('button', { name: 'Change password' }))
    fireEvent.change(screen.getByLabelText('Current password'), { target: { value: 'old-secret' } })
    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'long-enough-1' } })
    fireEvent.change(screen.getByLabelText('New password again'), { target: { value: 'long-enough-2' } })

    expect(screen.getByText('The two passwords are not the same')).toBeInTheDocument()
    const submit = screen.getByRole('button', { name: 'Change password' })
    expect(submit).toBeDisabled()

    fireEvent.change(screen.getByLabelText('New password again'), { target: { value: 'long-enough-1' } })
    fireEvent.click(submit)

    expect(screen.getByRole('status')).toHaveTextContent('your password is unchanged')
  })
})
