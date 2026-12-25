import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/components/atoms/Button'
import Card from '@/components/atoms/Card'
import ChoiceGroup from '@/components/molecules/ChoiceGroup'
import FormField from '@/components/molecules/FormField'
import { useGetSponsorshipsQuery, useRequestSponsorshipMutation } from '@/store/businessApi'
import { PACKAGES, type Package } from '@/types/business'

/** Asking to sponsor a challenge, and the ones already asked for. A person approves each. */
export default function SponsorPanel() {
  const { t } = useTranslation()
  const { data: list } = useGetSponsorshipsQuery()
  const [send] = useRequestSponsorshipMutation()
  const [title, setTitle] = useState('')
  const [prize, setPrize] = useState('')
  const [pack, setPack] = useState<Package>('starter')
  const ready = title.trim().length >= 3 && prize.trim().length >= 3

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!ready) return
    send({ title: title.trim(), prize: prize.trim(), package: pack })
    setTitle('')
    setPrize('')
  }

  return (
    <>
      <Card>
        <form className="flex flex-col gap-element" onSubmit={submit}>
          <h2 className="font-bold">{t('business.sponsorNew')}</h2>
          <FormField label={t('business.challengeTitle')} maxLength={80} value={title} onChange={(event) => setTitle(event.target.value)} />
          <FormField label={t('business.prize')} maxLength={80} value={prize} onChange={(event) => setPrize(event.target.value)} />
          <ChoiceGroup
            legend={t('business.package')}
            value={pack}
            options={PACKAGES.map((value) => ({ value, label: t(`business.packages.${value}`) }))}
            onChange={setPack}
          />
          <Button type="submit" variant="action" disabled={!ready}>
            {t('business.sendRequest')}
          </Button>
        </form>
      </Card>

      {list?.map((item) => (
        <Card key={item.id}>
          <div className="flex items-start justify-between gap-element">
            <h3 className="font-bold">{item.title}</h3>
            <span className="shrink-0 rounded-full bg-muted px-element py-tight text-sm font-medium">
              {t(`business.status.${item.status}`)}
            </span>
          </div>
          <p className="text-sm text-text-muted">{item.prize}</p>
          <p className="text-sm text-text-muted">{t(`business.packages.${item.package}`)}</p>
        </Card>
      ))}
    </>
  )
}
