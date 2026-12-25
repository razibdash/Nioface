import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/components/atoms/Button'
import Card from '@/components/atoms/Card'
import FormField from '@/components/molecules/FormField'
import { useRedeemCodeMutation } from '@/store/businessApi'

/** Used at the counter: type the customer's code and see at once whether it is good. */
export default function CouponCounter() {
  const { t } = useTranslation()
  const [redeem, result] = useRedeemCodeMutation()
  const [code, setCode] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!code.trim()) return
    const reply = await redeem(code)
    if (reply.data?.status === 'ok') setCode('')
  }

  const answer = result.data

  return (
    <Card>
      <form className="flex flex-col gap-element" onSubmit={submit}>
        <h2 className="font-bold">{t('business.checkCoupon')}</h2>
        <FormField
          label={t('challenge.couponCode')}
          placeholder="KG-7Q4M"
          autoComplete="off"
          autoCapitalize="characters"
          value={code}
          onChange={(event) => {
            setCode(event.target.value.toUpperCase())
            result.reset()
          }}
        />
        <Button type="submit" variant="action" disabled={!code.trim() || result.isLoading}>
          {t('business.check')}
        </Button>
      </form>
      {answer?.status === 'ok' && (
        <p role="status" className="rounded-lg bg-muted p-card font-bold text-success">
          {t('business.codeGood', { name: answer.name, offer: answer.offer })}
        </p>
      )}
      {answer && answer.status !== 'ok' && (
        <p role="alert" className="rounded-lg bg-muted p-card font-bold text-danger">
          {t(answer.status === 'used' ? 'business.codeUsed' : 'business.codeUnknown')}
        </p>
      )}
    </Card>
  )
}
