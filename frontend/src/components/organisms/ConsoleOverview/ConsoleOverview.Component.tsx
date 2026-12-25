import { useTranslation } from 'react-i18next'
import DayBars from '@/components/molecules/DayBars'
import ColumnChart from '@/components/molecules/ColumnChart'
import DonutChart from '@/components/molecules/DonutChart'
import StatTile from '@/components/molecules/StatTile'
import { useGetStatsQuery } from '@/store/consoleApi'
import { formatNumber } from '@/utils/formatNumber'

export default function ConsoleOverview() {
  const { t, i18n } = useTranslation()
  const { data, isError } = useGetStatsQuery()
  const number = (value: number) => formatNumber(value, i18n.language)
  const day = (date: string) =>
    new Intl.DateTimeFormat(i18n.language === 'bn' ? 'bn-BD' : 'en', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(date))

  if (isError) return <p role="alert">{t('console.failed')}</p>
  if (!data) return <p role="status">{t('loading')}</p>

  const tiles = ['users', 'newUsers', 'verifiedStudents', 'posts', 'comments', 'likes', 'pendingVerifications', 'banned'] as const

  return (
    <div className="flex flex-col gap-card">
      <dl className="grid grid-cols-2 gap-card lg:grid-cols-4">
        {tiles.map((key) => (
          <StatTile key={key} label={t(`console.totals.${key}`)} value={number(data.totals[key])} />
        ))}
      </dl>
      <div className="grid gap-card xl:grid-cols-2">
        {(['users', 'posts', 'comments', 'likes'] as const).map((key) => (
          <ColumnChart
            key={key}
            title={t(`console.daily.${key}`)}
            tableLabel={t('console.table')}
            rows={data.days.map((row) => ({ name: day(row.date), value: row[key], text: number(row[key]) }))}
          />
        ))}
        <DonutChart
          title={t('console.accountTypes')}
          parts={(['STUDENT', 'GENERAL', 'BUSINESS'] as const).map((type) => {
            const count = data.accountTypes.find((row) => row.type === type)?.count ?? 0
            return { name: t(`console.types.${type}`), value: count, text: number(count) }
          })}
        />
        <section className="flex flex-col gap-element rounded-xl border border-muted bg-surface p-card">
          <h2 className="font-bold">{t('console.byCampus')}</h2>
          <DayBars label={t('console.byCampus')} rows={data.campuses.map((c) => ({ name: c.name, value: c.students, text: number(c.students) }))} />
        </section>
      </div>
      <p className="text-sm text-text-muted">{t('console.freshness')}</p>
    </div>
  )
}
