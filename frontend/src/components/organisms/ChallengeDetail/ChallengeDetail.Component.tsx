import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import Button from '@/components/atoms/Button'
import Icon from '@/components/atoms/Icon'
import Skeleton from '@/components/atoms/Skeleton'
import EmptyState from '@/components/molecules/EmptyState'
import { useAppSelector } from '@/store'
import { useGetChallengeQuery } from '@/store/challengesApi'
import { daysLeft } from '@/utils/challengeDates'
import { formatNumber } from '@/utils/formatNumber'

export default function ChallengeDetail({ id }: { id: string }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const verified = useAppSelector((state) => state.auth.account?.campusVerified ?? false)
  const { data: challenge, isLoading } = useGetChallengeQuery(id)
  const number = (value: number) => formatNumber(value, i18n.language)

  if (isLoading) {
    return (
      <div role="status" aria-label={t('loading')} className="flex flex-col gap-card">
        <Skeleton height={220} />
        <Skeleton height={120} />
      </div>
    )
  }
  if (!challenge) return <EmptyState icon="ticket" title={t('challenge.notFound')} />

  const days = daysLeft(challenge.endsAt)
  const facts = [
    [t('challenge.days', { number: number(days) }), t('challenge.left')],
    [number(challenge.entrants), t('challenge.joined')],
    [number(challenge.winners), t('challenge.willWin')],
  ]

  return (
    <div className="flex flex-col gap-card">
      <div className="rounded-xl bg-ticket text-on-ticket">
        <div className="flex flex-col gap-tight p-card">
          <span className="text-sm">{t('challenge.sponsor', { name: challenge.sponsor })}</span>
          <h2 className="text-3xl font-bold">{challenge.title}</h2>
          <p>{challenge.brief}</p>
        </div>
        <dl className="grid grid-cols-3 gap-element border-t-2 border-dashed border-on-ticket p-card">
          {facts.map(([value, label]) => (
            <div key={label} className="flex flex-col-reverse">
              <dt className="text-sm">{label}</dt>
              <dd className="font-heading text-2xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {days === 0 ? (
        <Button variant="action" fullWidth onClick={() => navigate(`/challenges/${id}/result`)}>
          {t('challenge.seeResult')}
        </Button>
      ) : challenge.myRank !== null ? (
        <p className="rounded-xl border-2 border-dashed border-stub-line bg-stub p-card font-semibold">
          {t('challenge.youAreInAt', { rank: number(challenge.myRank) })}
        </p>
      ) : (
        <div className="flex flex-col gap-tight">
          <Button variant="action" fullWidth disabled={!verified} onClick={() => navigate(`/challenges/${id}/join`)}>
            {t('challenge.join')}
          </Button>
          {!verified && <p className="text-center text-sm text-text-muted">{t('challenge.studentsOnly')}</p>}
        </div>
      )}

      <Link to={`/challenges/${id}/board`} className="flex items-center gap-element rounded-xl border border-muted bg-surface p-card font-semibold hover:bg-muted">
        <Icon name="ticket" />
        {t('challenge.leaderboard')}
      </Link>

      <section className="flex flex-col gap-element">
        <h3 className="text-lg font-bold">{t('challenge.prizes')}</h3>
        <ol className="flex flex-col gap-element rounded-xl border border-muted bg-surface p-card">
          {challenge.prizes.map((prize, i) => (
            <li key={prize.coins} className="flex justify-between gap-card">
              <span>{t(`profile.place.${(i + 1) as 1 | 2 | 3}`)}</span>
              <strong className="text-right">{t('challenge.prizeWithCoins', { reward: prize.reward, coins: number(prize.coins) })}</strong>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-element">
        <h3 className="text-lg font-bold">{t('challenge.rules')}</h3>
        <ol className="list-decimal rounded-xl border border-muted bg-surface p-card pl-page">
          {challenge.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ol>
      </section>

      {challenge.needsPhoto && (
        <section className="flex flex-col gap-element">
          <h3 className="text-lg font-bold">{t('challenge.entries')}</h3>
          {/* Stand-ins until photos can be uploaded. */}
          <div className="grid grid-cols-3 gap-element">
            {[1, 2, 3].map((n) => (
              <span key={n} className="flex aspect-square items-center justify-center rounded-lg bg-muted text-text-muted">
                <Icon name="image" />
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
