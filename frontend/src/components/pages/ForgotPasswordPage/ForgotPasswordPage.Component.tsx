import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import Button from '@/components/atoms/Button'
import Text from '@/components/atoms/Text'
import FormField from '@/components/molecules/FormField'
import PasswordField from '@/components/molecules/PasswordField'
import PreferenceToggles from '@/components/organisms/PreferenceToggles'
import AuthLayout from '@/components/templates/AuthLayout'
import { useSubmit } from '@/hooks/useSubmit'
import { forgotPassword, resetPassword } from '@/services/authService'

export default function ForgotPasswordPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const { busy, error, run } = useSubmit()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    run(async () => {
      if (!sent) {
        await forgotPassword(email)
        setSent(true)
        return
      }
      await resetPassword(email, String(form.get('code')), String(form.get('password')))
      navigate('/login', { state: { passwordChanged: true } })
    })
  }

  return (
    <AuthLayout toolbar={<PreferenceToggles />}>
      <div>
        <h1 className="text-3xl font-bold">{t('auth.resetTitle')}</h1>
        <p className="text-text-muted">{sent ? t('auth.resetSent', { email }) : t('auth.resetHint')}</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-card">
        {sent ? (
          <>
            <FormField key="code" label={t('auth.code')} name="code" inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6}" maxLength={6} />
            <PasswordField
              label={t('auth.newPassword')}
              name="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={128}
              hint={t('auth.passwordHint')}
              showLabel={t('auth.show')}
              hideLabel={t('auth.hide')}
            />
          </>
        ) : (
          <FormField key="email" label={t('auth.email')} type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        )}
        {error && (
          <div role="alert">
            <Text tone="danger">{t(error)}</Text>
          </div>
        )}
        <Button type="submit" variant="action" fullWidth disabled={busy}>
          {t(sent ? 'auth.changePassword' : 'auth.sendCode')}
        </Button>
      </form>

      <Link to="/login" className="text-center font-bold text-primary">
        {t('auth.login')}
      </Link>
    </AuthLayout>
  )
}
