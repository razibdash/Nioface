import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import Card from '@/components/atoms/Card'
import TimeAgo from '@/components/atoms/TimeAgo'
import BackHeader from '@/components/molecules/BackHeader'
import EmptyState from '@/components/molecules/EmptyState'
import FilterTabs from '@/components/molecules/FilterTabs'
import MemberList from '@/components/organisms/MemberList'
import ReportQueue from '@/components/organisms/ReportQueue'
import SponsorQueue from '@/components/organisms/SponsorQueue'
import VerifyQueue from '@/components/organisms/VerifyQueue'
import { useAppSelector } from '@/store'
import { useGetModerationQuery } from '@/store/adminApi'
import { useGetSponsorshipsQuery } from '@/store/businessApi'
import { isStaff } from '@/utils/isStaff'
import { formatNumber } from '@/utils/formatNumber'

const TABS = { reports: ReportQueue, verify: VerifyQueue, sponsors: SponsorQueue, members: MemberList }
type Tab = keyof typeof TABS

export default function AdminPage() {
  const staff = useAppSelector((state) => isStaff(state.auth.account))
  const { t } = useTranslation()

  if (!staff) return <EmptyState level={1} icon="user" title={t('admin.staffOnly')} />
  return <Panel />
}

function Panel() {
  const { t, i18n } = useTranslation()
  const { data } = useGetModerationQuery()
  const { data: sponsorships } = useGetSponsorshipsQuery()
  const [params, setParams] = useSearchParams()
  const asked = params.get('tab')
  const tab: Tab = asked && asked in TABS ? (asked as Tab) : 'reports'
  const Queue = TABS[tab]

  // How much is waiting behind each tab.
  const waiting: Partial<Record<Tab, number>> = {
    reports: data?.reports.length,
    verify: data?.verifications.length,
    sponsors: sponsorships?.filter((item) => item.status === 'review').length,
  }

  return (
    <>
      <BackHeader to="/profile" title={t('admin.title')} backLabel={t('challenge.back')} />
      <FilterTabs
        label={t('admin.title')}
        options={(Object.keys(TABS) as Tab[]).map((value) => ({
          value,
          label: waiting[value] ? `${t(`admin.tabs.${value}`)} (${formatNumber(waiting[value], i18n.language)})` : t(`admin.tabs.${value}`),
        }))}
        value={tab}
        onChange={(value) => setParams({ tab: value }, { replace: true })}
      />
      <Queue />

      {data && data.decisions.length > 0 && (
        <Card>
          <h2 className="font-bold">{t('admin.log')}</h2>
          <ul className="flex flex-col gap-element">
            {data.decisions.map((decision) => (
              <li key={decision.id} className="flex items-baseline justify-between gap-element">
                <span className="min-w-0 wrap-break-word">{t(`admin.did.${decision.kind}`, { subject: decision.subject })}</span>
                <TimeAgo date={decision.createdAt} language={i18n.language} />
              </li>
            ))}
          </ul>
        </Card>
      )}
      <p className="text-center text-sm text-text-muted">{t('admin.demo')}</p>
    </>
  )
}
