import PersonRow from '@/components/molecules/PersonRow'
import { usePeople } from '@/hooks/usePeople'
import type { PeopleListProps } from './PeopleList.Types'

/** A narrow list, for the side of the feed. */
export default function PeopleList({ people }: PeopleListProps) {
  const { isFollowing, toggle, label, note } = usePeople()

  return (
    <ul className="flex flex-col gap-tight">
      {people.map((person) => (
        <PersonRow
          key={person.id}
          name={person.name}
          href={`/people/${person.id}`}
          note={note(person)}
          following={isFollowing(person.id)}
          actionLabel={label(person.id)}
          onToggle={() => toggle(person.id)}
        />
      ))}
    </ul>
  )
}
