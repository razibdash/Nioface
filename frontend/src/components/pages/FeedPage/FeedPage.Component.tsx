import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import FilterTabs from '@/components/molecules/FilterTabs'
import PostList from '@/components/organisms/PostList'
import SponsorBanner from '@/components/organisms/SponsorBanner'
import StoryStrip from '@/components/organisms/StoryStrip'
import SuggestionCard from '@/components/organisms/SuggestionCard'
import { useAppSelector } from '@/store'

export default function FeedPage() {
  const { t } = useTranslation()
  const verified = useAppSelector((state) => state.auth.account?.campusVerified ?? false)
  // The tab is in the address, so going back returns to it.
  const [params, setParams] = useSearchParams()
  const campus = verified && params.get('feed') === 'campus'

  return (
    <div className="grid items-start gap-section lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex min-w-0 flex-col gap-card">
        {/* The page needs a heading for screen readers, but none is shown. */}
        <h1 className="sr-only">{t('post.latest')}</h1>
        <StoryStrip />
        {verified && (
          <FilterTabs
            label={t('post.whichFeed')}
            options={[
              { value: 'all', label: t('post.everyone') },
              { value: 'campus', label: t('post.campus') },
            ]}
            value={campus ? 'campus' : 'all'}
            onChange={(value) => setParams(value === 'campus' ? { feed: 'campus' } : {}, { replace: true })}
          />
        )}
        {/* A phone has no side column, so the suggestions sit among the posts. */}
        <PostList
          key={campus ? 'campus' : 'all'}
          campus={campus || undefined}
          composer
          between={
            <>
              <SponsorBanner />
              <div className="lg:hidden">
                <SuggestionCard />
              </div>
            </>
          }
        />
      </div>
      <aside className="sticky top-nav hidden lg:block">
        <SuggestionCard />
      </aside>
    </div>
  )
}
