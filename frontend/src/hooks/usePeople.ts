import { useTranslation } from 'react-i18next'
import { useGetFollowingQuery, useSetFollowMutation } from '@/store/peopleApi'
import type { Person, Suggestion } from '@/types/person'
import { formatCount, formatNumber } from '@/utils/formatNumber'

/** What every list of people needs: who is followed, how to change that, and why each one is shown. */
export function usePeople() {
  const { t, i18n } = useTranslation()
  const { data: following = [] } = useGetFollowingQuery()
  const [setFollow] = useSetFollowMutation()
  const followed = new Set(following.map((person) => person.id))

  return {
    isFollowing: (id: string) => followed.has(id),
    toggle: (id: string) => setFollow({ id, follow: !followed.has(id) }),
    label: (id: string) => t(followed.has(id) ? 'people.following' : 'profile.follow'),
    note(person: Person | Suggestion) {
      const reason = 'reason' in person ? person.reason : 'other'
      if (reason === 'mutual') return t('people.mutual', { number: formatNumber(person.mutuals, i18n.language) })
      if (reason === 'new') return t('people.new', { campus: person.campus })
      if (reason === 'popular') return t('people.followers', { number: formatCount(person.followers, i18n.language) })
      return person.campus
    },
  }
}
