import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import ChatRow from '@/components/molecules/ChatRow'
import EmptyState from '@/components/molecules/EmptyState'
import SearchBar from '@/components/molecules/SearchBar'
import { useGetChatsQuery } from '@/store/chatApi'
import { clockTime, dayOf } from '@/utils/chatDates'

export default function ChatList({ currentId }: { currentId?: string }) {
  const { t, i18n } = useTranslation()
  const { data: chats } = useGetChatsQuery()
  const [query, setQuery] = useState('')
  const found = chats?.filter((chat) => chat.name.toLowerCase().includes(query.trim().toLowerCase())) ?? []

  // Today shows the time, older conversations the day.
  const when = (date: string) => {
    const day = dayOf(date, i18n.language)
    return day === 'today' ? clockTime(date, i18n.language) : day === 'yesterday' ? t('chat.yesterday') : day
  }

  return (
    <div className="flex flex-col gap-element rounded-xl border border-muted bg-surface p-element">
      <SearchBar value={query} onChange={setQuery} placeholder={t('chat.find')} />
      <ul>
        {found.map((chat) => (
          <li key={chat.id}>
            <ChatRow
              to={`/chat/${chat.id}`}
              name={chat.name}
              preview={`${chat.last.mine ? `${t('chat.you')}: ` : ''}${chat.last.text || t('chat.photo')}`}
              time={when(chat.last.createdAt)}
              unread={chat.unread}
              onlineLabel={chat.online ? t('chat.online') : undefined}
              current={chat.id === currentId}
            />
          </li>
        ))}
      </ul>
      {chats && found.length === 0 && <EmptyState icon="chat" title={t('chat.noneFound')} />}
    </div>
  )
}
