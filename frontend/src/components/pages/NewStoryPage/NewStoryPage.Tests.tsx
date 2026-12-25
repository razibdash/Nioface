import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import i18n from '@/i18n'
import { resetStories, storyGroups } from '@/mocks/stories'
import { createStore } from '@/store'
import NewStoryPage from '.'

describe('NewStoryPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    resetStories()
  })

  it('previews the story and shares it', async () => {
    render(
      <Provider store={createStore()}>
        <MemoryRouter initialEntries={['/stories/new']}>
          <Routes>
            <Route path="/stories/new" element={<NewStoryPage />} />
            <Route path="/" element={<p>Home</p>} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    )
    const share = screen.getByRole('button', { name: 'Share story' })
    expect(share).toBeDisabled()

    fireEvent.change(screen.getByRole('textbox', { name: 'Write something' }), { target: { value: 'Tea time' } })
    fireEvent.click(screen.getByRole('button', { name: 'Gold' }))
    expect(screen.getByRole('region', { name: 'Preview' })).toHaveTextContent('Tea time')
    fireEvent.click(share)

    expect(await screen.findByText('Home')).toBeInTheDocument()
    expect(storyGroups()[0].stories[0]).toMatchObject({ text: 'Tea time', tone: 'gold' })
  })
})
