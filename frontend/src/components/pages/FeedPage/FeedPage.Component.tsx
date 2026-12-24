import { useTranslation } from 'react-i18next'
import PostList from '@/components/organisms/PostList'

export default function FeedPage() {
  const { t } = useTranslation()

  return (
    <>
      <h1 className="text-xl font-bold">{t('post.latest')}</h1>
      <PostList composer />
    </>
  )
}
