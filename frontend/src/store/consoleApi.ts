import type { AuditEntry, ConsoleMember, ConsoleStats, Page, PendingVerification, Role } from '@/types/console'
import { api } from './api'

const paging = {
  initialPageParam: '',
  getNextPageParam: (last: { nextCursor: string | null }) => last.nextCursor ?? undefined,
}

const url = (path: string, cursor: string, q = '') => {
  const params = new URLSearchParams({ ...(q && { q }), ...(cursor && { cursor }) }).toString()
  return `/v1/admin/${path}${params && `?${params}`}`
}

export const consoleApi = api.enhanceEndpoints({ addTagTypes: ['Console'] }).injectEndpoints({
  endpoints: (build) => ({
    getStats: build.query<ConsoleStats, void>({ query: () => ({ url: '/v1/admin/stats' }) }),
    getConsoleMembers: build.infiniteQuery<Page<ConsoleMember>, string, string>({
      infiniteQueryOptions: paging,
      query: ({ queryArg, pageParam }) => ({ url: url('members', pageParam, queryArg) }),
      providesTags: ['Console'],
    }),
    getPendingVerifications: build.infiniteQuery<Page<PendingVerification>, void, string>({
      infiniteQueryOptions: paging,
      query: ({ pageParam }) => ({ url: url('verifications', pageParam) }),
      providesTags: ['Console'],
      // Requests arrive while the console is closed.
      keepUnusedDataFor: 0,
    }),
    getAudit: build.infiniteQuery<Page<AuditEntry>, void, string>({
      infiniteQueryOptions: paging,
      query: ({ pageParam }) => ({ url: url('audit', pageParam) }),
      providesTags: ['Console'],
      keepUnusedDataFor: 0,
    }),
    banMember: build.mutation<void, { id: string; banned: boolean }>({
      query: ({ id, banned }) => ({ url: `/v1/admin/members/${id}/ban`, method: banned ? 'PUT' : 'DELETE' }),
      invalidatesTags: ['Console'],
    }),
    changeRole: build.mutation<void, { id: string; role: Role }>({
      query: ({ id, role }) => ({ url: `/v1/admin/members/${id}/role`, method: 'PUT', body: { role } }),
      invalidatesTags: ['Console'],
    }),
    reviewVerification: build.mutation<void, { id: string; approve: boolean }>({
      query: ({ id, approve }) => ({ url: `/v1/admin/verifications/${id}`, method: 'PUT', body: { approve } }),
      invalidatesTags: ['Console'],
    }),
  }),
})

export const {
  useGetStatsQuery,
  useGetConsoleMembersInfiniteQuery,
  useGetPendingVerificationsInfiniteQuery,
  useGetAuditInfiniteQuery,
  useBanMemberMutation,
  useChangeRoleMutation,
  useReviewVerificationMutation,
} = consoleApi
