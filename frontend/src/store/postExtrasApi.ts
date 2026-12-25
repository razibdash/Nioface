import { fileReport } from '@/mocks/admin'
import { addDetails, addReport, postExtras, setSaved, type PostExtras, type ReportReason } from '@/mocks/postExtras'
import type { Feeling } from '@/types/post'
import { api } from './api'

// Answered from demo data. When the API exists, each `queryFn` becomes a `query` and no page changes.
export const postExtrasApi = api.enhanceEndpoints({ addTagTypes: ['PostExtras'] }).injectEndpoints({
  endpoints: (build) => ({
    getPostExtras: build.query<PostExtras, void>({
      queryFn: () => ({ data: postExtras() }),
      providesTags: ['PostExtras'],
    }),
    attachDetails: build.mutation<null, { id: string; photos: string[]; feeling: Feeling | ''; place: string }>({
      queryFn({ id, photos, feeling, place }) {
        addDetails(id, photos, feeling, place)
        return { data: null }
      },
      invalidatesTags: ['PostExtras'],
    }),
    setSaved: build.mutation<null, { id: string; saved: boolean }>({
      queryFn({ id, saved }) {
        setSaved(id, saved)
        return { data: null }
      },
      invalidatesTags: ['PostExtras'],
    }),
    reportPost: build.mutation<null, { id: string; reason: ReportReason; author: string; text: string }>({
      queryFn({ id, reason, author, text }) {
        addReport(id)
        fileReport(id, reason, author, text)
        return { data: null }
      },
      invalidatesTags: ['PostExtras'],
    }),
  }),
})

export const { useGetPostExtrasQuery, useAttachDetailsMutation, useSetSavedMutation, useReportPostMutation } = postExtrasApi
