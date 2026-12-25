import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'
import Button from '@/components/atoms/Button'
import Text from '@/components/atoms/Text'
import FormField from '@/components/molecules/FormField'
import PasswordField from '@/components/molecules/PasswordField'
import PreferenceToggles from '@/components/organisms/PreferenceToggles'
import AuthLayout from '@/components/templates/AuthLayout'
import { useSubmit } from '@/hooks/useSubmit'
import { login } from '@/services/authService'
import { useAppDispatch } from '@/store'
import { signedIn } from '@/store/slices/authSlice'

export default function LoginPage() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const passwordChanged = Boolean(useLocation().state?.passwordChanged)
  const { busy, error, run } = useSubmit()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    // Signing in changes the store, and the route guard then leaves this page.
    run(async () => {
      dispatch(signedIn(await login(String(form.get('email')), String(form.get('password')))))
    })
  }

  return (
    <AuthLayout toolbar={<PreferenceToggles />}>
      <div>
        <h1 className="text-3xl font-bold">{t('auth.welcomeBack')}</h1>
        <p className="text-text-muted">{t('auth.welcomeHint')}</p>
      </div>

      {passwordChanged && <p role="status">{t('auth.passwordChanged')}</p>}

      <form onSubmit={handleSubmit} className="flex flex-col gap-card">
        <FormField label={t('auth.email')} name="email" type="email" autoComplete="email" required />
        <PasswordField
          label={t('auth.password')}
          name="password"
          autoComplete="current-password"
          required
          showLabel={t('auth.show')}
          hideLabel={t('auth.hide')}
        />
        <Link to="/forgot" className="self-end text-sm leading-6 font-bold text-primary">
          {t('auth.forgotLink')}
        </Link>
        {error && (
          <div role="alert">
            <Text tone="danger">{t(error)}</Text>
          </div>
        )}
        <Button type="submit" variant="action" fullWidth disabled={busy}>
          {t('auth.login')}
        </Button>
      </form>

      <p className="text-center">
        {t('auth.newHere')}{' '}
        <Link to="/signup" className="font-bold text-primary">
          {t('auth.createAccount')}
        </Link>
      </p>
    </AuthLayout>
  )
}
