import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import ReportForm from '.'

describe('ReportForm', () => {
  beforeEach(() => i18n.changeLanguage('en'))

  it('sends only after a reason is chosen', () => {
    const onSend = vi.fn()
    render(<ReportForm onSend={onSend} onCancel={() => {}} />)
    const send = screen.getByRole('button', { name: 'Send report' })
    expect(send).toBeDisabled()

    fireEvent.click(screen.getByRole('radio', { name: 'Spam or advertising' }))
    fireEvent.click(send)

    expect(onSend).toHaveBeenCalledWith('spam')
  })
})
