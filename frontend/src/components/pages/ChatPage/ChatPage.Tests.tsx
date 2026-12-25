import { fireEvent, render, screen, within } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import i18n from '@/i18n'
import { chatList, resetChats } from '@/mocks/chat'
import { createStore } from '@/store'
import { fakeApi } from '@/test/fakeApi'
import ChatPage from '.'

const renderAt = (path: string) =>
  render(
    <Provider store={createStore()}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/chat/:id" element={<ChatPage />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  )

describe('ChatPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    resetChats()
  })
  afterEach(() => {
    resetChats()
    vi.unstubAllGlobals()
  })

  it('lists conversations, finds one, and reads it when opened', async () => {
    renderAt('/chat')
    expect(await screen.findByRole('link', { name: /তাসনিম.*2/ })).toBeInTheDocument()

    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'রাফি' } })
    expect(screen.queryByRole('link', { name: /তাসনিম/ })).not.toBeInTheDocument()
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '' } })

    fireEvent.click(screen.getByRole('link', { name: /তাসনিম/ }))
    const log = await screen.findByRole('log')
    expect(within(log).getByText('ছবি তুলে পাঠাব?')).toBeInTheDocument()
    await vi.waitFor(() => expect(chatList().find((chat) => chat.id === 'p0')?.unread).toBe(0))
  })

  it('sends a message, shows the other side writing, then the reply', async () => {
    renderAt('/chat/p1')
    const box = await screen.findByRole('textbox', { name: 'Write a message' })

    fireEvent.change(box, { target: { value: 'When?' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    const log = screen.getByRole('log')
    expect(await within(log).findByText('When?')).toBeInTheDocument()

    expect(await screen.findByRole('status', { name: /is typing/ })).toBeInTheDocument()
    expect(screen.getByText('Seen')).toBeInTheDocument()
    expect(await within(log).findByText('আচ্ছা, দেখছি।', {}, { timeout: 3000 })).toBeInTheDocument()
  })

  it('starts a conversation with a real account', async () => {
    fakeApi([[/users\/abc/, () => ({ body: { id: 'abc', name: 'Karima' } })]])
    renderAt('/chat/abc')

    expect(await screen.findByText('Say hello to Karima')).toBeInTheDocument()
  })
})
