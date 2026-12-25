import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import BackHeader from '@/components/molecules/BackHeader'
import EmptyState from '@/components/molecules/EmptyState'
import FilterTabs from '@/components/molecules/FilterTabs'
import BusinessReport from '@/components/organisms/BusinessReport'
import CouponCounter from '@/components/organisms/CouponCounter'
import OfferManager from '@/components/organisms/OfferManager'
import SponsorPanel from '@/components/organisms/SponsorPanel'
import { useAppSelector } from '@/store'

const TABS = { offers: OfferManager, coupons: CouponCounter, challenges: SponsorPanel, report: BusinessReport }
type Tab = keyof typeof TABS

export default function BusinessPage() {
  const { t } = useTranslation()
  const business = useAppSelector((state) => state.auth.account?.accountType === 'BUSINESS')
  // The tab is in the address, so it can be bookmarked at the counter.
  const [params, setParams] = useSearchParams()
  const asked = params.get('tab')
  const tab: Tab = asked && asked in TABS ? (asked as Tab) : 'offers'
  const Panel = TABS[tab]

  if (!business) return <EmptyState level={1} icon="ticket" title={t('business.onlyBusiness')} />

  return (
    <>
      <BackHeader to="/profile" title={t('business.title')} backLabel={t('challenge.back')} />
      <FilterTabs
        label={t('business.title')}
        options={Object.keys(TABS).map((value) => ({ value, label: t(`business.tabs.${value as Tab}`) }))}
        value={tab}
        onChange={(value) => setParams({ tab: value }, { replace: true })}
      />
      <Panel />
      <p className="text-center text-sm text-text-muted">{t('business.demo')}</p>
    </>
  )
}
