import { addStory, deleteStory, seeStory, storyGroups } from '@/mocks/stories'
import type { NewStory, StoryGroup } from '@/types/story'
import { api } from './api'

// Answered from demo data. When the API exists, each `queryFn` becomes a `query` and no page changes.
export const storiesApi = api.enhanceEndpoints({ addTagTypes: ['Stories'] }).injectEndpoints({
  endpoints: (build) => ({
    getStories: build.query<StoryGroup[], void>({
      queryFn: () => ({ data: storyGroups() }),
      providesTags: ['Stories'],
    }),
    addStory: build.mutation<null, NewStory>({
      queryFn(story) {
        addStory(story)
        return { data: null }
      },
      invalidatesTags: ['Stories'],
    }),
    seeStory: build.mutation<null, string>({
      queryFn(id) {
        seeStory(id)
        return { data: null }
      },
      invalidatesTags: ['Stories'],
    }),
    deleteStory: build.mutation<null, string>({
      queryFn(id) {
        deleteStory(id)
        return { data: null }
      },
      invalidatesTags: ['Stories'],
    }),
  }),
})

export const { useGetStoriesQuery, useAddStoryMutation, useSeeStoryMutation, useDeleteStoryMutation } = storiesApi
