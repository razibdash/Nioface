import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import EmptyState from '@/components/molecules/EmptyState'
import ChatList from '@/components/organisms/ChatList'
import ChatThread from '@/components/organisms/ChatThread'

/** A phone shows the list or one conversation. A wider screen shows both side by side. */
export default function ChatPage() {
  const { t } = useTranslation()
  const { id } = useParams()

  return (
    <div className="grid items-start gap-card lg:grid-cols-[20rem_minmax(0,1fr)]">
      <section className={`flex-col gap-card lg:flex ${id ? 'hidden' : 'flex'}`}>
        <h1 className="text-xl font-bold">{t('nav.chat')}</h1>
        <ChatList currentId={id} />
        <p className="text-center text-sm text-text-muted">{t('chat.demo')}</p>
      </section>
      <section className={id ? '' : 'hidden lg:block'}>
        {id ? <ChatThread key={id} id={id} /> : <EmptyState icon="chat" title={t('chat.pick')} />}
      </section>
    </div>
  )
}
