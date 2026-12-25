import { Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, ScrollRestoration, useLocation, useMatch } from 'react-router'
import PageLoader from '@/components/atoms/PageLoader'
import Navbar from '@/components/organisms/Navbar'
import PreferenceToggles from '@/components/organisms/PreferenceToggles'
import MainLayout from '@/components/templates/MainLayout'
import { useGetNotificationsQuery } from '@/store/notificationsApi'

export default function AppLayout() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const ownProfile = useMatch('/profile')
  const otherProfile = useMatch('/users/:id')

  const challenges = useMatch('/challenges')
  const challenge = useMatch('/challenges/:id')

  const coins = useMatch('/coins')

  const home = useMatch('/')

  const people = useMatch('/friends')
  const person = useMatch('/people/:id')

  const { data: inbox } = useGetNotificationsQuery()

  const navbar = <Navbar actions={<PreferenceToggles />} unseen={inbox?.unseen} />

  return (
    <MainLayout navbar={navbar} wide={Boolean(ownProfile || otherProfile || challenges || challenge || coins || home || people || person)}>
      {/* Going back returns to the same place in the feed. */}
      <ScrollRestoration />
      {/* The key shows the loader on each new page. Without it React keeps the old page while the next downloads. */}
      <Suspense key={challenge ? '/challenges' : pathname} fallback={<PageLoader label={t('loading')} />}>
        <Outlet />
      </Suspense>
    </MainLayout>
  )
}
