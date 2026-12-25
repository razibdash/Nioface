import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Skeleton from '@/components/atoms/Skeleton'
import ChallengeTicket from '@/components/molecules/ChallengeTicket'
import EmptyState from '@/components/molecules/EmptyState'
import FilterTabs from '@/components/molecules/FilterTabs'
import { useGetChallengesQuery } from '@/store/challengesApi'
import type { Challenge } from '@/types/challenge'
import { daysLeft } from '@/utils/challengeDates'
import { formatNumber } from '@/utils/formatNumber'

type Tab = 'open' | 'mine' | 'ended'

export default function ChallengeList({ currentId }: { currentId?: string }) {
  const { t, i18n } = useTranslation()
  const [tab, setTab] = useState<Tab>('open')
  const { data: challenges } = useGetChallengesQuery()
  const number = (value: number) => formatNumber(value, i18n.language)

  const shown = challenges?.filter((challenge) => {
    const over = daysLeft(challenge.endsAt) === 0
    if (tab === 'ended') return over
    if (tab === 'mine') return challenge.myRank !== null
    return !over
  })

  function ticket(challenge: Challenge) {
    const over = daysLeft(challenge.endsAt) === 0
    const entered = challenge.myRank !== null
    const second = over
      ? t('challenge.entrants', { number: number(challenge.entrants) })
      : entered
        ? t('challenge.yourRank', { rank: number(challenge.myRank!) })
        : t('challenge.timeAndEntrants', { days: number(daysLeft(challenge.endsAt)), number: number(challenge.entrants) })

    return (
      <ChallengeTicket
        key={challenge.id}
        href={over ? `/challenges/${challenge.id}/result` : `/challenges/${challenge.id}`}
        sponsor={challenge.sponsor}
        title={challenge.title}
        lines={[t('challenge.prizeLine', { prize: challenge.prize }), second]}
        stub={t(over ? 'challenge.seeResult' : entered ? 'challenge.youAreIn' : 'challenge.join')}
        kept={over || entered}
        current={challenge.id === currentId}
      />
    )
  }

  return (
    <div className="flex flex-col gap-card">
      <FilterTabs
        label={t('nav.challenges')}
        value={tab}
        onChange={(value) => setTab(value as Tab)}
        options={(['open', 'mine', 'ended'] as const).map((value) => ({ value, label: t(`challenge.tabs.${value}`) }))}
      />
      {!shown && (
        <div role="status" aria-label={t('loading')} className="flex flex-col gap-card">
          <Skeleton height={128} />
          <Skeleton height={128} />
        </div>
      )}
      {shown?.map(ticket)}
      {shown?.length === 0 && <EmptyState icon="ticket" title={t('challenge.none')} />}
    </div>
  )
}
