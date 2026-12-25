import { profileDetails, saveDetails, saveSettings, userSettings } from '@/mocks/settings'
import type { ProfileDetails, Settings } from '@/types/settings'
import { api } from './api'

// Answered from demo data. When the API exists, each `queryFn` becomes a `query` and no page changes.
const wait = () => new Promise((resolve) => setTimeout(resolve, 250))

export const settingsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getProfileDetails: build.query<ProfileDetails, void>({
      async queryFn() {
        await wait()
        return { data: profileDetails() }
      },
    }),
    saveProfileDetails: build.mutation<null, ProfileDetails>({
      async queryFn(next) {
        await wait()
        saveDetails(next)
        return { data: null }
      },
      async onQueryStarted(next, { dispatch, queryFulfilled }) {
        await queryFulfilled
        dispatch(settingsApi.util.upsertQueryData('getProfileDetails', undefined, next))
      },
    }),
    getSettings: build.query<Settings, void>({
      async queryFn() {
        await wait()
        return { data: userSettings() }
      },
    }),
    saveSettings: build.mutation<null, Settings>({
      async queryFn(next) {
        saveSettings(next)
        return { data: null }
      },
      // A switch must move as soon as it is touched.
      onQueryStarted(next, { dispatch }) {
        dispatch(settingsApi.util.updateQueryData('getSettings', undefined, () => next))
      },
    }),
  }),
})

export const {
  useGetProfileDetailsQuery,
  useSaveProfileDetailsMutation,
  useGetSettingsQuery,
  useSaveSettingsMutation,
} = settingsApi
