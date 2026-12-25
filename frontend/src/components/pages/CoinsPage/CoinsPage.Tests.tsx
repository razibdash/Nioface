import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import GiftCoinsPage from '@/components/pages/GiftCoinsPage'
import i18n from '@/i18n'
import { resetCoins } from '@/mocks/coins'
import { createStore } from '@/store'
import CoinsPage from '.'

function renderAt(path: string) {
  render(
    <Provider store={createStore()}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/coins" element={<CoinsPage />} />
          <Route path="/coins/gift" element={<GiftCoinsPage />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  )
}

describe('coins', () => {
  beforeEach(async () => {
    resetCoins()
    await i18n.changeLanguage('en')
  })

  it('shows the balance, level and badges, and filters the history', async () => {
    renderAt('/coins')
    expect(await screen.findByText('1,240')).toBeInTheDocument()
    expect(screen.getByText('Level 3')).toBeInTheDocument()
    expect(screen.getByText('At 10,000 coins')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Given' }))
    expect(screen.getAllByText('You gave a gift to মিতু দাস').length).toBeGreaterThan(0)
    expect(screen.queryByText(/coins from likes/)).not.toBeInTheDocument()
  })

  it('shows a day of likes as one row, and older months added up', async () => {
    renderAt('/coins')
    expect(await screen.findByText('14 coins from likes')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Earlier months' })).toBeInTheDocument()
    expect(screen.getByText('+420')).toBeInTheDocument()
  })

  it('accepts an amount typed in Bangla digits', async () => {
    await i18n.changeLanguage('bn')
    renderAt('/coins/gift')
    const amount = await screen.findByRole('textbox', { name: 'কত কয়েন' })

    fireEvent.change(amount, { target: { value: '৪০' } })
    expect(amount).toHaveValue('৪০')
    fireEvent.click(screen.getByRole('button', { name: 'করিমা আক্তার' }))
    expect(screen.getByRole('button', { name: 'পরের ধাপ' })).toBeEnabled()
  })

  it('gives coins only after a confirmation, and never more than there are', async () => {
    renderAt('/coins/gift')
    fireEvent.click(await screen.findByRole('button', { name: 'করিমা আক্তার' }))
    const amount = screen.getByRole('textbox', { name: 'How many' })

    fireEvent.change(amount, { target: { value: '5000' } })
    expect(screen.getByRole('button', { name: 'Next step' })).toBeDisabled()

    fireEvent.change(amount, { target: { value: '40' } })
    fireEvent.click(screen.getByRole('button', { name: 'Next step' }))
    fireEvent.click(screen.getByRole('button', { name: 'Yes, give' }))
    expect(await screen.findByRole('status')).toHaveTextContent('Gave 40 coins to করিমা আক্তার')

    fireEvent.click(screen.getByRole('link', { name: 'See coin history' }))
    expect(await screen.findByText('1,200')).toBeInTheDocument()
  })
})
