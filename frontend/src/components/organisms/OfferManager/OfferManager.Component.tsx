import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/components/atoms/Button'
import Card from '@/components/atoms/Card'
import FormField from '@/components/molecules/FormField'
import OfferTicket from '@/components/molecules/OfferTicket'
import { useCreateOfferMutation, useGetOffersQuery, useSetOfferActiveMutation } from '@/store/businessApi'
import { formatDate } from '@/utils/challengeDates'
import { formatNumber } from '@/utils/formatNumber'

const EMPTY = { title: '', detail: '', validUntil: '' }

/** The owner's offers: make one, pause one, see how each is doing. */
export default function OfferManager() {
  const { t, i18n } = useTranslation()
  const { data: offers } = useGetOffersQuery()
  const [create] = useCreateOfferMutation()
  const [setActive] = useSetOfferActiveMutation()
  const [form, setForm] = useState(EMPTY)
  const [today] = useState(() => new Date().toISOString().slice(0, 10))
  const number = (value: number) => formatNumber(value, i18n.language)
  const ready = form.title.trim().length >= 3 && form.validUntil >= today

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!ready) return
    create({ title: form.title.trim(), detail: form.detail.trim(), validUntil: form.validUntil })
    setForm(EMPTY)
  }

  const field = (key: keyof typeof EMPTY, label: string, type = 'text') => (
    <FormField
      label={label}
      type={type}
      min={type === 'date' ? today : undefined}
      maxLength={key === 'title' ? 60 : 140}
      value={form[key]}
      onChange={(event) => setForm({ ...form, [key]: event.target.value })}
    />
  )

  return (
    <>
      <Card>
        <form className="flex flex-col gap-element" onSubmit={submit}>
          <h2 className="font-bold">{t('business.newOffer')}</h2>
          {field('title', t('business.offerTitle'))}
          {field('detail', t('business.offerDetail'))}
          {field('validUntil', t('business.lastDay'), 'date')}
          <Button type="submit" variant="action" disabled={!ready}>
            {t('business.publish')}
          </Button>
        </form>
      </Card>

      {offers?.map((offer) => (
        <OfferTicket
          key={offer.id}
          title={offer.title}
          detail={offer.detail}
          paused={!offer.active}
          note={offer.active ? t('business.until', { date: formatDate(offer.validUntil, i18n.language) }) : t('business.paused')}
          stub={
            <>
              <span className="text-sm">
                {t('business.claimedUsed', { claimed: number(offer.claimed), used: number(offer.used) })}
              </span>
              <Button variant="muted" size="sm" onClick={() => setActive({ id: offer.id, active: !offer.active })}>
                {t(offer.active ? 'business.pause' : 'business.resume')}
              </Button>
            </>
          }
        />
      ))}
    </>
  )
}
