import { useTranslation } from 'react-i18next'
import Button from '@/components/atoms/Button'
import EmptyState from '@/components/molecules/EmptyState'
import ReviewCard from '@/components/molecules/ReviewCard'
import { useDecideReportMutation, useGetModerationQuery } from '@/store/adminApi'
import { formatNumber } from '@/utils/formatNumber'

/** Reported posts, the most reported first. */
export default function ReportQueue() {
  const { t, i18n } = useTranslation()
  const { data } = useGetModerationQuery()
  const [decide] = useDecideReportMutation()

  if (data && data.reports.length === 0) return <EmptyState icon="comment" title={t('admin.clear')} />

  return data?.reports.map((report) => (
    <ReviewCard
      key={report.postId}
      title={report.author}
      tag={t('admin.reportCount', { number: formatNumber(report.count, i18n.language) })}
      lines={[report.text, t(`report.reasons.${report.reason}`)]}
      actions={
        <>
          <Button variant="danger" onClick={() => window.confirm(t('post.confirmDelete')) && decide({ postId: report.postId, remove: true })}>
            {t('admin.remove')}
          </Button>
          <Button variant="muted" onClick={() => decide({ postId: report.postId, remove: false })}>
            {t('admin.keep')}
          </Button>
        </>
      }
    />
  ))
}
