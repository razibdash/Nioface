import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import Button from '@/components/atoms/Button'
import Card from '@/components/atoms/Card'
import Chip from '@/components/atoms/Chip'
import CoinPill from '@/components/atoms/CoinPill'
import Input from '@/components/atoms/Input'
import PageLoader from '@/components/atoms/PageLoader'
import BackHeader from '@/components/molecules/BackHeader'
import { giftPeople } from '@/mocks/coins'
import { useGetMemberQuery } from '@/store/api'
import { useGetCoinSummaryQuery, useSendGiftMutation } from '@/store/coinsApi'
import { formatNumber } from '@/utils/formatNumber'

const QUICK = [10, 50, 100]

// Either keyboard may be in use; the amount is kept in plain digits.
const BANGLA = '০১২৩৪৫৬৭৮৯'
const toDigits = (text: string) =>
  text.replace(/[০-৯]/g, (digit) => String(BANGLA.indexOf(digit))).replace(/\D/g, '').slice(0, 7)

export default function GiftCoinsPage() {
  const { t, i18n } = useTranslation()
  const [params] = useSearchParams()
  const memberId = params.get('to')
  const member = useGetMemberQuery(memberId ?? '', { skip: !memberId })
  const { data: summary } = useGetCoinSummaryQuery()
  const [send, sending] = useSendGiftMutation()
  const [picked, setPicked] = useState('')
  const [amount, setAmount] = useState('')
  const [step, setStep] = useState<'choose' | 'confirm' | 'sent'>('choose')
  const number = (value: number) => formatNumber(value, i18n.language)

  if (!summary || member.isLoading) return <PageLoader label={t('loading')} />

  const to = member.data?.name ?? picked
  const coins = Number(amount)
  const enough = coins <= summary.balance
  const ready = Boolean(to) && Number.isInteger(coins) && coins >= 1 && enough
  const words = { name: to, coins: number(coins) }

  function review(event: FormEvent) {
    event.preventDefault()
    if (ready) setStep('confirm')
  }

  async function confirm() {
    const reply = await send({ to, amount: coins })
    if (!reply.error) setStep('sent')
  }

  return (
    <>
      <BackHeader to="/coins" title={t('coins.gift')} backLabel={t('challenge.back')} />

      {step === 'sent' ? (
        <Card>
          <p role="status" className="font-heading text-xl font-bold">
            {t('coins.sent', words)}
          </p>
          <Link to="/coins" className="font-semibold text-primary hover:underline">
            {t('coins.seeHistory')}
          </Link>
        </Card>
      ) : step === 'confirm' ? (
        <Card>
          <p className="font-heading text-xl font-bold">{t('coins.confirmTitle', words)}</p>
          <p className="text-sm text-text-muted">{t('coins.confirmNote', { coins: number(summary.balance - coins) })}</p>
          {sending.isError && (
            <p role="alert" className="text-danger">
              {t('errors.unknown')}
            </p>
          )}
          <div className="flex gap-element">
            <Button variant="ghost" fullWidth onClick={() => setStep('choose')}>
              {t('challenge.back')}
            </Button>
            <Button variant="action" fullWidth disabled={sending.isLoading} onClick={confirm}>
              {t('coins.confirm')}
            </Button>
          </div>
        </Card>
      ) : (
        <form className="flex flex-col gap-card" onSubmit={review}>
          <Card>
            <h2 className="font-bold">{t('coins.to')}</h2>
            {member.data ? (
              <p>{member.data.name}</p>
            ) : (
              <div role="group" aria-label={t('coins.to')} className="flex flex-wrap gap-element">
                {giftPeople.map((name) => (
                  <Chip key={name} selected={name === picked} onClick={() => setPicked(name)}>
                    {name}
                  </Chip>
                ))}
              </div>
            )}
          </Card>
          <Card>
            <div className="flex items-center justify-between gap-element">
              <h2 className="font-bold">{t('coins.amount')}</h2>
              <CoinPill amount={number(summary.balance)} label={t('coins.balance')} />
            </div>
            <div className="flex flex-wrap gap-element">
              {QUICK.map((value) => (
                <Chip key={value} selected={coins === value} onClick={() => setAmount(String(value))}>
                  {number(value)}
                </Chip>
              ))}
            </div>
            <div className="rounded-lg bg-muted px-card py-element focus-within:ring-2 focus-within:ring-primary">
              <Input
                aria-label={t('coins.amount')}
                placeholder={t('coins.otherAmount')}
                inputMode="numeric"
                value={i18n.language === 'bn' ? amount.replace(/\d/g, (digit) => BANGLA[Number(digit)]) : amount}
                onChange={(event) => setAmount(toDigits(event.target.value))}
              />
            </div>
            {!enough && (
              <p role="alert" className="text-sm text-danger">
                {t('coins.notEnough')}
              </p>
            )}
          </Card>
          <Button type="submit" variant="action" fullWidth disabled={!ready}>
            {t('coins.next')}
          </Button>
          <p className="text-center text-sm text-text-muted">{t('coins.notMoney')}</p>
        </form>
      )}
    </>
  )
}
