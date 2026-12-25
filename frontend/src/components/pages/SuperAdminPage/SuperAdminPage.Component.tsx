import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import LanguageToggle from '@/components/molecules/LanguageToggle'
import ConsoleActivity from '@/components/organisms/ConsoleActivity'
import ConsoleBusiness from '@/components/organisms/ConsoleBusiness'
import ConsoleMembers from '@/components/organisms/ConsoleMembers'
import ConsoleOverview from '@/components/organisms/ConsoleOverview'
import ConsoleSignIn from '@/components/organisms/ConsoleSignIn'
import ConsoleVerifications from '@/components/organisms/ConsoleVerifications'
import ConsoleLayout from '@/components/templates/ConsoleLayout'
import { logout } from '@/services/authService'
import { useAppDispatch, useAppSelector } from '@/store'
import { api } from '@/store/api'
import { signedOut } from '@/store/slices/authSlice'

const VIEWS = {
  overview: ConsoleOverview,
  business: ConsoleBusiness,
  members: ConsoleMembers,
  verifications: ConsoleVerifications,
  activity: ConsoleActivity,
}
type View = keyof typeof VIEWS

export default function SuperAdminPage() {
  const account = useAppSelector((state) => state.auth.account)
  const dispatch = useAppDispatch()
  const { t, i18n } = useTranslation()
  const [params] = useSearchParams()
  const asked = params.get('view')
  const view: View = asked && Object.hasOwn(VIEWS, asked) ? (asked as View) : 'overview'
  const Current = VIEWS[view]

  async function handleLogout() {
    await logout()
    dispatch(signedOut())
    dispatch(api.util.resetApiState())
  }

  return (
    <div className="console flex min-h-screen flex-col bg-background text-text">
      {account?.role !== 'SUPER_ADMIN' ? (
        <ConsoleSignIn />
      ) : (
        <ConsoleLayout
          navLabel={t('console.title')}
          items={(Object.keys(VIEWS) as View[]).map((id) => ({ id, label: t(`console.views.${id}`) }))}
          current={view}
          title={t(`console.views.${view}`)}
          account={account.name}
          logoutLabel={t('console.logout')}
          onLogout={handleLogout}
          toolbar={
            <LanguageToggle
              language={i18n.language === 'en' ? 'en' : 'bn'}
              onToggle={() => i18n.changeLanguage(i18n.language === 'bn' ? 'en' : 'bn')}
            />
          }
        >
          <Current />
        </ConsoleLayout>
      )}
    </div>
  )
}
