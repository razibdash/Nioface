import { act, fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SLIDE_MS } from '@/components/organisms/StoryViewer/StoryViewer.Component'
import i18n from '@/i18n'
import { chatList, resetChats } from '@/mocks/chat'
import { addStory, resetStories, storyGroups } from '@/mocks/stories'
import { createStore } from '@/store'
import StoryPage from '.'

const renderAt = (id: string) =>
  render(
    <Provider store={createStore()}>
      <MemoryRouter initialEntries={[`/stories/${id}`]}>
        <Routes>
          <Route path="/stories/:id" element={<StoryPage />} />
          <Route path="/" element={<p>Home</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  )

describe('StoryPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    resetStories()
  })
  afterEach(() => {
    vi.useRealTimers()
    resetChats()
  })

  it('moves on by itself, then to the next person', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    renderAt('p0')
    expect(await screen.findByText('লাইব্রেরিতে নতুন বই এসেছে 📚')).toBeInTheDocument()

    // One step at a time, so each tick is drawn before the next is set.
    for (let passed = 0; passed < SLIDE_MS; passed += 100) await act(() => vi.advanceTimersByTimeAsync(100))
    expect(screen.getByText('কাল কুইজ, সবাই পড়েছো?')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))

    expect(await screen.findByRole('heading', { name: 'রাফি সুলতানা' })).toBeInTheDocument()
    expect(storyGroups()[1].stories.every((story) => story.seen)).toBe(true)
  })

  it('sends a reply to the chat', async () => {
    renderAt('p1')
    const box = await screen.findByRole('textbox', { name: 'Reply to রাফি সুলতানা' })

    fireEvent.change(box, { target: { value: 'I am in' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))

    expect(screen.getByRole('status')).toHaveTextContent('Reply sent')
    expect(chatList()[0]).toMatchObject({ id: 'p1', last: { text: 'I am in' } })
  })

  it('shows who saw my story, and deletes it', async () => {
    addStory({ text: 'My day', tone: 'ink' })
    renderAt('mine')

    expect(await screen.findByText(/Seen by 2/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(await screen.findByText('This story is no longer here')).toBeInTheDocument()
  })

  it('closes with the Escape key', async () => {
    renderAt('p4')
    await screen.findByRole('button', { name: 'Close' })
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.getByText('Home')).toBeInTheDocument()
  })
})
