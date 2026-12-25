import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import Button from '@/components/atoms/Button'
import BackHeader from '@/components/molecules/BackHeader'
import EmptyState from '@/components/molecules/EmptyState'
import PostSkeleton from '@/components/molecules/PostSkeleton'
import FeedPost from '@/components/organisms/FeedPost'
import { useGetPostQuery } from '@/store/api'

export default function PostPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const { data: post, error, isLoading, refetch } = useGetPostQuery(id)
  // A wrong address and a deleted post are the same thing to the reader.
  const gone = post === null || (error && 'status' in error && (error.status === 404 || error.status === 400))

  return (
    <>
      <BackHeader to="/" title={t('post.single')} backLabel={t('challenge.back')} />
      {isLoading ? (
        <PostSkeleton label={t('post.loading')} />
      ) : post ? (
        <FeedPost key={post.id} post={post} startOpen />
      ) : gone ? (
        <EmptyState icon="comment" title={t('post.gone')} />
      ) : (
        <div role="alert" className="flex flex-col items-center gap-element p-card">
          <p>{t('post.loadFailed')}</p>
          <Button variant="action" onClick={() => refetch()}>
            {t('post.retry')}
          </Button>
        </div>
      )}
    </>
  )
}
