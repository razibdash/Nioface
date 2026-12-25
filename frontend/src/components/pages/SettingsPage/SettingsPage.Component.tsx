import { useTranslation } from 'react-i18next'
import Button from '@/components/atoms/Button'
import Card from '@/components/atoms/Card'
import Chip from '@/components/atoms/Chip'
import PageLoader from '@/components/atoms/PageLoader'
import BackHeader from '@/components/molecules/BackHeader'
import ChoiceGroup from '@/components/molecules/ChoiceGroup'
import SettingRow from '@/components/molecules/SettingRow'
import DeleteAccount from '@/components/organisms/DeleteAccount'
import PasswordForm from '@/components/organisms/PasswordForm'
import { useSubmit } from '@/hooks/useSubmit'
import { useTheme } from '@/hooks/useTheme'
import { resetAdmin } from '@/mocks/admin'
import { resetBusiness } from '@/mocks/business'
import { resetChats } from '@/mocks/chat'
import { resetMembership } from '@/mocks/premium'
import { resetStories } from '@/mocks/stories'
import { resetPostExtras } from '@/mocks/postExtras'
import { resetSettings } from '@/mocks/settings'
import { logout, logoutAll } from '@/services/authService'
import { useAppDispatch, useAppSelector } from '@/store'
import { api } from '@/store/api'
import { useGetSettingsQuery, useSaveSettingsMutation } from '@/store/settingsApi'
import { signedOut } from '@/store/slices/authSlice'
import type { Audience, Settings } from '@/types/settings'
import { forgetSearches } from '@/utils/recentSearches'

const AUDIENCES: Audience[] = ['everyone', 'following', 'nobody']
const NOTICES = ['likes', 'comments', 'shares', 'follows', 'challenges'] as const
const LANGUAGES = [
  { code: 'bn', label: 'বাংলা' },
  { code: 'en', label: 'English' },
]
const THEMES = ['light', 'dark'] as const

export default function SettingsPage() {
  const { t, i18n } = useTranslation()
  const { theme, toggleTheme } = useTheme()
  const dispatch = useAppDispatch()
  const account = useAppSelector((state) => state.auth.account)
  const { data: settings } = useGetSettingsQuery()
  const [save] = useSaveSettingsMutation()
  const { busy, error, run } = useSubmit()

  if (!settings || !account) return <PageLoader label={t('loading')} />

  const change = (changes: Partial<Settings>) => save({ ...settings, ...changes })
  const audiences = AUDIENCES.map((value) => ({ value, label: t(`settings.audience.${value}`) }))

  const signOut = (request: () => Promise<void>) =>
    run(async () => {
      await request()
      forgetSearches()
      resetSettings()
      resetPostExtras()
      resetAdmin()
      resetBusiness()
      resetChats()
      resetStories()
      resetMembership()
      dispatch(signedOut())
      // The next person at this computer must not see cached pages.
      dispatch(api.util.resetApiState())
    })

  return (
    <>
      <BackHeader to="/profile" title={t('settings.title')} backLabel={t('challenge.back')} />

      <Card>
        <h2 className="text-lg font-bold">{t('settings.look')}</h2>
        <div className="flex items-center justify-between gap-card">
          <span className="font-medium">{t('settings.language')}</span>
          <div role="group" aria-label={t('settings.language')} className="flex gap-element">
            {LANGUAGES.map(({ code, label }) => (
              <Chip key={code} selected={i18n.language === code} onClick={() => i18n.changeLanguage(code)}>
                {label}
              </Chip>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between gap-card">
          <span className="font-medium">{t('settings.theme')}</span>
          <div role="group" aria-label={t('settings.theme')} className="flex gap-element">
            {THEMES.map((value) => (
              <Chip key={value} selected={theme === value} onClick={() => theme !== value && toggleTheme()}>
                {t(`settings.themes.${value}`)}
              </Chip>
            ))}
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-bold">{t('settings.privacy')}</h2>
        <ChoiceGroup
          legend={t('settings.messagesFrom')}
          value={settings.messagesFrom}
          options={audiences}
          onChange={(messagesFrom) => change({ messagesFrom })}
        />
        <ChoiceGroup
          legend={t('settings.followingSeenBy')}
          value={settings.followingSeenBy}
          options={audiences}
          onChange={(followingSeenBy) => change({ followingSeenBy })}
        />
        <SettingRow
          label={t('settings.suggested')}
          hint={t('settings.suggestedHint')}
          checked={settings.suggested}
          onChange={(suggested) => change({ suggested })}
        />
        <SettingRow
          label={t('settings.searchable')}
          hint={t('settings.searchableHint')}
          checked={settings.searchable}
          onChange={(searchable) => change({ searchable })}
        />
      </Card>

      <Card>
        <h2 className="text-lg font-bold">{t('settings.notify')}</h2>
        {NOTICES.map((key) => (
          <SettingRow
            key={key}
            label={t(`settings.notices.${key}`)}
            checked={settings.notify[key]}
            onChange={(on) => change({ notify: { ...settings.notify, [key]: on } })}
          />
        ))}
      </Card>

      <Card>
        <h2 className="text-lg font-bold">{t('settings.security')}</h2>
        <PasswordForm />
        <div className="flex flex-wrap gap-element">
          <Button variant="muted" disabled={busy} onClick={() => signOut(logout)}>
            {t('auth.logout')}
          </Button>
          <Button variant="muted" disabled={busy} onClick={() => signOut(logoutAll)}>
            {t('settings.logoutEverywhere')}
          </Button>
        </div>
        {error && (
          <p role="alert" className="text-danger">
            {t(error)}
          </p>
        )}
      </Card>

      <Card>
        <h2 className="text-lg font-bold">{t('settings.account')}</h2>
        <dl className="flex flex-col gap-element">
          <div className="flex justify-between gap-card">
            <dt className="text-text-muted">{t('auth.email')}</dt>
            <dd className="min-w-0 break-all">{account.email}</dd>
          </div>
          <div className="flex justify-between gap-card">
            <dt className="text-text-muted">{t('settings.accountType')}</dt>
            <dd>{t(`auth.types.${account.accountType}`)}</dd>
          </div>
        </dl>
        <DeleteAccount />
      </Card>

      <p className="text-center text-sm text-text-muted">{t('settings.demoNote')}</p>
    </>
  )
}
