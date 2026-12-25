import { findPerson, followedIds, followStats, people, setFollowing, visitSeed } from '@/mocks/people'
import type { FollowStats, Person, Suggestion } from '@/types/person'
import { suggest } from '@/utils/suggest'
import { api } from './api'

// Answered from demo data. When the API exists, each `queryFn` becomes a `query` and no page changes.
const wait = () => new Promise((resolve) => setTimeout(resolve, 250))

export const peopleApi = api.enhanceEndpoints({ addTagTypes: ['Follow'] }).injectEndpoints({
  endpoints: (build) => ({
    // Not refetched after a follow: rows must not jump away under the reader's finger.
    getSuggestions: build.query<Suggestion[], void>({
      async queryFn() {
        await wait()
        return { data: suggest(people, new Set(followedIds()), visitSeed) }
      },
    }),
    getFollowing: build.query<Person[], void>({
      async queryFn() {
        await wait()
        const ids = new Set(followedIds())
        return { data: people.filter((person) => ids.has(person.id)) }
      },
    }),
    getFollowStats: build.query<FollowStats, string>({
      async queryFn(id) {
        await wait()
        return { data: followStats(id) }
      },
      providesTags: ['Follow'],
    }),
    setFollow: build.mutation<null, { id: string; follow: boolean }>({
      async queryFn({ id, follow }) {
        setFollowing(id, follow)
        return { data: null }
      },
      invalidatesTags: ['Follow'],
      // Shown at once.
      onQueryStarted({ id, follow }, { dispatch }) {
        const person = findPerson(id)
        dispatch(
          peopleApi.util.updateQueryData('getFollowing', undefined, (draft) => {
            const at = draft.findIndex((other) => other.id === id)
            if (follow && at < 0 && person) draft.push(person)
            if (!follow && at >= 0) draft.splice(at, 1)
          }),
        )
      },
    }),
  }),
})

export const { useGetSuggestionsQuery, useGetFollowingQuery, useGetFollowStatsQuery, useSetFollowMutation } = peopleApi
