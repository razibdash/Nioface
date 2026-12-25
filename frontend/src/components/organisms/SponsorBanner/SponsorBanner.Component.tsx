import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useGetChallengesQuery } from '@/store/challengesApi'
import { useGetMembershipQuery } from '@/store/premiumApi'
import { daysLeft } from '@/utils/challengeDates'

/** A running sponsored challenge, shown among the posts. Premium members do not see it. */
export default function SponsorBanner() {
  const { t } = useTranslation()
  const { data: membership } = useGetMembershipQuery()
  const { data } = useGetChallengesQuery()
  const challenge = data?.find((one) => daysLeft(one.endsAt) > 0)

  if (!membership || membership.method || !challenge) return null

  return (
    <aside aria-label={t('premium.sponsored')} className="flex flex-col gap-tight rounded-xl bg-ticket p-card text-on-ticket">
      <span className="text-sm">
        {t('premium.sponsored')}: {challenge.sponsor}
      </span>
      <Link to={`/challenges/${challenge.id}`} className="font-heading text-xl font-bold hover:underline">
        {challenge.title}
      </Link>
      <span className="text-sm">{challenge.prize}</span>
      <Link to="/premium" className="self-end text-sm leading-6 underline">
        {t('premium.hide')}
      </Link>
    </aside>
  )
}
