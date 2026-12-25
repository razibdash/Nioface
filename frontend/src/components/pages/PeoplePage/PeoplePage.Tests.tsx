import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import i18n from '@/i18n'
import { resetFollowing } from '@/mocks/people'
import { createStore } from '@/store'
import PeoplePage from '.'

describe('PeoplePage', () => {
  beforeEach(async () => {
    resetFollowing()
    await i18n.changeLanguage('en')
  })

  it('gives every card a way to the profile', async () => {
    render(
      <Provider store={createStore()}>
        <MemoryRouter>
          <PeoplePage />
        </MemoryRouter>
      </Provider>,
    )
    const links = await screen.findAllByRole('link', { name: 'View profile' })
    expect(links).toHaveLength(screen.getAllByRole('listitem').length)
    expect(links[0].getAttribute('href')).toMatch(/^\/people\/p\d+$/)
  })

  it('follows someone without the row jumping away, and lists them under Following', async () => {
    render(
      <Provider store={createStore()}>
        <MemoryRouter>
          <PeoplePage />
        </MemoryRouter>
      </Provider>,
    )
    const [first] = await screen.findAllByRole('button', { name: 'Follow' })
    const row = first.closest('li')!
    const name = row.querySelector('strong')!.textContent!

    fireEvent.click(first)
    expect(await screen.findByRole('button', { name: 'Following', pressed: true })).toBeInTheDocument()
    expect(row).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Following', pressed: false }))
    expect(screen.getAllByText(name).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
  })
})
