import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import Avatar from '@/components/atoms/Avatar'
import FileInput from '@/components/atoms/FileInput'
import Icon from '@/components/atoms/Icon'
import PageLoader from '@/components/atoms/PageLoader'
import TypingIndicator from '@/components/atoms/TypingIndicator'
import EmptyState from '@/components/molecules/EmptyState'
import MessageBubble from '@/components/molecules/MessageBubble'
import MessageInput from '@/components/molecules/MessageInput'
import { findPerson } from '@/mocks/people'
import { useGetMemberQuery } from '@/store/api'
import { useGetChatsQuery, useGetThreadQuery, useReadChatMutation, useSendMessageMutation } from '@/store/chatApi'
import { clockTime, dayOf } from '@/utils/chatDates'
import { isPhoto, readPhotos } from '@/utils/readPhotos'

/** One conversation: who it is with, what was said, and the box to answer. */
export default function ChatThread({ id }: { id: string }) {
  const { t, i18n } = useTranslation()
  const { data: thread } = useGetThreadQuery(id)
  const { data: chats } = useGetChatsQuery()
  const chat = chats?.find((other) => other.id === id)
  const known = chat?.name ?? findPerson(id)?.name
  // A real account never written to before: its name comes from the server.
  const member = useGetMemberQuery(id, { skip: !chats || Boolean(known) })
  const name = known ?? member.data?.name
  const [sendMessage] = useSendMessageMutation()
  const [readChat] = useReadChatMutation()
  const [refused, setRefused] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  // Opening the conversation, or a reply landing while it is open, reads it.
  const unread = chat?.unread ?? 0
  useEffect(() => {
    if (unread) readChat(id)
  }, [id, unread, readChat])

  // The newest message stays in view.
  const count = thread?.messages.length
  const typing = thread?.typing
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight
  }, [count, typing, name])

  if (!thread || !chats || member.isLoading) return <PageLoader label={t('loading')} />
  if (!name) return <EmptyState icon="friends" title={t('profile.notFound')} />

  const send = (text: string, photo?: string) => sendMessage({ id, name, text, photo })

  async function sendPhoto([file]: File[]) {
    if (!file) return
    setRefused(!isPhoto(file))
    if (!isPhoto(file)) return
    const [photo] = await readPhotos([file])
    send('', photo)
  }

  const messages = thread.messages
  const days = messages.map((message) => dayOf(message.createdAt, i18n.language))

  return (
    <div className="flex h-[calc(100dvh-10rem)] flex-col overflow-hidden rounded-xl border border-muted bg-surface md:h-[calc(100dvh-6rem)]">
      <header className="flex items-center gap-element border-b border-muted p-element">
        <Link to="/chat" aria-label={t('challenge.back')} className="flex rounded-full p-element hover:bg-muted lg:hidden">
          <Icon name="back" />
        </Link>
        <Avatar name={name} />
        <div className="min-w-0">
          <h2 className="truncate font-bold">{name}</h2>
          {thread.online && <p className="text-sm text-success">{t('chat.online')}</p>}
        </div>
      </header>

      <div ref={box} role="log" aria-label={t('chat.messages')} className="flex flex-1 flex-col gap-element overflow-y-auto p-card">
        {messages.length === 0 && <p className="m-auto text-center text-text-muted">{t('chat.sayHello', { name })}</p>}
        {messages.map((message, index) => (
          <div key={message.id} className="flex flex-col gap-element">
            {days[index] !== days[index - 1] && (
              <p className="text-center text-xs font-bold text-text-muted">
                {days[index] === 'today' || days[index] === 'yesterday' ? t(`chat.${days[index] as 'today' | 'yesterday'}`) : days[index]}
              </p>
            )}
            <MessageBubble
              text={message.text}
              time={clockTime(message.createdAt, i18n.language)}
              photo={message.photo}
              photoLabel={t('chat.photo')}
              mine={message.mine}
            />
          </div>
        ))}
        {thread.seen && messages.at(-1)?.mine && <p className="text-right text-xs text-text-muted">{t('chat.seen')}</p>}
        {thread.typing && (
          <div>
            <TypingIndicator name={name} label={t('chat.typing', { name })} />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-tight border-t border-muted p-element">
        {refused && (
          <p role="alert" className="text-sm text-danger">
            {t('editProfile.photoRule')}
          </p>
        )}
        <div className="flex items-center gap-element">
          <FileInput label={t('chat.sendPhoto')} icon="image" onSelect={sendPhoto} />
          <div className="min-w-0 flex-1">
            <MessageInput key={id} placeholder={t('chat.write')} sendLabel={t('post.send')} onSend={send} />
          </div>
        </div>
      </div>
    </div>
  )
}
