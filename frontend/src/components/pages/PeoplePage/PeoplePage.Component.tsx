import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import PageLoader from '@/components/atoms/PageLoader'
import EmptyState from '@/components/molecules/EmptyState'
import FilterTabs from '@/components/molecules/FilterTabs'
import LoadMore from '@/components/molecules/LoadMore'
import PeopleGrid from '@/components/organisms/PeopleGrid'
import { useGetFollowingQuery, useGetSuggestionsQuery } from '@/store/peopleApi'

const TABS = ['all', 'mutual', 'new', 'popular', 'following'] as const
const PAGE = 16

export default function PeoplePage() {
  const { t } = useTranslation()
  const { data: suggestions } = useGetSuggestionsQuery()
  const { data: following } = useGetFollowingQuery()
  const [tab, setTab] = useState<string>('all')
  const [shown, setShown] = useState(PAGE)

  if (!suggestions || !following) return <PageLoader label={t('loading')} />

  const people =
    tab === 'following' ? following : suggestions.filter((person) => tab === 'all' || person.reason === tab)

  return (
    <>
      <h1 className="text-2xl font-bold">{t('people.title')}</h1>
      <FilterTabs
        label={t('people.title')}
        value={tab}
        onChange={(value) => {
          setTab(value)
          setShown(PAGE)
        }}
        options={TABS.map((value) => ({ value, label: t(`people.tabs.${value}`) }))}
      />
      {people.length === 0 ? (
        <EmptyState icon="friends" title={t('people.none')} />
      ) : (
        <PeopleGrid people={people.slice(0, shown)} />
      )}
      {shown < people.length && <LoadMore key={shown} label={t('post.showMore')} onLoadMore={() => setShown(shown + PAGE)} />}
    </>
  )
}
