import { createApi, type BaseQueryFn } from '@reduxjs/toolkit/query/react'
import { ApiError, apiGet, apiSend } from '@/services/apiClient'
import type { Member } from '@/types/member'
import type { Comment, FeedPage, Post } from '@/types/post'

type Request = {
  url: string
  method?: 'POST' | 'PUT' | 'DELETE'
  body?: object
  headers?: Record<string, string>
}

const baseQuery: BaseQueryFn<Request, unknown, { status: number; code?: string }> = async ({ url, method, body, headers }) => {
  try {
    return { data: method ? await apiSend(method, url, body, headers) : await apiGet(url) }
  } catch (error) {
    return { error: error instanceof ApiError ? { status: error.status, code: error.code } : { status: 0 } }
  }
}

/** Which posts to list: everyone's, or one person's. */
export type FeedArg = { author?: string }
export type Counts = Record<string, { likes: number; comments: number }>

const PAGE_SIZE = 10

export const api = createApi({
  baseQuery,
  tagTypes: ['Member'],
  // Coming back to a page within five minutes shows it at once.
  keepUnusedDataFor: 300,
  endpoints: (build) => ({
    getFeed: build.infiniteQuery<FeedPage, FeedArg, string>({
      infiniteQueryOptions: {
        initialPageParam: '',
        getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
      },
      query: ({ queryArg, pageParam }) => {
        const params = new URLSearchParams({ limit: String(PAGE_SIZE) })
        if (pageParam) params.set('cursor', pageParam)
        if (queryArg.author) params.set('author', queryArg.author)
        return { url: `/v1/feed?${params}` }
      },
    }),
    getMember: build.query<Member, string>({
      query: (id) => ({ url: `/v1/users/${encodeURIComponent(id)}` }),
      providesTags: ['Member'],
    }),
    getCounts: build.query<Counts, string>({
      query: (ids) => ({ url: `/v1/posts/counts?ids=${ids}` }),
      keepUnusedDataFor: 0,
      async onQueryStarted(_ids, { dispatch, getState, queryFulfilled }) {
        const { data } = await queryFulfilled.catch(() => ({ data: {} as Counts }))
        changePosts(dispatch, getState, (post) => {
          if (data[post.id]) Object.assign(post, data[post.id])
        })
      },
    }),
    createPost: build.mutation<Post, { text: string; onceKey: string }>({
      query: ({ text, onceKey }) => ({ url: '/v1/posts', method: 'POST', body: { text }, headers: { 'Idempotency-Key': onceKey } }),
      invalidatesTags: ['Member'],
      async onQueryStarted(_arg, { dispatch, getState, queryFulfilled }) {
        const { data: post } = await queryFulfilled.catch(() => ({ data: undefined }))
        if (!post) return
        for (const arg of cachedFeeds(getState)) {
          if (arg.author && arg.author !== post.author.id) continue
          dispatch(api.util.updateQueryData('getFeed', arg, (draft) => void draft.pages[0]?.items.unshift(post)))
        }
      },
    }),
    deletePost: build.mutation<void, string>({
      query: (id) => ({ url: `/v1/posts/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Member'],
      async onQueryStarted(id, { dispatch, getState, queryFulfilled }) {
        if (!(await queryFulfilled.then(() => true, () => false))) return
        for (const arg of cachedFeeds(getState)) {
          dispatch(
            api.util.updateQueryData('getFeed', arg, (draft) => {
              for (const page of draft.pages) page.items = page.items.filter((post) => post.id !== id)
            }),
          )
        }
      },
    }),
    setLike: build.mutation<void, { id: string; liked: boolean }>({
      query: ({ id, liked }) => ({ url: `/v1/posts/${id}/like`, method: liked ? 'PUT' : 'DELETE' }),
      // Shown at once, and taken back if the server refuses.
      async onQueryStarted({ id, liked }, { dispatch, getState, queryFulfilled }) {
        const patches = changePosts(dispatch, getState, (post) => {
          if (post.id !== id || post.liked === liked) return
          post.liked = liked
          post.likes += liked ? 1 : -1
        })
        await queryFulfilled.catch(() => patches.forEach((patch) => patch.undo()))
      },
    }),
    getComments: build.query<Comment[], string>({
      query: (postId) => ({ url: `/v1/posts/${postId}/comments` }),
    }),
    addComment: build.mutation<Comment, { postId: string; text: string }>({
      query: ({ postId, text }) => ({ url: `/v1/posts/${postId}/comments`, method: 'POST', body: { text } }),
      invalidatesTags: ['Member'],
      async onQueryStarted({ postId }, { dispatch, getState, queryFulfilled }) {
        const { data: comment } = await queryFulfilled.catch(() => ({ data: undefined }))
        if (!comment) return
        dispatch(api.util.updateQueryData('getComments', postId, (draft) => void draft.push(comment)))
        changePosts(dispatch, getState, (post) => {
          if (post.id === postId) post.comments += 1
        })
      },
    }),
  }),
})

// The same post can be in the home feed and on a profile, so changes go to every cached list.
// The `any`s are the store's own dispatch and state, which cannot be named here without a cycle.
function cachedFeeds(getState: () => any): FeedArg[] {
  return api.util.selectCachedArgsForQuery(getState(), 'getFeed')
}

function changePosts(dispatch: any, getState: () => any, change: (post: Post) => void) {
  return cachedFeeds(getState).map(
    (arg) =>
      dispatch(
        api.util.updateQueryData('getFeed', arg, (draft) => {
          for (const page of draft.pages) page.items.forEach(change)
        }),
      ) as { undo: () => void },
  )
}

export const {
  useGetFeedInfiniteQuery,
  useGetMemberQuery,
  useLazyGetCountsQuery,
  useCreatePostMutation,
  useDeletePostMutation,
  useSetLikeMutation,
  useGetCommentsQuery,
  useAddCommentMutation,
} = api
