import { Suspense } from 'react'
import { Outlet, useMatch } from 'react-router'
import ThemeToggle from '@/components/molecules/ThemeToggle'
import Navbar from '@/components/organisms/Navbar'
import MainLayout from '@/components/templates/MainLayout'
import { useTheme } from '@/hooks/useTheme'
import { currentUser } from '@/mocks/users'

export default function AppLayout() {
  const { theme, toggleTheme } = useTheme()
  const ownProfile = useMatch('/profile')
  const otherProfile = useMatch('/users/:id')

  // A mock user until login exists.
  const navbar = (
    <Navbar user={currentUser} actions={<ThemeToggle theme={theme} onToggle={toggleTheme} />} />
  )

  return (
    <MainLayout navbar={navbar} wide={Boolean(ownProfile || otherProfile)}>
      <Suspense fallback={<p className="text-text-muted">Loading…</p>}>
        <Outlet />
      </Suspense>
    </MainLayout>
  )
}
