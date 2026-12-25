import { useTranslation } from 'react-i18next'
import Button from '@/components/atoms/Button'
import OfferTicket from '@/components/molecules/OfferTicket'
import { useAppSelector } from '@/store'
import { useClaimOfferMutation, useGetOffersQuery } from '@/store/businessApi'
import { formatDate } from '@/utils/challengeDates'

/** A shop's running offers, as a visitor sees them. */
export default function ShopOffers() {
  const { t, i18n } = useTranslation()
  const name = useAppSelector((state) => state.auth.account?.name ?? '')
  const { data } = useGetOffersQuery()
  const [claim] = useClaimOfferMutation()
  // A coupon already taken stays, even after the offer is paused.
  const offers = data?.filter((offer) => offer.active || offer.myCode) ?? []

  return (
    <section className="flex flex-col gap-element">
      <h2 className="text-xl font-bold">{t('business.offers')}</h2>
      {offers.map((offer) => (
        <OfferTicket
          key={offer.id}
          title={offer.title}
          detail={offer.detail}
          note={t('business.until', { date: formatDate(offer.validUntil, i18n.language) })}
          stub={
            offer.myCode ? (
              <>
                <span className="text-sm">{t('business.showCode')}</span>
                <strong className="text-2xl tracking-widest">{offer.myCode}</strong>
              </>
            ) : (
              <Button variant="action" fullWidth onClick={() => claim({ id: offer.id, name })}>
                {t('business.take')}
              </Button>
            )
          }
        />
      ))}
      {data && offers.length === 0 && <p className="text-text-muted">{t('business.noOffers')}</p>}
    </section>
  )
}
