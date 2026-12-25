import { chatList, markRead, send, subscribe, thread } from '@/mocks/chat'
import type { Chat, Thread } from '@/types/chat'
import { api } from './api'

// Answered from demo data. When the API exists, each `queryFn` becomes a `query`, and `subscribe`
// becomes a socket that the server pushes to. No page changes.
export const chatApi = api.injectEndpoints({
  endpoints: (build) => ({
    getChats: build.query<Chat[], void>({
      queryFn: () => ({ data: chatList() }),
      async onCacheEntryAdded(_arg, { cacheDataLoaded, cacheEntryRemoved, updateCachedData }) {
        await cacheDataLoaded.catch(() => {})
        const stop = subscribe(() => updateCachedData(() => chatList()))
        updateCachedData(() => chatList())
        await cacheEntryRemoved
        stop()
      },
    }),
    getThread: build.query<Thread, string>({
      queryFn: (id) => ({ data: thread(id) }),
      async onCacheEntryAdded(id, { cacheDataLoaded, cacheEntryRemoved, updateCachedData }) {
        await cacheDataLoaded.catch(() => {})
        const stop = subscribe(() => updateCachedData(() => thread(id)))
        // Anything that arrived while the data was being loaded.
        updateCachedData(() => thread(id))
        await cacheEntryRemoved
        stop()
      },
    }),
    sendMessage: build.mutation<null, { id: string; name: string; text: string; photo?: string }>({
      queryFn({ id, name, text, photo }) {
        send(id, name, text, photo)
        return { data: null }
      },
    }),
    readChat: build.mutation<null, string>({
      queryFn(id) {
        markRead(id)
        return { data: null }
      },
    }),
  }),
})

export const { useGetChatsQuery, useGetThreadQuery, useSendMessageMutation, useReadChatMutation } = chatApi
