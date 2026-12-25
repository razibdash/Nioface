import { useTranslation } from 'react-i18next'
import PostList from '@/components/organisms/PostList'
import SuggestionCard from '@/components/organisms/SuggestionCard'

export default function FeedPage() {
  const { t } = useTranslation()

  return (
    <div className="grid items-start gap-section lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-card">
        <h1 className="text-xl font-bold">{t('post.latest')}</h1>
        {/* A phone has no side column, so the suggestions sit among the posts. */}
        <PostList
          composer
          between={
            <div className="lg:hidden">
              <SuggestionCard />
            </div>
          }
        />
      </div>
      <aside className="sticky top-nav hidden lg:block">
        <SuggestionCard />
      </aside>
    </div>
  )
}
