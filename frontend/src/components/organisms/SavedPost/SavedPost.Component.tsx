import { useTranslation } from 'react-i18next'
import Card from '@/components/atoms/Card'
import Button from '@/components/atoms/Button'
import PostSkeleton from '@/components/molecules/PostSkeleton'
import FeedPost from '@/components/organisms/FeedPost'
import { useGetPostQuery } from '@/store/api'
import { useSetSavedMutation } from '@/store/postExtrasApi'

/** A saved post, fetched by its id. It may have been deleted since. */
export default function SavedPost({ id }: { id: string }) {
  const { t } = useTranslation()
  const { data: post, isLoading } = useGetPostQuery(id)
  const [setSaved] = useSetSavedMutation()

  if (isLoading) return <PostSkeleton label={t('post.loading')} />
  if (post) return <FeedPost post={post} />

  return (
    <Card>
      <p className="text-text-muted">{t('post.gone')}</p>
      <div>
        <Button variant="muted" onClick={() => setSaved({ id, saved: false })}>
          {t('post.unsave')}
        </Button>
      </div>
    </Card>
  )
}
