import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router'
import Button from '@/components/atoms/Button'
import PageLoader from '@/components/atoms/PageLoader'
import EmptyState from '@/components/molecules/EmptyState'
import CampusPass from '@/components/organisms/CampusPass'
import PostList from '@/components/organisms/PostList'
import ProfileLayout from '@/components/templates/ProfileLayout'
import { useSubmit } from '@/hooks/useSubmit'
import { logout, logoutAll } from '@/services/authService'
import { useAppDispatch, useAppSelector } from '@/store'
import { api, useGetMemberQuery } from '@/store/api'
import { useGetCoinSummaryQuery } from '@/store/coinsApi'
import { useGetFollowStatsQuery, useSetFollowMutation } from '@/store/peopleApi'
import { signedOut } from '@/store/slices/authSlice'
import { forgetSearches } from '@/utils/recentSearches'
import { formatCount, formatNumber } from '@/utils/formatNumber'
import { levelOf } from '@/utils/levels'

export default function ProfilePage() {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const myId = useAppSelector((state) => state.auth.account?.id ?? '')
  const { id = myId } = useParams()
  const { data: member, isLoading } = useGetMemberQuery(id)
  const { data: follow } = useGetFollowStatsQuery(id)
  const [setFollow] = useSetFollowMutation()
  const { busy, error, run } = useSubmit()
  const isMe = id === myId
  const { data: wallet } = useGetCoinSummaryQuery(undefined, { skip: !isMe })

  if (isLoading) return <PageLoader label={t('loading')} />
  if (!member) return <EmptyState icon="friends" title={t('profile.notFound')} />

  const number = (value: number) => formatNumber(value, i18n.language)
  const short = (value: number) => formatCount(value, i18n.language)
  const business = member.accountType === 'BUSINESS'
  const level = wallet && levelOf(wallet.earned)

  const signOut = (request: () => Promise<void>) =>
    run(async () => {
      await request()
      forgetSearches()
      dispatch(signedOut())
      // The next person at this computer must not see cached pages.
      dispatch(api.util.resetApiState())
    })

  const actions = isMe ? (
    <div className="flex flex-col gap-element">
      {!business && (
        <Button variant="action" fullWidth onClick={() => navigate('/coins')}>
          {t('coins.history')}
        </Button>
      )}
      <Button variant="ghost" fullWidth disabled title={t('profile.editNotBuilt')}>
        {t('profile.edit')}
      </Button>
      <div className="flex gap-element">
        <Button variant="ghost" fullWidth disabled={busy} onClick={() => signOut(logout)}>
          {t('auth.logout')}
        </Button>
        <Button variant="ghost" fullWidth disabled={busy} onClick={() => signOut(logoutAll)}>
          {t('auth.logoutAll')}
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-danger">
          {t(error)}
        </p>
      )}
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
        <Button variant="secondary" fullWidth onClick={() => navigate('/chat')}>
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
            name={member.name}
            details={[t(`auth.types.${member.accountType}`)]}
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
