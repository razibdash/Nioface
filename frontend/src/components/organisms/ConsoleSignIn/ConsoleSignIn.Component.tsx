import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/components/atoms/Button'
import Logo from '@/components/atoms/Logo'
import FormField from '@/components/molecules/FormField'
import LanguageToggle from '@/components/molecules/LanguageToggle'
import PasswordField from '@/components/molecules/PasswordField'
import { useSubmit } from '@/hooks/useSubmit'
import { login } from '@/services/authService'
import { useAppDispatch, useAppSelector } from '@/store'
import { api } from '@/store/api'
import { signedIn } from '@/store/slices/authSlice'

/** The console's own door. The server checks the role on every request, so this only decides what to show. */
export default function ConsoleSignIn() {
  const { t, i18n } = useTranslation()
  const dispatch = useAppDispatch()
  const account = useAppSelector((state) => state.auth.account)
  const { busy, error, run } = useSubmit()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    run(async () => {
      const next = await login(String(form.get('email')), String(form.get('password')))
      // Nothing read for the previous account may stay.
      dispatch(api.util.resetApiState())
      dispatch(signedIn(next))
    })
  }

  return (
    <main className="m-auto flex w-full max-w-sm flex-col gap-section p-card">
      <div className="flex items-center justify-between gap-element">
        <Logo withName />
        <LanguageToggle
          language={i18n.language === 'en' ? 'en' : 'bn'}
          onToggle={() => i18n.changeLanguage(i18n.language === 'bn' ? 'en' : 'bn')}
        />
      </div>
      <div className="flex flex-col gap-card rounded-xl border-t-4 border-primary bg-surface p-section">
        <h1 className="text-2xl font-bold">{t('console.signInTitle')}</h1>
        {account && <p role="alert">{t('console.notSuper')}</p>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-card">
          <FormField label={t('auth.email')} name="email" type="email" autoComplete="username" required />
          <PasswordField
            label={t('auth.password')}
            name="password"
            autoComplete="current-password"
            required
            showLabel={t('auth.show')}
            hideLabel={t('auth.hide')}
          />
          {error && (
            <p role="alert" className="text-danger">
              {t(error)}
            </p>
          )}
          <Button type="submit" variant="action" fullWidth disabled={busy}>
            {t('auth.login')}
          </Button>
        </form>
      </div>
    </main>
  )
}
