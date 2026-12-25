import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/components/atoms/Button'
import Card from '@/components/atoms/Card'
import ChoiceGroup from '@/components/molecules/ChoiceGroup'
import { useGetMembershipQuery, useSetRenewsMutation, useSubscribeMutation } from '@/store/premiumApi'
import { METHODS, PREMIUM_PRICE, type PayMethod } from '@/types/premium'
import { formatDate } from '@/utils/challengeDates'
import { formatNumber } from '@/utils/formatNumber'

const PERKS = ['ads', 'themes', 'photos', 'badge'] as const

/** What Premium gives, and joining or leaving it. */
export default function PremiumPlans() {
  const { t, i18n } = useTranslation()
  const { data } = useGetMembershipQuery()
  const [subscribe] = useSubscribeMutation()
  const [setRenews] = useSetRenewsMutation()
  const [method, setMethod] = useState<PayMethod>('bkash')
  const [confirming, setConfirming] = useState(false)

  if (!data) return null

  const price = t('premium.price', { price: formatNumber(PREMIUM_PRICE, i18n.language) })

  return (
    <>
      <section className="flex flex-col gap-element rounded-xl bg-pass p-section text-on-pass">
        <h2 className="text-2xl font-bold">Nioface Premium</h2>
        <p className="font-heading text-xl text-gold">{price}</p>
        <ul className="flex flex-col gap-element">
          {PERKS.map((perk) => (
            <li key={perk} className="flex gap-element">
              <span aria-hidden="true" className="text-gold">
                ✓
              </span>
              {t(`premium.perks.${perk}`)}
            </li>
          ))}
        </ul>
      </section>

      {data.method ? (
        <Card>
          <p role="status" className="font-bold">
            {t(data.renews ? 'premium.renewsOn' : 'premium.endsOn', { date: formatDate(data.until!, i18n.language) })}
          </p>
          <p className="text-sm text-text-muted">{t(`premium.methods.${data.method}`)}</p>
          <div>
            <Button variant="muted" onClick={() => setRenews(!data.renews)}>
              {t(data.renews ? 'premium.cancel' : 'premium.resume')}
            </Button>
          </div>
        </Card>
      ) : (
        <Card>
          <ChoiceGroup
            legend={t('premium.payWith')}
            value={method}
            options={METHODS.map((value) => ({ value, label: t(`premium.methods.${value}`) }))}
            onChange={setMethod}
          />
          {confirming ? (
            <div className="flex flex-col gap-element rounded-lg bg-muted p-card">
              <p>{t('premium.confirm', { price, method: t(`premium.methods.${method}`) })}</p>
              <div className="flex gap-element">
                <Button variant="ghost" fullWidth onClick={() => setConfirming(false)}>
                  {t('settings.cancel')}
                </Button>
                <Button variant="action" fullWidth onClick={() => subscribe(method)}>
                  {t('premium.start')}
                </Button>
              </div>
            </div>
          ) : (
            <Button variant="action" fullWidth onClick={() => setConfirming(true)}>
              {t('premium.join')}
            </Button>
          )}
        </Card>
      )}
    </>
  )
}
