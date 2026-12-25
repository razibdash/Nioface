import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import CoinPill from '@/components/atoms/CoinPill'
import BackHeader from '@/components/molecules/BackHeader'
import ChallengeDetail from '@/components/organisms/ChallengeDetail'
import ChallengeList from '@/components/organisms/ChallengeList'
import { useGetChallengesQuery } from '@/store/challengesApi'
import { useGetCoinSummaryQuery } from '@/store/coinsApi'
import { daysLeft } from '@/utils/challengeDates'
import { formatNumber } from '@/utils/formatNumber'

/** A phone shows the list or one challenge. A wider screen shows both side by side. */
export default function ChallengesPage() {
  const { t, i18n } = useTranslation()
  const { data: wallet } = useGetCoinSummaryQuery()
  const { id } = useParams()
  const { data } = useGetChallengesQuery()
  const beside = id ?? data?.find((challenge) => daysLeft(challenge.endsAt) > 0)?.id

  return (
    <div className="grid items-start gap-section lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <section className={`flex-col gap-card lg:flex ${id ? 'hidden' : 'flex'}`}>
        <div className="flex items-center justify-between gap-element">
          <h1 className="text-2xl font-bold">{t('nav.challenges')}</h1>
          {wallet && (
            <Link to="/coins" className="rounded-full">
              <CoinPill amount={formatNumber(wallet.balance, i18n.language)} label={t('profile.coins')} />
            </Link>
          )}
        </div>
        <ChallengeList currentId={beside} />
      </section>
      {beside && (
        <section className={`flex-col gap-card lg:flex ${id ? 'flex' : 'hidden'}`}>
          {id && (
            <div className="lg:hidden">
              <BackHeader to="/challenges" title={t('nav.challenges')} backLabel={t('challenge.back')} />
            </div>
          )}
          <ChallengeDetail id={beside} />
        </section>
      )}
    </div>
  )
}
