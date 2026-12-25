import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/components/atoms/Button'
import PasswordField from '@/components/molecules/PasswordField'

const EMPTY = { current: '', next: '', again: '' }

/** Changing the password. The server side is not built, so nothing is sent and the form says so. */
export default function PasswordForm() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [values, setValues] = useState(EMPTY)
  const [tried, setTried] = useState(false)

  const short = values.next.length < 8
  const differs = values.next !== values.again

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!values.current || short || differs) return
    setValues(EMPTY)
    setTried(true)
    setOpen(false)
  }

  if (!open)
    return (
      <div className="flex flex-col items-start gap-element">
        <Button
          variant="muted"
          onClick={() => {
            setTried(false)
            setOpen(true)
          }}
        >
          {t('auth.changePassword')}
        </Button>
        {tried && (
          <p role="status" className="text-sm text-text-muted">
            {t('settings.passwordDemo')}
          </p>
        )}
      </div>
    )

  const field = (key: keyof typeof EMPTY, label: string, error?: string) => (
    <PasswordField
      label={label}
      error={error}
      value={values[key]}
      autoComplete={key === 'current' ? 'current-password' : 'new-password'}
      showLabel={t('auth.show')}
      hideLabel={t('auth.hide')}
      onChange={(event) => setValues({ ...values, [key]: event.target.value })}
    />
  )

  return (
    <form className="flex flex-col gap-element" onSubmit={submit}>
      {field('current', t('settings.currentPassword'))}
      {field('next', t('auth.newPassword'), values.next && short ? t('auth.passwordHint') : undefined)}
      {field('again', t('settings.againPassword'), values.again && differs ? t('settings.mismatch') : undefined)}
      <div className="flex gap-element">
        <Button
          variant="ghost"
          fullWidth
          onClick={() => {
            setValues(EMPTY)
            setOpen(false)
          }}
        >
          {t('settings.cancel')}
        </Button>
        <Button type="submit" variant="action" fullWidth disabled={!values.current || short || differs}>
          {t('auth.changePassword')}
        </Button>
      </div>
    </form>
  )
}
