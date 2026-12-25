import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import PageLoader from '@/components/atoms/PageLoader'
import BackHeader from '@/components/molecules/BackHeader'
import StandingRow from '@/components/molecules/StandingRow'
import Podium from '@/components/organisms/Podium'
import { useGetChallengeQuery, useGetStandingsQuery } from '@/store/challengesApi'
import { formatCount, formatNumber } from '@/utils/formatNumber'

export default function LeaderboardPage() {
  const { t, i18n } = useTranslation()
  const { id = '' } = useParams()
  const { data: challenge } = useGetChallengeQuery(id)
  const { data: standings } = useGetStandingsQuery(id)
  const number = (value: number) => formatNumber(value, i18n.language)

  if (!standings) return <PageLoader label={t('loading')} />

  return (
    <>
      <BackHeader to={`/challenges/${id}`} title={t('challenge.leaderboard')} backLabel={t('challenge.back')} />
      {challenge && <p className="text-sm text-text-muted">{t('challenge.mayChange', { title: challenge.title })}</p>}
      <Podium
        places={standings.slice(0, 3).map((row) => ({
          rank: number(row.rank),
          name: row.name,
          score: t('challenge.likesCount', { number: formatCount(row.likes, i18n.language) }),
        }))}
      />
      <ol className="flex flex-col gap-element">
        {standings.slice(3).map((row) => (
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
