import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import PageLoader from '@/components/atoms/PageLoader'
import BackHeader from '@/components/molecules/BackHeader'
import Coupon from '@/components/molecules/Coupon'
import StandingRow from '@/components/molecules/StandingRow'
import { useGetChallengeQuery, useGetResultQuery } from '@/store/challengesApi'
import { formatDate } from '@/utils/challengeDates'
import { formatCount, formatNumber } from '@/utils/formatNumber'

export default function ChallengeResultPage() {
  const { t, i18n } = useTranslation()
  const { id = '' } = useParams()
  const { data: challenge } = useGetChallengeQuery(id)
  const { data: result } = useGetResultQuery(id)
  const number = (value: number) => formatNumber(value, i18n.language)

  if (!result || !challenge) return <PageLoader label={t('loading')} />
  const { coupon } = result

  return (
    <>
      <BackHeader to="/challenges" title={t('challenge.result')} backLabel={t('challenge.back')} />
      <p>{t('challenge.ended', { title: challenge.title, number: number(result.entrants) })}</p>
      {coupon && (
        <Coupon
          heading={t('challenge.youPlaced', { place: t(`profile.place.${coupon.rank as 1 | 2 | 3}`) })}
          reward={coupon.reward}
          place={coupon.place}
          codeLabel={t('challenge.couponCode')}
          code={coupon.code}
          copyLabel={t('challenge.copy')}
          copiedLabel={t('challenge.copied')}
          note={t('challenge.couponNote', { date: formatDate(coupon.validUntil, i18n.language) })}
        />
      )}
      <h2 className="text-xl font-bold">{t('challenge.winners')}</h2>
      <ol className="flex flex-col gap-element">
        {result.winners.map((row) => (
          <StandingRow
            key={row.id}
            rank={number(row.rank)}
            name={row.mine ? t('challenge.you', { name: row.name }) : row.name}
            detail={row.campus}
            likes={formatCount(row.likes, i18n.language)}
            likesLabel={t('profile.likes')}
            mine={row.mine}
          />
        ))}
      </ol>
    </>
  )
}
