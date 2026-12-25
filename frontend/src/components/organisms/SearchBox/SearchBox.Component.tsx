import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import PersonResult from '@/components/molecules/PersonResult'
import SearchBar from '@/components/molecules/SearchBar'
import { useDebounced } from '@/hooks/useDebounced'
import { useGetSearchInfiniteQuery } from '@/store/api'
import { rememberSearch } from '@/utils/recentSearches'

const SHOWN = 6

/** The search box at the top, with people suggested while typing. */
export default function SearchBox() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  const q = useDebounced(text.trim())
  const { currentData } = useGetSearchInfiniteQuery({ q, type: 'people' }, { skip: q.length < 2 })
  const people = currentData?.pages[0].people.slice(0, SHOWN) ?? []
  const resultsHref = `/search?q=${encodeURIComponent(text.trim())}`

  function close() {
    setOpen(false)
    setText('')
  }

  return (
    <div
      className="relative"
      onFocus={() => setOpen(true)}
      // Moving between the box and a suggestion keeps the list open.
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}
      onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
    >
      <SearchBar
        placeholder={t('search')}
        value={text}
        onChange={(value) => {
          setText(value)
          setOpen(true)
        }}
        onSearch={(query) => {
          if (query.length < 2) return
          rememberSearch(query)
          close()
          navigate(resultsHref)
        }}
      />
      {open && text.trim().length >= 2 && (
        <div className="absolute inset-x-0 top-full z-30 flex flex-col gap-tight rounded-xl border border-muted bg-surface p-element">
          {people.length > 0 && (
            <ul>
              {people.map((person) => (
                <PersonResult
                  key={person.id}
                  name={person.name}
                  note={t(`auth.types.${person.accountType}`)}
                  href={`/users/${person.id}`}
                  query={q}
                  verified={person.verified}
                  onOpen={() => {
                    rememberSearch(q)
                    close()
                  }}
                />
              ))}
            </ul>
          )}
          <Link to={resultsHref} onClick={close} className="rounded-lg p-element text-sm font-semibold text-primary hover:bg-muted">
            {t('searching.allResults', { query: text.trim() })}
          </Link>
        </div>
      )}
    </div>
  )
}
