import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/components/atoms/Button'
import EmptyState from '@/components/molecules/EmptyState'
import LoadMore from '@/components/molecules/LoadMore'
import PostSkeleton from '@/components/molecules/PostSkeleton'
import PostCard from '@/components/organisms/PostCard'
import PostComposer from '@/components/organisms/PostComposer'
import { useAppSelector } from '@/store'
import {
  useAddCommentMutation,
  useCreatePostMutation,
  useDeletePostMutation,
  useGetCommentsQuery,
  useGetFeedInfiniteQuery,
  useLazyGetCountsQuery,
  useSetLikeMutation,
} from '@/store/api'
import type { Post } from '@/types/post'
import type { PostListProps } from './PostList.Types'

// How often the numbers on screen are refreshed, and for how many of the latest posts.
const REFRESH_MS = 10_000
const REFRESH_LIMIT = 30

function FeedPost({ post }: { post: Post }) {
  const { t } = useTranslation()
  const [showComments, setShowComments] = useState(false)
  const { data: comments } = useGetCommentsQuery(post.id, { skip: !showComments })
  const [setLike] = useSetLikeMutation()
  const [addComment] = useAddCommentMutation()
  const [deletePost] = useDeletePostMutation()

  return (
    // The browser skips drawing posts that are far off screen, so long lists stay smooth.
    <div className="[contain-intrinsic-size:auto_12rem] [content-visibility:auto]">
      <PostCard
        post={post}
        authorHref={`/users/${post.author.id}`}
        comments={comments}
        onCommentsToggle={setShowComments}
        onAddComment={(text) => addComment({ postId: post.id, text })}
        onLike={() => setLike({ id: post.id, liked: !post.liked })}
        onDelete={post.mine ? () => window.confirm(t('post.confirmDelete')) && deletePost(post.id) : undefined}
      />
    </div>
  )
}

/** Posts that keep coming as the reader scrolls. */
export default function PostList({ author, composer = false, between }: PostListProps) {
  const { t } = useTranslation()
  const myName = useAppSelector((state) => state.auth.account?.name ?? '')
  const { data, isError, isFetching, isLoading, hasNextPage, fetchNextPage, refetch } = useGetFeedInfiniteQuery({ author })
  const [createPost, created] = useCreatePostMutation()
  const posts = data?.pages.flatMap((page) => page.items) ?? []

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
        <>
          <PostComposer name={myName} onPost={(text) => createPost({ text, onceKey: crypto.randomUUID() }).unwrap()} />
          {created.isError && (
            <p role="alert" className="text-danger">
              {t('errors.unknown')}
            </p>
          )}
        </>
      )}

      {posts.slice(0, 3).map((post) => (
        <FeedPost key={post.id} post={post} />
      ))}
      {posts.length > 0 && between}
      {posts.slice(3).map((post) => (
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
