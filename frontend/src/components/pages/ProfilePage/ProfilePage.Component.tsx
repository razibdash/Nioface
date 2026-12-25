import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router'
import Button from '@/components/atoms/Button'
import PageLoader from '@/components/atoms/PageLoader'
import EmptyState from '@/components/molecules/EmptyState'
import CampusPass from '@/components/organisms/CampusPass'
import ShopOffers from '@/components/organisms/ShopOffers'
import PostList from '@/components/organisms/PostList'
import ProfileLayout from '@/components/templates/ProfileLayout'
import { useAppSelector } from '@/store'
import { useGetMemberQuery } from '@/store/api'
import { useGetCoinSummaryQuery } from '@/store/coinsApi'
import { useGetMembershipQuery } from '@/store/premiumApi'
import { useGetFollowStatsQuery, useSetFollowMutation } from '@/store/peopleApi'
import { useGetProfileDetailsQuery } from '@/store/settingsApi'
import { isStaff } from '@/utils/isStaff'
import { formatCount, formatNumber } from '@/utils/formatNumber'
import { levelOf } from '@/utils/levels'

export default function ProfilePage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const myId = useAppSelector((state) => state.auth.account?.id ?? '')
  const { id = myId } = useParams()
  const { data: member, isLoading } = useGetMemberQuery(id)
  const { data: follow } = useGetFollowStatsQuery(id)
  const [setFollow] = useSetFollowMutation()
  const isMe = id === myId
  const staff = useAppSelector((state) => isStaff(state.auth.account))
  const { data: wallet } = useGetCoinSummaryQuery(undefined, { skip: !isMe })
  // Edits are demo data, so only your own pass shows them.
  const { data: edited } = useGetProfileDetailsQuery(undefined, { skip: !isMe })
  const mine = isMe ? edited : undefined
  const { data: membership } = useGetMembershipQuery(undefined, { skip: !isMe })
  const premium = isMe && Boolean(membership?.method)

  if (isLoading) return <PageLoader label={t('loading')} />
  if (!member) return <EmptyState level={1} icon="friends" title={t('profile.notFound')} />

  const number = (value: number) => formatNumber(value, i18n.language)
  const short = (value: number) => formatCount(value, i18n.language)
  const business = member.accountType === 'BUSINESS'
  const level = wallet && levelOf(wallet.earned)

  const actions = isMe ? (
    <div className="flex flex-col gap-element">
      {business && (
        <Button variant="action" fullWidth onClick={() => navigate('/business')}>
          {t('business.title')}
        </Button>
      )}
      {!business && (
        <Button variant="action" fullWidth onClick={() => navigate('/coins')}>
          {t('coins.history')}
        </Button>
      )}
      {!business && (
        <Button variant="muted" fullWidth onClick={() => navigate('/premium')}>
          {t('premium.title')}
        </Button>
      )}
      {staff && (
        <Button variant="muted" fullWidth onClick={() => navigate('/admin')}>
          {t('admin.title')}
        </Button>
      )}
      <Button variant="muted" fullWidth onClick={() => navigate('/saved')}>
        {t('post.saved')}
      </Button>
      <div className="flex gap-element">
        <Button variant="secondary" fullWidth onClick={() => navigate('/profile/edit')}>
          {t('profile.edit')}
        </Button>
        <Button variant="muted" fullWidth onClick={() => navigate('/settings')}>
          {t('settings.title')}
        </Button>
      </div>
    </div>
  ) : (
    <div className="flex flex-col gap-element">
      <Button
        variant={follow?.isFollowing ? 'ghost' : 'action'}
        fullWidth
        disabled={!follow}
        aria-pressed={follow?.isFollowing ?? false}
        onClick={() => setFollow({ id, follow: !follow?.isFollowing })}
      >
        {t(follow?.isFollowing ? 'people.following' : 'profile.follow')}
      </Button>
      <div className="flex gap-element">
        <Button variant="secondary" fullWidth onClick={() => navigate(`/chat/${id}`)}>
          {t('profile.message')}
        </Button>
        {!business && (
          <Button variant="action" fullWidth onClick={() => navigate(`/coins/gift?to=${encodeURIComponent(id)}`)}>
            {t('coins.give')}
          </Button>
        )}
      </div>
    </div>
  )

  return (
    <ProfileLayout
      aside={
        <>
          <CampusPass
            name={mine?.name ?? member.name}
            avatarUrl={mine?.photo ?? undefined}
            bio={mine?.bio}
            details={[
              t(`auth.types.${member.accountType}`),
              premium ? t('premium.member') : '',
              [mine?.department, mine?.campus, mine?.city].filter(Boolean).join(', '),
            ].filter(Boolean)}
            verifiedLabel={member.campusVerified ? t('profile.verified') : undefined}
            stats={[
              { label: t('profile.posts'), value: short(member.stats.posts) },
              { label: t('profile.followers'), value: follow ? short(follow.followers) : '…' },
              { label: t('profile.likes'), value: short(member.stats.likes) },
              { label: t('profile.comments'), value: short(member.stats.comments) },
            ]}
            // Only your own coins are known so far.
            progress={
              business || !isMe || !wallet || !level
                ? undefined
                : {
                    levelLabel: t('profile.level', { level: number(level.level) }),
                    coins: number(wallet.balance),
                    coinsLabel: t('profile.coins'),
                    nextLabel: level.remaining
                      ? t('profile.toNextLevel', { coins: number(level.remaining), level: number(level.level + 1) })
                      : t('coins.topLevel'),
                    percent: level.percent,
                    href: '/coins',
                  }
            }
          />
          {actions}
        </>
      }
    >
      {business && !isMe && <ShopOffers />}
      {!business && (
        <section className="flex flex-col gap-element">
          <h2 className="text-xl font-bold">{t('profile.wonTickets')}</h2>
          <p className="text-text-muted">{t('profile.noWins')}</p>
        </section>
      )}
      <section className="flex flex-col gap-element">
        <h2 className="text-xl font-bold">{t(isMe ? 'profile.myPosts' : 'profile.posts')}</h2>
        {/* The key starts a fresh list when moving to another profile. */}
        <PostList key={id} author={id} composer={isMe} />
      </section>
    </ProfileLayout>
  )
}
