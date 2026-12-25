import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/components/atoms/Button'

/** Asks twice before deleting. The server side is not built, so the account stays and this says so. */
export default function DeleteAccount() {
  const { t } = useTranslation()
  const [step, setStep] = useState<'idle' | 'sure' | 'demo'>('idle')

  if (step === 'sure')
    return (
      <div className="flex flex-col gap-element rounded-lg border border-danger p-card">
        <p>{t('settings.deleteWarning')}</p>
        <div className="flex gap-element">
          <Button variant="ghost" fullWidth onClick={() => setStep('idle')}>
            {t('settings.cancel')}
          </Button>
          <Button variant="danger" fullWidth onClick={() => setStep('demo')}>
            {t('settings.deleteYes')}
          </Button>
        </div>
      </div>
    )

  return (
    <div className="flex flex-col items-start gap-element">
      <Button variant="muted" onClick={() => setStep('sure')}>
        <span className="text-danger">{t('settings.delete')}</span>
      </Button>
      {step === 'demo' && (
        <p role="status" className="text-sm text-text-muted">
          {t('settings.deleteDemo')}
        </p>
      )}
    </div>
  )
}
