import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router'
import Button from '@/components/atoms/Button'
import PageLoader from '@/components/atoms/PageLoader'
import BackHeader from '@/components/molecules/BackHeader'
import EmptyState from '@/components/molecules/EmptyState'
import CampusPass from '@/components/organisms/CampusPass'
import ProfileLayout from '@/components/templates/ProfileLayout'
import { findPerson } from '@/mocks/people'
import { useGetFollowStatsQuery, useSetFollowMutation } from '@/store/peopleApi'
import { formatCount } from '@/utils/formatNumber'

/** The profile of a made-up person. Once suggestions come from the API, these are ordinary `/users/:id` profiles. */
export default function PersonPage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const { id = '' } = useParams()
  const person = findPerson(id)
  const { data: stats } = useGetFollowStatsQuery(id, { skip: !person })
  const [setFollow] = useSetFollowMutation()

  if (!person) return <EmptyState level={1} icon="friends" title={t('profile.notFound')} />
  if (!stats) return <PageLoader label={t('loading')} />

  return (
    <ProfileLayout
      aside={
        <>
          <CampusPass
            name={person.name}
            details={[person.campus]}
            bio={person.bio}
            stats={[{ label: t('profile.followers'), value: formatCount(stats.followers, i18n.language) }]}
          />
          <Button
            variant={stats.isFollowing ? 'ghost' : 'action'}
            fullWidth
            aria-pressed={stats.isFollowing}
            onClick={() => setFollow({ id, follow: !stats.isFollowing })}
          >
            {t(stats.isFollowing ? 'people.following' : 'profile.follow')}
          </Button>
          <Button variant="secondary" fullWidth onClick={() => navigate(`/chat/${id}`)}>
            {t('profile.message')}
          </Button>
        </>
      }
    >
      <BackHeader level={2} to="/friends" title={t('profile.posts')} backLabel={t('challenge.back')} />
      <EmptyState icon="comment" title={t('profile.noPosts')} />
    </ProfileLayout>
  )
}
