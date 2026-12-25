import { useTranslation } from 'react-i18next'
import PersonCard from '@/components/molecules/PersonCard'
import { usePeople } from '@/hooks/usePeople'
import type { PeopleGridProps } from './PeopleGrid.Types'

export default function PeopleGrid({ people }: PeopleGridProps) {
  const { t } = useTranslation()
  const { isFollowing, toggle, label, note } = usePeople()

  return (
    <ul className="grid grid-cols-2 gap-card md:grid-cols-3 lg:grid-cols-4">
      {people.map((person) => (
        <PersonCard
          key={person.id}
          name={person.name}
          href={`/people/${person.id}`}
          bio={person.bio}
          note={note(person)}
          viewLabel={t('people.view')}
          followLabel={label(person.id)}
          following={isFollowing(person.id)}
          onToggle={() => toggle(person.id)}
        />
      ))}
    </ul>
  )
}
