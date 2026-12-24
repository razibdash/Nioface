import { Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, ScrollRestoration, useLocation, useMatch } from 'react-router'
import PageLoader from '@/components/atoms/PageLoader'
import Navbar from '@/components/organisms/Navbar'
import PreferenceToggles from '@/components/organisms/PreferenceToggles'
import MainLayout from '@/components/templates/MainLayout'

export default function AppLayout() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const ownProfile = useMatch('/profile')
  const otherProfile = useMatch('/users/:id')

  const navbar = <Navbar actions={<PreferenceToggles />} />

  return (
    <MainLayout navbar={navbar} wide={Boolean(ownProfile || otherProfile)}>
      {/* Going back returns to the same place in the feed. */}
      <ScrollRestoration />
      {/* The key shows the loader on each new page. Without it React keeps the old page while the next downloads. */}
      <Suspense key={pathname} fallback={<PageLoader label={t('loading')} />}>
        <Outlet />
      </Suspense>
    </MainLayout>
  )
}
