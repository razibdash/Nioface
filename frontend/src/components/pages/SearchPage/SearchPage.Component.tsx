import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useSearchParams } from 'react-router'
import Button from '@/components/atoms/Button'
import Card from '@/components/atoms/Card'
import Skeleton from '@/components/atoms/Skeleton'
import EmptyState from '@/components/molecules/EmptyState'
import FilterTabs from '@/components/molecules/FilterTabs'
import LoadMore from '@/components/molecules/LoadMore'
import PersonResult from '@/components/molecules/PersonResult'
import SearchBar from '@/components/molecules/SearchBar'
import FeedPost from '@/components/organisms/FeedPost'
import { useDebounced } from '@/hooks/useDebounced'
import { useGetSearchInfiniteQuery } from '@/store/api'
import { useGetChallengesQuery } from '@/store/challengesApi'
import { forgetSearches, recentSearches, rememberSearch } from '@/utils/recentSearches'

const TABS = ['all', 'people', 'posts', 'challenges'] as const
type Tab = (typeof TABS)[number]

export default function SearchPage() {
  const { t } = useTranslation()
  const [params, setParams] = useSearchParams()
  const [text, setText] = useState(params.get('q') ?? '')
  const [recent, setRecent] = useState(recentSearches)
  const tab: Tab = TABS.find((value) => value === params.get('tab')) ?? 'all'
  const q = useDebounced(text.trim())
  const ready = q.length >= 2

  // The address keeps the search, so going back to it shows the same results.
  useEffect(() => {
    setParams(
      (current) => {
        if (q) current.set('q', q)
        else current.delete('q')
        return current
      },
      { replace: true },
    )
  }, [q, setParams])

  const type = tab === 'challenges' ? 'all' : tab
  const { currentData, isError, isFetching, hasNextPage, fetchNextPage, refetch } = useGetSearchInfiniteQuery(
    { q, type },
    { skip: !ready || tab === 'challenges' },
  )
  // Challenges are still demo data, so they are matched here in the browser.
  const { data: allChallenges = [] } = useGetChallengesQuery()

  const people = currentData?.pages[0].people ?? []
  const posts = currentData?.pages.flatMap((page) => page.posts) ?? []
  const word = q.toLowerCase()
  const challenges =
    ready && (tab === 'all' || tab === 'challenges')
      ? allChallenges.filter((challenge) => `${challenge.title} ${challenge.sponsor}`.toLowerCase().includes(word))
      : []
  const loading = ready && tab !== 'challenges' && !currentData && !isError
  const nothing =
    ready && !loading && !isError && challenges.length === 0 && (tab === 'challenges' || people.length + posts.length === 0)
  const remember = () => rememberSearch(q)

  return (
    <>
      <h1 className="sr-only">{t('nav.search')}</h1>
      <SearchBar
        autoFocus
        placeholder={t('search')}
        value={text}
        onChange={setText}
        onSearch={(query) => {
          if (query.length < 2) return
          rememberSearch(query)
          setRecent(recentSearches())
        }}
      />
      <FilterTabs
        label={t('nav.search')}
        value={tab}
        onChange={(value) =>
          setParams(
            (current) => {
              current.set('tab', value)
              return current
            },
            { replace: true },
          )
        }
        options={TABS.map((value) => ({ value, label: t(`searching.tabs.${value}`) }))}
      />

      {!ready && (
        <>
          <p className="text-sm text-text-muted">{t('searching.hint')}</p>
          {recent.length > 0 && (
            <Card>
              <div className="flex items-center justify-between gap-element">
                <h2 className="font-bold">{t('searching.recent')}</h2>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    forgetSearches()
                    setRecent([])
                  }}
                >
                  {t('searching.clear')}
                </Button>
              </div>
              <ul>
                {recent.map((item) => (
                  <li key={item}>
                    <button
                      type="button"
                      className="w-full cursor-pointer rounded-lg p-element text-left hover:bg-muted"
                      onClick={() => setText(item)}
                    >
                      {item}
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </>
      )}

      {people.length > 0 && ready && (
        <Card>
          <h2 className="font-bold">{t('searching.tabs.people')}</h2>
          <ul>
            {people.map((person) => (
              <PersonResult
                key={person.id}
                name={person.name}
                note={t(`auth.types.${person.accountType}`)}
                href={`/users/${person.id}`}
                query={q}
                verified={person.verified}
                onOpen={remember}
              />
            ))}
          </ul>
        </Card>
      )}

      {challenges.length > 0 && (
        <Card>
          <h2 className="font-bold">{t('searching.tabs.challenges')}</h2>
          <ul>
            {challenges.map((challenge) => (
              <li key={challenge.id}>
                <Link to={`/challenges/${challenge.id}`} onClick={remember} className="block rounded-lg p-element hover:bg-muted">
                  <strong className="block">{challenge.title}</strong>
                  <span className="text-sm text-text-muted">{challenge.sponsor}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {ready && posts.map((post) => <FeedPost key={post.id} post={post} />)}

      {loading && (
        <div role="status" aria-label={t('loading')} className="flex flex-col gap-card">
          <Skeleton height={64} />
          <Skeleton height={128} />
        </div>
      )}

      {isError && ready && (
        <div role="alert" className="flex flex-col items-center gap-element p-card">
          <p>{t('searching.failed')}</p>
          <Button variant="action" onClick={() => refetch()}>
            {t('post.retry')}
          </Button>
        </div>
      )}

      {nothing && <EmptyState icon="search" title={t('searching.nothing', { query: q })} description={t('searching.tryOther')} />}

      {ready && hasNextPage && !isFetching && !isError && (
        <LoadMore key={posts.length} label={t('post.showMore')} onLoadMore={fetchNextPage} />
      )}
    </>
  )
}
