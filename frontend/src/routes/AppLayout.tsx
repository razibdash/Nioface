import { Suspense, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, ScrollRestoration, useLocation, useMatch } from 'react-router'
import PageLoader from '@/components/atoms/PageLoader'
import Navbar from '@/components/organisms/Navbar'
import PreferenceToggles from '@/components/organisms/PreferenceToggles'
import SearchBox from '@/components/organisms/SearchBox'
import MainLayout from '@/components/templates/MainLayout'
import { useGetChatsQuery } from '@/store/chatApi'
import { useGetNotificationsQuery } from '@/store/notificationsApi'
import { useGetMembershipQuery } from '@/store/premiumApi'

export default function AppLayout() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const ownProfile = useMatch('/profile')
  const otherProfile = useMatch('/users/:id')

  const challenges = useMatch('/challenges')
  const challenge = useMatch('/challenges/:id')

  const coins = useMatch('/coins')

  const home = useMatch('/')
  const writing = useMatch('/new')
  const newStory = useMatch('/stories/new')

  const people = useMatch('/friends')
  const person = useMatch('/people/:id')

  const { data: inbox } = useGetNotificationsQuery()

  const chat = useMatch('/chat/:id')
  const chatList = useMatch('/chat')
  const { data: chats } = useGetChatsQuery()
  const unread = chats?.reduce((sum, one) => sum + one.unread, 0)

  // A Premium colour is set on the page itself, so every screen takes it.
  const accent = useGetMembershipQuery().data?.accent
  useEffect(() => {
    if (accent) document.documentElement.dataset.accent = accent
    return () => void delete document.documentElement.dataset.accent
  }, [accent])

  // The search page has its own box.
  const searching = useMatch('/search')

  const navbar = <Navbar actions={<PreferenceToggles />} search={searching ? null : <SearchBox />} unseen={inbox?.unseen} unread={unread} />

  return (
    <MainLayout navbar={navbar} skipLabel={t('skip')} wide={Boolean(ownProfile || otherProfile || challenges || challenge || coins || home || people || person || writing || chat || chatList || newStory)}>
      {/* Going back returns to the same place in the feed. */}
      <ScrollRestoration />
      {/* The key shows the loader on each new page. Without it React keeps the old page while the next downloads. */}
      <Suspense key={challenge ? '/challenges' : chat ? '/chat' : pathname} fallback={<PageLoader label={t('loading')} />}>
        <Outlet />
      </Suspense>
    </MainLayout>
  )
}
