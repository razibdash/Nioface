import { useDeferredValue, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router'
import Button from '@/components/atoms/Button'
import ComposeBar from '@/components/molecules/ComposeBar'
import EmptyState from '@/components/molecules/EmptyState'
import LoadMore from '@/components/molecules/LoadMore'
import PostSkeleton from '@/components/molecules/PostSkeleton'
import FeedPost from '@/components/organisms/FeedPost'
import { useAppSelector } from '@/store'
import { useGetFeedInfiniteQuery, useLazyGetCountsQuery } from '@/store/api'
import type { PostListProps } from './PostList.Types'

// How often the numbers on screen are refreshed, and for how many of the latest posts.
const REFRESH_MS = 10_000
const REFRESH_LIMIT = 30
// Drawn at once when posts arrive. The others follow without holding up the screen.
const FIRST = 3

/** Posts that keep coming as the reader scrolls. */
export default function PostList({ author, campus, composer = false, between }: PostListProps) {
  const { t } = useTranslation()
  const myName = useAppSelector((state) => state.auth.account?.name ?? '')
  const { data, isError, isFetching, isLoading, hasNextPage, fetchNextPage, refetch } = useGetFeedInfiniteQuery({ author, campus })
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const from = pathname + search
  const posts = data?.pages.flatMap((page) => page.items) ?? []
  // Lags one step behind `data`, and React draws that step in small slices.
  const settled = useDeferredValue(data)
  const settledCount = settled?.pages.reduce((sum, page) => sum + page.items.length, 0) ?? 0
  const visible = posts.slice(0, Math.max(FIRST, settledCount))

  const onScreen = posts.slice(-REFRESH_LIMIT).map((post) => post.id).join(',')
  const [refreshCounts] = useLazyGetCountsQuery()
  // On a timer only: posts that have just arrived already carry fresh numbers.
  useEffect(() => {
    if (!onScreen) return
    const timer = setInterval(() => document.hidden || refreshCounts(onScreen), REFRESH_MS)
    return () => clearInterval(timer)
  }, [onScreen, refreshCounts])

  return (
    <div className="flex flex-col gap-card">
      {composer && (
        <ComposeBar
          name={myName}
          prompt={t('post.prompt', { name: myName })}
          photoLabel={t('post.addPhoto')}
          to="/new"
          from={from}
          onPhotos={(photos) => navigate('/new', { state: { from, photos } })}
        />
      )}

      {visible.slice(0, FIRST).map((post) => (
        <FeedPost key={post.id} post={post} />
      ))}
      {posts.length > 0 && between}
      {visible.slice(FIRST).map((post) => (
        <FeedPost key={post.id} post={post} />
      ))}

      {isLoading && [1, 2, 3].map((n) => <PostSkeleton key={n} label={t('post.loading')} />)}
      {!isLoading && isFetching && <PostSkeleton label={t('post.loading')} />}

      {isError && (
        <div role="alert" className="flex flex-col items-center gap-element p-card">
          <p>{t('post.loadFailed')}</p>
          <Button variant="action" onClick={() => (posts.length ? fetchNextPage() : refetch())}>
            {t('post.retry')}
          </Button>
        </div>
      )}

      {!isLoading && !isError && posts.length === 0 && <EmptyState icon="comment" title={t('profile.noPosts')} />}

      {hasNextPage && !isFetching && !isError && <LoadMore key={posts.length} label={t('post.showMore')} onLoadMore={fetchNextPage} />}
    </div>
  )
}
