import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router'
import Button from '@/components/atoms/Button'
import EmptyState from '@/components/molecules/EmptyState'
import LoadMore from '@/components/molecules/LoadMore'
import WonTicket from '@/components/molecules/WonTicket'
import CampusPass from '@/components/organisms/CampusPass'
import PostCard from '@/components/organisms/PostCard'
import PostComposer from '@/components/organisms/PostComposer'
import ProfileLayout from '@/components/templates/ProfileLayout'
import { mockPosts } from '@/mocks/posts'
import { mockUsers } from '@/mocks/users'
import { logout, logoutAll } from '@/services/authService'
import { useAppDispatch, useAppSelector } from '@/store'
import { signedOut } from '@/store/slices/authSlice'
import { useSubmit } from '@/hooks/useSubmit'
import type { Comment, Post } from '@/types/post'
import type { User } from '@/types/user'
import { formatCount, formatNumber } from '@/utils/formatNumber'

// Posts shown at first and added on each scroll to the end.
const PAGE_SIZE = 10

// Sharing and the post menu are not built yet.
const notBuilt = () => {}

function Profile({ user, isMe }: { user: User; isMe: boolean }) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [requested, setRequested] = useState(false)
  const dispatch = useAppDispatch()
  const myName = useAppSelector((state) => state.auth.account?.name ?? '')
  const { busy, error, run } = useSubmit()

  const signOut = (request: () => Promise<void>) =>
    run(async () => {
      await request()
      dispatch(signedOut())
    })
  // Kept in the page until the API exists, so a reload starts again.
  const [posts, setPosts] = useState(() => mockPosts.filter((post) => post.authorId === user.id))
  const [shown, setShown] = useState(PAGE_SIZE)
  const [comments, setComments] = useState<Record<string, Comment[]>>({})
  const number = (value: number) => formatNumber(value, i18n.language)
  // A year has no thousands separator.
  const year = (value: number) => formatNumber(value, i18n.language, { useGrouping: false })
  const month = new Intl.DateTimeFormat(i18n.language === 'bn' ? 'bn-BD' : 'en', { month: 'long', timeZone: 'UTC' })

  const details = [
    user.business?.category && t(`profile.category.${user.business.category}`, user.business.category),
    user.university,
    [user.department, user.batch && t('profile.batch', { year: year(user.batch) })].filter(Boolean).join(', '),
  ].filter((line): line is string => Boolean(line))

  const rewards = user.rewards
  const progress = rewards && {
    levelLabel: t('profile.level', { level: number(rewards.level) }),
    coins: number(rewards.coins),
    coinsLabel: t('profile.coins'),
    nextLabel: t('profile.toNextLevel', {
      coins: number(rewards.nextLevelAt - rewards.coins),
      level: number(rewards.level + 1),
    }),
    percent: Math.round((rewards.coins / rewards.nextLevelAt) * 100),
  }

  const total = (count: (post: Post) => number) =>
    formatCount(posts.reduce((sum, post) => sum + count(post), 0), i18n.language)
  const stats = [
    { label: t('profile.posts'), value: formatCount(posts.length, i18n.language) },
    { label: t('profile.likes'), value: total((post) => post.likes) },
    { label: t('profile.comments'), value: total((post) => post.comments) },
  ]

  function updatePost(id: string, change: (post: Post) => Post) {
    setPosts((current) => current.map((post) => (post.id === id ? change(post) : post)))
  }

  function addPost(text: string) {
    const post: Post = {
      id: crypto.randomUUID(),
      authorId: user.id,
      text,
      createdAt: new Date().toISOString(),
      likes: 0,
      comments: 0,
      shares: 0,
      liked: false,
      saved: false,
    }
    setPosts((current) => [post, ...current])
  }

  function addComment(postId: string, text: string) {
    const comment = { id: crypto.randomUUID(), name: myName, text, createdAt: new Date().toISOString() }
    setComments((current) => ({ ...current, [postId]: [...(current[postId] ?? []), comment] }))
    updatePost(postId, (post) => ({ ...post, comments: post.comments + 1 }))
  }

  const actions = isMe ? (
    <div className="flex flex-col gap-element">
      <Button variant="action" fullWidth disabled title={t('profile.editNotBuilt')}>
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
    <div className="flex gap-element">
      <Button variant="action" fullWidth onClick={() => setRequested(!requested)}>
        {user.business
          ? t(requested ? 'profile.unfollow' : 'profile.follow')
          : t(requested ? 'profile.cancelRequest' : 'profile.addFriend')}
      </Button>
      <Button variant="secondary" fullWidth onClick={() => navigate('/chat')}>
        {t('profile.message')}
      </Button>
    </div>
  )

  return (
    <ProfileLayout
      aside={
        <>
          <CampusPass
            name={user.name}
            avatarUrl={user.avatarUrl}
            details={details}
            verifiedLabel={user.verified ? t(user.business ? 'profile.businessPage' : 'profile.verified') : undefined}
            bio={user.bio}
            stats={stats}
            progress={progress}
          />
          {actions}
        </>
      }
    >
      {!user.business && (
        <section className="flex flex-col gap-element">
          <h2 className="text-xl font-bold">{t('profile.wonTickets')}</h2>
          {user.wins?.length ? (
            <div className="grid grid-cols-2 gap-element">
              {user.wins.map((win) => (
                <WonTicket
                  key={win.id}
                  title={win.title}
                  detail={t('profile.win', {
                    month: month.format(new Date(win.wonAt)),
                    place: t(`profile.place.${win.place}`),
                  })}
                />
              ))}
            </div>
          ) : (
            <p className="text-text-muted">{t('profile.noWins')}</p>
          )}
        </section>
      )}

      <section className="flex flex-col gap-element">
        <h2 className="text-xl font-bold">{t(isMe ? 'profile.myPosts' : 'profile.posts')}</h2>
        {isMe && <PostComposer name={user.name} avatarUrl={user.avatarUrl} onPost={addPost} />}
        {posts.length === 0 ? (
          <EmptyState icon="comment" title={t('profile.noPosts')} />
        ) : (
          posts.slice(0, shown).map((post) => (
            <PostCard
              key={post.id}
              post={post}
              author={user}
              comments={comments[post.id]}
              onAddComment={(text) => addComment(post.id, text)}
              onLike={() =>
                updatePost(post.id, (p) => ({ ...p, liked: !p.liked, likes: p.likes + (p.liked ? -1 : 1) }))
              }
              onSave={() => updatePost(post.id, (p) => ({ ...p, saved: !p.saved }))}
              onShare={notBuilt}
              onMore={notBuilt}
            />
          ))
        )}
        {shown < posts.length && (
          <LoadMore key={shown} label={t('post.showMore')} onLoadMore={() => setShown(shown + PAGE_SIZE)} />
        )}
      </section>
    </ProfileLayout>
  )
}

export default function ProfilePage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const account = useAppSelector((state) => state.auth.account)

  // My own profile comes from the account. Other people are sample data until the API has them.
  const mine: User | undefined = account
    ? {
        id: account.id,
        name: account.name,
        verified: account.campusVerified,
        ...(account.accountType === 'BUSINESS'
          ? { business: {} }
          : // New members start here. The level rules are not decided yet.
            { rewards: { coins: 0, level: 1, nextLevelAt: 500 } }),
      }
    : undefined
  const isMe = !id || id === account?.id
  const user = isMe ? mine : mockUsers.find((other) => other.id === id)

  if (!user) {
    return <EmptyState icon="friends" title={t('profile.notFound')} />
  }

  // The key resets the page when moving to another profile.
  return <Profile key={user.id} user={user} isMe={isMe} />
}
