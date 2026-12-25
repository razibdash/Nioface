import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import SponsorBanner from '@/components/organisms/SponsorBanner'
import i18n from '@/i18n'
import { readMembership, resetMembership, subscribe } from '@/mocks/premium'
import { createStore } from '@/store'
import PremiumPage from '.'

const renderIn = (content = <PremiumPage />) =>
  render(
    <Provider store={createStore()}>
      <MemoryRouter>{content}</MemoryRouter>
    </Provider>,
  )

describe('PremiumPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    resetMembership()
  })

  it('asks before joining, then opens the colours and can be cancelled', async () => {
    renderIn()
    expect(screen.queryByRole('group', { name: 'App colour' })).not.toBeInTheDocument()

    fireEvent.click(await screen.findByRole('radio', { name: 'Nagad' }))
    fireEvent.click(screen.getByRole('button', { name: 'Get Premium' }))
    expect(readMembership().method).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Start the demo' }))

    fireEvent.click(await screen.findByRole('button', { name: 'Plum' }))
    expect(await screen.findByRole('button', { name: 'Plum', pressed: true })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Cancel Premium' }))
    expect(await screen.findByText(/stays until/)).toBeInTheDocument()
    expect(readMembership()).toMatchObject({ method: 'nagad', renews: false, accent: 'plum' })
  })

  it('shows the sponsor banner to free members only', async () => {
    const free = renderIn(<SponsorBanner />)
    expect(await screen.findByRole('complementary', { name: 'Sponsored' })).toBeInTheDocument()
    free.unmount()

    subscribe('bkash')
    renderIn(<SponsorBanner />)
    // The challenges arrive after a moment; the banner must still not appear.
    await new Promise((resolve) => setTimeout(resolve, 400))
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
  })
})
