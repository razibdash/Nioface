import { decideReport, decideSponsorship, decideVerification, decisions, members, reports, setBanned, verifications } from '@/mocks/admin'
import type { Decision, Member, Report, Verification } from '@/types/admin'
import { api } from './api'

// Answered from demo data. When the API exists, each `queryFn` becomes a `query` and no page changes.
export const adminApi = api.enhanceEndpoints({ addTagTypes: ['Admin', 'Sponsorships'] }).injectEndpoints({
  endpoints: (build) => ({
    getModeration: build.query<{ reports: Report[]; verifications: Verification[]; members: Member[]; decisions: Decision[] }, void>({
      queryFn: () => ({ data: { reports: reports(), verifications: verifications(), members: members(), decisions: decisions() } }),
      providesTags: ['Admin'],
      // Reports arrive from other screens, so the queue is read afresh each time it is opened.
      keepUnusedDataFor: 0,
    }),
    decideReport: build.mutation<null, { postId: string; remove: boolean }>({
      queryFn({ postId, remove }) {
        decideReport(postId, remove)
        return { data: null }
      },
      invalidatesTags: ['Admin'],
    }),
    decideVerification: build.mutation<null, { id: string; approve: boolean }>({
      queryFn({ id, approve }) {
        decideVerification(id, approve)
        return { data: null }
      },
      invalidatesTags: ['Admin'],
    }),
    decideSponsorship: build.mutation<null, { id: string; title: string; approve: boolean }>({
      queryFn({ id, title, approve }) {
        decideSponsorship(id, title, approve)
        return { data: null }
      },
      invalidatesTags: ['Admin', 'Sponsorships'],
    }),
    setBanned: build.mutation<null, { id: string; banned: boolean }>({
      queryFn({ id, banned }) {
        setBanned(id, banned)
        return { data: null }
      },
      invalidatesTags: ['Admin'],
    }),
  }),
})

export const {
  useGetModerationQuery,
  useDecideReportMutation,
  useDecideVerificationMutation,
  useDecideSponsorshipMutation,
  useSetBannedMutation,
} = adminApi
