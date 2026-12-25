import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import ChallengeJoinPage from '@/components/pages/ChallengeJoinPage'
import ChallengeResultPage from '@/components/pages/ChallengeResultPage'
import LeaderboardPage from '@/components/pages/LeaderboardPage'
import i18n from '@/i18n'
import { resetChallenges } from '@/mocks/challenges'
import { createStore } from '@/store'
import { signedIn } from '@/store/slices/authSlice'
import { me } from '@/test/fakeApi'
import ChallengesPage from '.'

function renderAt(path: string, account = me) {
  const store = createStore()
  store.dispatch(signedIn(account))
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/challenges" element={<ChallengesPage />} />
          <Route path="/challenges/:id" element={<ChallengesPage />} />
          <Route path="/challenges/:id/join" element={<ChallengeJoinPage />} />
          <Route path="/challenges/:id/board" element={<LeaderboardPage />} />
          <Route path="/challenges/:id/result" element={<ChallengeResultPage />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  )
}

describe('challenges', () => {
  beforeEach(async () => {
    resetChallenges()
    await i18n.changeLanguage('en')
  })

  it('lists open challenges, and ended ones on their tab', async () => {
    renderAt('/challenges')
    expect(await screen.findByRole('link', { name: /বইয়ের রিভিউ/ })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /বর্ষার ক্যাম্পাস/ })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Ended' }))
    expect(screen.getByRole('link', { name: /বর্ষার ক্যাম্পাস/ })).toHaveAttribute('href', '/challenges/rainy-day/result')
  })

  it('lets a verified student enter once', async () => {
    renderAt('/challenges/book-review/join')
    const submit = await screen.findByRole('button', { name: 'Submit' })
    expect(submit).toBeDisabled()

    fireEvent.change(screen.getByRole('textbox', { name: 'Your writing' }), { target: { value: 'ভালো বই' } })
    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.click(submit)

    expect(await screen.findByText('You have entered. You are now number 25.')).toBeInTheDocument()
  })

  it('keeps others from entering, even by typing the address', async () => {
    renderAt('/challenges/book-review/join', { ...me, campusVerified: false })
    expect(await screen.findByText('Only campus verified students can join')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Join' })).toBeDisabled()
  })

  it('shows the table with my row', async () => {
    renderAt('/challenges/short-story/board')
    expect(await screen.findByText('Nadia (you)')).toBeInTheDocument()
  })

  it('gives a winner their coupon', async () => {
    renderAt('/challenges/rainy-day/result')
    expect(await screen.findByText('KG-7Q4M')).toBeInTheDocument()
    expect(screen.getByText('You came 2nd')).toBeInTheDocument()
  })
})
