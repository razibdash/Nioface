import {
  businessReport,
  claimOffer,
  createOffer,
  offers,
  redeemCode,
  requestSponsorship,
  setOfferActive,
  sponsorships,
} from '@/mocks/business'
import type { BusinessReport, NewOffer, NewSponsorship, Offer, RedeemResult, Sponsorship } from '@/types/business'
import { api } from './api'

// Answered from demo data. When the API exists, each `queryFn` becomes a `query` and no page changes.
const wait = () => new Promise((resolve) => setTimeout(resolve, 250))

export const businessApi = api.enhanceEndpoints({ addTagTypes: ['Offers', 'Sponsorships'] }).injectEndpoints({
  endpoints: (build) => ({
    getOffers: build.query<Offer[], void>({
      async queryFn() {
        await wait()
        return { data: offers() }
      },
      providesTags: ['Offers'],
    }),
    createOffer: build.mutation<null, NewOffer>({
      queryFn(offer) {
        createOffer(offer)
        return { data: null }
      },
      invalidatesTags: ['Offers'],
    }),
    setOfferActive: build.mutation<null, { id: string; active: boolean }>({
      queryFn({ id, active }) {
        setOfferActive(id, active)
        return { data: null }
      },
      invalidatesTags: ['Offers'],
    }),
    claimOffer: build.mutation<null, { id: string; name: string }>({
      queryFn({ id, name }) {
        claimOffer(id, name)
        return { data: null }
      },
      invalidatesTags: ['Offers'],
    }),
    redeemCode: build.mutation<RedeemResult, string>({
      async queryFn(code) {
        await wait()
        return { data: redeemCode(code) }
      },
      invalidatesTags: ['Offers'],
    }),
    getSponsorships: build.query<Sponsorship[], void>({
      async queryFn() {
        await wait()
        return { data: sponsorships() }
      },
      providesTags: ['Sponsorships'],
    }),
    requestSponsorship: build.mutation<null, NewSponsorship>({
      queryFn(request) {
        requestSponsorship(request)
        return { data: null }
      },
      invalidatesTags: ['Sponsorships'],
    }),
    getBusinessReport: build.query<BusinessReport, void>({
      async queryFn() {
        await wait()
        return { data: businessReport() }
      },
      providesTags: ['Offers'],
    }),
  }),
})

export const {
  useGetOffersQuery,
  useCreateOfferMutation,
  useSetOfferActiveMutation,
  useClaimOfferMutation,
  useRedeemCodeMutation,
  useGetSponsorshipsQuery,
  useRequestSponsorshipMutation,
  useGetBusinessReportQuery,
} = businessApi
