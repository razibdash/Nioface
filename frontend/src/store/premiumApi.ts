import { readMembership, setAccent, setRenews, subscribe } from '@/mocks/premium'
import type { Accent, Membership, PayMethod } from '@/types/premium'
import { api } from './api'

// Answered from demo data. When the API exists, each `queryFn` becomes a `query` and no page changes.
export const premiumApi = api.enhanceEndpoints({ addTagTypes: ['Premium'] }).injectEndpoints({
  endpoints: (build) => ({
    getMembership: build.query<Membership, void>({
      queryFn: () => ({ data: readMembership() }),
      providesTags: ['Premium'],
    }),
    subscribe: build.mutation<null, PayMethod>({
      queryFn(method) {
        subscribe(method)
        return { data: null }
      },
      invalidatesTags: ['Premium'],
    }),
    setRenews: build.mutation<null, boolean>({
      queryFn(renews) {
        setRenews(renews)
        return { data: null }
      },
      invalidatesTags: ['Premium'],
    }),
    setAccent: build.mutation<null, Accent>({
      queryFn(accent) {
        setAccent(accent)
        return { data: null }
      },
      invalidatesTags: ['Premium'],
    }),
  }),
})

export const { useGetMembershipQuery, useSubscribeMutation, useSetRenewsMutation, useSetAccentMutation } = premiumApi
