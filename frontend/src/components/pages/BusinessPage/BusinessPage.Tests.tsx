import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import ShopOffers from '@/components/organisms/ShopOffers'
import i18n from '@/i18n'
import { offers, redeemCode, resetBusiness } from '@/mocks/business'
import { createStore } from '@/store'
import { signedIn } from '@/store/slices/authSlice'
import { me } from '@/test/fakeApi'
import BusinessPage from '.'

function renderAs(accountType: 'STUDENT' | 'BUSINESS', path = '/business', content = <BusinessPage />) {
  const store = createStore()
  store.dispatch(signedIn({ ...me, accountType }))
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>{content}</MemoryRouter>
    </Provider>,
  )
}

describe('BusinessPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    resetBusiness()
  })

  it('is only for business accounts', () => {
    renderAs('STUDENT')
    expect(screen.getByRole('heading', { name: 'This page is for business accounts' })).toBeInTheDocument()
  })

  it('publishes an offer and pauses it', async () => {
    renderAs('BUSINESS')
    const publish = screen.getByRole('button', { name: 'Publish offer' })
    expect(publish).toBeDisabled()

    fireEvent.change(screen.getByLabelText('Offer'), { target: { value: 'Free biscuit' } })
    fireEvent.change(screen.getByLabelText('Last day'), { target: { value: '2099-01-01' } })
    fireEvent.click(publish)

    expect(await screen.findByRole('heading', { name: 'Free biscuit' })).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('button', { name: 'Pause' })[0])
    expect(await screen.findByRole('button', { name: 'Resume' })).toBeInTheDocument()
  })

  it('accepts a coupon code once', async () => {
    renderAs('BUSINESS', '/business?tab=coupons')
    const box = screen.getByLabelText('Coupon code')

    fireEvent.change(box, { target: { value: 'kg-7q4m' } })
    fireEvent.click(screen.getByRole('button', { name: 'Check' }))
    expect(await screen.findByRole('status')).toHaveTextContent('সাজিদ হাসান')

    fireEvent.change(box, { target: { value: 'KG-7Q4M' } })
    fireEvent.click(screen.getByRole('button', { name: 'Check' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('already been used')
  })

  it('takes a sponsorship request and shows the report', async () => {
    renderAs('BUSINESS', '/business?tab=challenges')
    fireEvent.change(screen.getByLabelText('Challenge name'), { target: { value: 'Best sketch' } })
    fireEvent.change(screen.getByLabelText('Prize'), { target: { value: 'A sketch book' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send request' }))
    expect(await screen.findByText('In review')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Report' }))
    expect(await screen.findByRole('list', { name: 'Views, last 7 days' })).toBeInTheDocument()
  })

  it('gives a visitor a code that the shop accepts', async () => {
    renderAs('STUDENT', '/users/cafe', <ShopOffers />)

    fireEvent.click((await screen.findAllByRole('button', { name: 'Get coupon' }))[0])
    expect(await screen.findByText(/^KG-/)).toBeInTheDocument()
    expect(redeemCode(offers()[0].myCode!)).toMatchObject({ status: 'ok', name: 'Nadia' })
  })
})
