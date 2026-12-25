import type { Person, Suggestion } from '@/types/person'

export type PeopleListProps = {
  people: (Person | Suggestion)[]
}
