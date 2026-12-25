import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import Card from '@/components/atoms/Card'
import Skeleton from '@/components/atoms/Skeleton'
import PeopleList from '@/components/organisms/PeopleList'
import { useGetSuggestionsQuery } from '@/store/peopleApi'

/** A few people to follow, with a way to the rest. */
export default function SuggestionCard() {
  const { t } = useTranslation()
  const { data } = useGetSuggestionsQuery()

  return (
    <Card>
      <div className="flex items-center justify-between gap-element">
        <h2 className="font-bold">{t('people.title')}</h2>
        <Link to="/friends" className="shrink-0 text-sm leading-6 font-semibold text-primary hover:underline">
          {t('people.seeAll')}
        </Link>
      </div>
      {data ? <PeopleList people={data.slice(0, 5)} /> : [1, 2, 3].map((n) => <Skeleton key={n} height={40} />)}
    </Card>
  )
}
