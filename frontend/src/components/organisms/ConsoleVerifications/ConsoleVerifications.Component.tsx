import { useTranslation } from 'react-i18next'
import Button from '@/components/atoms/Button'
import LoadMore from '@/components/molecules/LoadMore'
import { useGetPendingVerificationsInfiniteQuery, useReviewVerificationMutation } from '@/store/consoleApi'

export default function ConsoleVerifications() {
  const { t } = useTranslation()
  const { data, isError, hasNextPage, fetchNextPage } = useGetPendingVerificationsInfiniteQuery()
  const [review, reviewed] = useReviewVerificationMutation()
  const requests = data?.pages.flatMap((page) => page.items) ?? []

  return (
    <div className="flex flex-col gap-element">
      {(isError || reviewed.isError) && <p role="alert">{t('console.actionFailed')}</p>}
      {data && requests.length === 0 && <p>{t('console.noRequests')}</p>}
      <ul className="flex flex-col gap-element">
        {requests.map((request) => (
          <li key={request.id} className="flex flex-wrap items-center gap-element rounded-xl border border-muted bg-surface p-card">
            <div className="min-w-48 flex-1">
              <p className="font-bold">{request.name}</p>
              <p className="text-sm wrap-break-word text-text-muted">{request.email}</p>
              <p className="text-sm">{request.university}</p>
            </div>
            <Button size="sm" variant="action" onClick={() => review({ id: request.id, approve: true })}>
              {t('console.approve')}
            </Button>
            <Button size="sm" variant="muted" onClick={() => review({ id: request.id, approve: false })}>
              {t('console.refuse')}
            </Button>
          </li>
        ))}
      </ul>
      {hasNextPage && <LoadMore key={requests.length} label={t('console.more')} onLoadMore={fetchNextPage} />}
    </div>
  )
}
