import {
  enterChallenge,
  findChallenge,
  listChallenges,
  result,
  standings,
} from '@/mocks/challenges'
import type { Challenge, ChallengeResult, Entry, Standing } from '@/types/challenge'
import { api } from './api'

// Answered from demo data. When the API exists, each `queryFn` becomes a `query` and no page changes.
const wait = () => new Promise((resolve) => setTimeout(resolve, 250))
const myName = (getState: () => any): string => getState().auth.account?.name ?? ''

export const challengesApi = api.enhanceEndpoints({ addTagTypes: ['Challenge'] }).injectEndpoints({
  endpoints: (build) => ({
    getChallenges: build.query<Challenge[], void>({
      async queryFn() {
        await wait()
        return { data: listChallenges() }
      },
      providesTags: ['Challenge'],
    }),
    getChallenge: build.query<Challenge, string>({
      async queryFn(id) {
        await wait()
        const data = findChallenge(id)
        return data ? { data } : { error: { status: 404 } }
      },
      providesTags: ['Challenge'],
    }),
    getStandings: build.query<Standing[], string>({
      async queryFn(id, { getState }) {
        await wait()
        return { data: standings(id, myName(getState)) }
      },
      providesTags: ['Challenge'],
    }),
    getResult: build.query<ChallengeResult, string>({
      async queryFn(id, { getState }) {
        await wait()
        return { data: result(id, myName(getState)) }
      },
    }),
    enterChallenge: build.mutation<null, Entry>({
      async queryFn({ challengeId }) {
        await wait()
        enterChallenge(challengeId)
        return { data: null }
      },
      invalidatesTags: ['Challenge'],
    }),
  }),
})

export const {
  useGetChallengesQuery,
  useGetChallengeQuery,
  useGetStandingsQuery,
  useGetResultQuery,
  useEnterChallengeMutation,
} = challengesApi
