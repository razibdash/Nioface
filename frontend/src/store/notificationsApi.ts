import { arrive, markRead, markSeen, notifications, unseenCount } from '@/mocks/notifications'
import type { NotificationGroup } from '@/types/notification'
import { api } from './api'

// Answered from demo data. When the API exists, each `queryFn` becomes a `query`, and the timer
// below becomes an `EventSource` that the server pushes to. No page changes.
const wait = () => new Promise((resolve) => setTimeout(resolve, 250))
const ARRIVE_MS = 20_000

export type Inbox = { groups: NotificationGroup[]; unseen: number }
const inbox = (): Inbox => ({ groups: notifications(), unseen: unseenCount() })

export const notificationsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getNotifications: build.query<Inbox, void>({
      async queryFn() {
        await wait()
        return { data: inbox() }
      },
      // Keeps the list live for as long as something on screen is showing it.
      async onCacheEntryAdded(_arg, { cacheDataLoaded, cacheEntryRemoved, updateCachedData }) {
        await cacheDataLoaded.catch(() => {})
        const timer = setInterval(() => {
          arrive()
          updateCachedData(inbox)
        }, ARRIVE_MS)
        await cacheEntryRemoved
        clearInterval(timer)
      },
    }),
    markNotifications: build.mutation<null, { seen?: boolean; read?: string[] }>({
      async queryFn({ seen, read }) {
        if (seen) markSeen()
        if (read) markRead(read)
        return { data: null }
      },
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        await queryFulfilled.catch(() => {})
        dispatch(notificationsApi.util.updateQueryData('getNotifications', undefined, inbox))
      },
    }),
  }),
})

export const { useGetNotificationsQuery, useMarkNotificationsMutation } = notificationsApi
