import { coinHistory, coinSummary, sendGift } from '@/mocks/coins'
import type { CoinHistory, CoinSummary, Gift } from '@/types/coins'
import { api } from './api'

// Answered from demo data. When the API exists, each `queryFn` becomes a `query` and no page changes.
const wait = () => new Promise((resolve) => setTimeout(resolve, 250))

export const coinsApi = api.enhanceEndpoints({ addTagTypes: ['Coins'] }).injectEndpoints({
  endpoints: (build) => ({
    getCoinSummary: build.query<CoinSummary, void>({
      async queryFn() {
        await wait()
        return { data: coinSummary() }
      },
      providesTags: ['Coins'],
    }),
    getCoinHistory: build.query<CoinHistory, void>({
      async queryFn() {
        await wait()
        return { data: coinHistory() }
      },
      providesTags: ['Coins'],
    }),
    sendGift: build.mutation<null, Gift>({
      async queryFn(gift) {
        await wait()
        return sendGift(gift) ? { data: null } : { error: { status: 400 } }
      },
      invalidatesTags: ['Coins'],
    }),
  }),
})

export const { useGetCoinSummaryQuery, useGetCoinHistoryQuery, useSendGiftMutation } = coinsApi
