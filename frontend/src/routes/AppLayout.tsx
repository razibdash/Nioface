import { Suspense } from 'react'
import { Outlet } from 'react-router'
import ThemeToggle from '@/components/molecules/ThemeToggle'
import Navbar from '@/components/organisms/Navbar'
import MainLayout from '@/components/templates/MainLayout'
import { useTheme } from '@/hooks/useTheme'
import { mockUsers } from '@/mocks/users'

export default function AppLayout() {
  const { theme, toggleTheme } = useTheme()

  // The first mock user stands in until login exists.
  const navbar = (
    <Navbar user={mockUsers[0]} actions={<ThemeToggle theme={theme} onToggle={toggleTheme} />} />
  )

  return (
    <MainLayout navbar={navbar}>
      <Suspense fallback={<p className="text-text-muted">Loading…</p>}>
        <Outlet />
      </Suspense>
    </MainLayout>
  )
}
