import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import Button from '@/components/atoms/Button'
import Text from '@/components/atoms/Text'
import FormField from '@/components/molecules/FormField'
import PasswordField from '@/components/molecules/PasswordField'
import CampusPass from '@/components/organisms/CampusPass'
import PreferenceToggles from '@/components/organisms/PreferenceToggles'
import AuthLayout from '@/components/templates/AuthLayout'
import { useSubmit } from '@/hooks/useSubmit'
import { signup, verifyEmail, type SignupData } from '@/services/authService'
import { useAppDispatch } from '@/store'
import { signedIn } from '@/store/slices/authSlice'
import type { AccountType } from '@/types/account'
import { formatNumber } from '@/utils/formatNumber'

const accountTypes: AccountType[] = ['STUDENT', 'GENERAL', 'BUSINESS']
const empty: SignupData = { name: '', email: '', password: '', birthDate: '', accountType: 'STUDENT' }

export default function SignupPage() {
  const { t, i18n } = useTranslation()
  const dispatch = useAppDispatch()
  const [data, setData] = useState(empty)
  const [step, setStep] = useState<'details' | 'code'>('details')
  const [code, setCode] = useState('')
  const { busy, error, run } = useSubmit()

  const number = (value: number) => formatNumber(value, i18n.language)
  const change = (field: keyof SignupData) => (event: { target: { value: string } }) =>
    setData({ ...data, [field]: event.target.value })

  function sendDetails(event: FormEvent) {
    event.preventDefault()
    run(async () => {
      await signup(data)
      setStep('code')
    })
  }

  function sendCode(event: FormEvent) {
    event.preventDefault()
    run(async () => {
      dispatch(signedIn(await verifyEmail(data.email, data.password, code)))
    })
  }

  // The pass fills in as the form does.
  const pass = (
    <CampusPass
      nameAs="p"
      name={data.name.trim() || t('auth.name')}
      details={[t(`auth.types.${data.accountType}`)]}
      progress={
        data.accountType === 'BUSINESS'
          ? undefined
          : {
              levelLabel: t('profile.level', { level: number(1) }),
              coins: number(0),
              coinsLabel: t('profile.coins'),
              nextLabel: t('profile.toNextLevel', { coins: number(500), level: number(2) }),
              percent: 0,
            }
      }
    />
  )

  return (
    <AuthLayout
      toolbar={<PreferenceToggles />}
      aside={
        <>
          <p className="font-heading text-3xl font-bold">{t('auth.passPromise')}</p>
          {pass}
        </>
      }
    >
      <div className="lg:hidden">{pass}</div>

      <div>
        <h1 className="text-3xl font-bold">{t('auth.createAccount')}</h1>
        <p className="text-text-muted">{t(step === 'details' ? 'auth.stepDetails' : 'auth.stepCode')}</p>
      </div>

      {error && (
        <div role="alert">
          <Text tone="danger">{t(error)}</Text>
        </div>
      )}

      {step === 'details' ? (
        <form onSubmit={sendDetails} className="flex flex-col gap-card">
          <fieldset className="flex flex-col gap-tight">
            <legend className="text-sm font-medium">{t('auth.whoAreYou')}</legend>
            <div className="grid grid-cols-3 gap-element">
              {accountTypes.map((type) => (
                <label
                  key={type}
                  className="cursor-pointer rounded-lg border border-muted bg-surface py-element text-center font-semibold has-checked:border-action has-checked:bg-action has-checked:text-on-action has-focus-visible:ring-2 has-focus-visible:ring-primary"
                >
                  <input
                    type="radio"
                    name="accountType"
                    className="sr-only"
                    checked={data.accountType === type}
                    onChange={() => setData({ ...data, accountType: type })}
                  />
                  {t(`auth.types.${type}`)}
                </label>
              ))}
            </div>
          </fieldset>
          <FormField label={t('auth.name')} value={data.name} onChange={change('name')} autoComplete="name" required minLength={2} maxLength={60} />
          <FormField
            label={t('auth.email')}
            type="email"
            value={data.email}
            onChange={change('email')}
            autoComplete="email"
            required
            hint={data.accountType === 'STUDENT' ? t('auth.campusHint') : undefined}
          />
          <PasswordField
            label={t('auth.password')}
            value={data.password}
            onChange={change('password')}
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            hint={t('auth.passwordHint')}
            showLabel={t('auth.show')}
            hideLabel={t('auth.hide')}
          />
          <FormField label={t('auth.birthDate')} type="date" value={data.birthDate} onChange={change('birthDate')} required hint={t('auth.ageHint')} />
          <Button type="submit" variant="action" fullWidth disabled={busy}>
            {t('auth.next')}
          </Button>
        </form>
      ) : (
        <form onSubmit={sendCode} className="flex flex-col gap-card">
          <p>{t('auth.codeSent', { email: data.email })}</p>
          <FormField
            label={t('auth.code')}
            value={code}
            onChange={(event) => setCode(event.target.value.trim())}
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            pattern="[0-9]{6}"
            maxLength={6}
          />
          <Button type="submit" variant="action" fullWidth disabled={busy}>
            {t('auth.verify')}
          </Button>
          <div className="flex justify-between gap-element">
            <Button variant="ghost" size="sm" onClick={() => setStep('details')}>
              {t('auth.back')}
            </Button>
            <Button variant="ghost" size="sm" disabled={busy} onClick={() => run(() => signup(data))}>
              {t('auth.resend')}
            </Button>
          </div>
        </form>
      )}

      <p className="text-center">
        {t('auth.haveAccount')}{' '}
        <Link to="/login" className="font-bold text-primary">
          {t('auth.login')}
        </Link>
      </p>
    </AuthLayout>
  )
}
