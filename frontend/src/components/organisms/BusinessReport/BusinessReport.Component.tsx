import { useTranslation } from 'react-i18next'
import Card from '@/components/atoms/Card'
import PageLoader from '@/components/atoms/PageLoader'
import DayBars from '@/components/molecules/DayBars'
import StatTile from '@/components/molecules/StatTile'
import { useGetBusinessReportQuery } from '@/store/businessApi'
import { formatDate } from '@/utils/challengeDates'
import { formatCount, formatNumber } from '@/utils/formatNumber'

/** What the owner pays to know: who saw, who took a coupon, who came in with it. */
export default function BusinessReport() {
  const { t, i18n } = useTranslation()
  const { data } = useGetBusinessReportQuery()

  if (!data) return <PageLoader label={t('loading')} />

  return (
    <>
      <dl className="grid grid-cols-2 gap-card">
        {(['views', 'claimed', 'used', 'entrants'] as const).map((key) => (
          <StatTile key={key} label={t(`business.report.${key}`)} value={formatCount(data[key], i18n.language)} />
        ))}
      </dl>
      <Card>
        <h2 className="font-bold">{t('business.report.week')}</h2>
        <DayBars
          label={t('business.report.week')}
          rows={data.days.map((day) => ({
            name: formatDate(day.date, i18n.language),
            value: day.views,
            text: formatNumber(day.views, i18n.language),
          }))}
        />
      </Card>
    </>
  )
}
