import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/components/atoms/Button'
import ChoiceGroup from '@/components/molecules/ChoiceGroup'
import type { ReportReason } from '@/mocks/postExtras'
import type { ReportFormProps } from './ReportForm.Types'

const REASONS: ReportReason[] = ['spam', 'abuse', 'false', 'adult', 'other']

/** Asks what is wrong with a post. */
export default function ReportForm({ onSend, onCancel }: ReportFormProps) {
  const { t } = useTranslation()
  const [reason, setReason] = useState<ReportReason | ''>('')

  function submit(event: FormEvent) {
    event.preventDefault()
    if (reason) onSend(reason)
  }

  return (
    <form className="flex flex-col gap-element border-t border-muted pt-element" onSubmit={submit}>
      <ChoiceGroup<ReportReason | ''>
        legend={t('report.why')}
        value={reason}
        options={REASONS.map((value) => ({ value, label: t(`report.reasons.${value}`) }))}
        onChange={setReason}
      />
      <div className="flex gap-element">
        <Button variant="muted" fullWidth onClick={onCancel}>
          {t('settings.cancel')}
        </Button>
        <Button type="submit" variant="action" fullWidth disabled={!reason}>
          {t('report.send')}
        </Button>
      </div>
    </form>
  )
}
